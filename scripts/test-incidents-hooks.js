import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const keysSource = await readFile(
  new URL('../src/features/incidents/hooks/incidentKeys.ts', import.meta.url),
  'utf8'
);
const detailHookSource = await readFile(
  new URL('../src/features/incidents/hooks/useIncidentDetail.ts', import.meta.url),
  'utf8'
);

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const { incidentKeys } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(keysSource)).toString('base64')
);

// 1. User-scoped cache key isolation
assert.deepEqual(incidentKeys.detail('user-1', 'inc-1'), ['incidents', 'user-1', 'detail', 'inc-1']);
assert.notDeepEqual(incidentKeys.detail('user-1', 'inc-1'), incidentKeys.detail('user-2', 'inc-1'));

// 2. Test useIncidentDetail and useInspectIncident hook behavior
function loadDetailHooks({
  logout = () => {},
  accessToken = null,
  queryState = {},
  mutationState = {},
} = {}) {
  let capturedQueryOpts = null;
  let capturedMutationOpts = null;
  const capturedEffects = [];
  const cancelled = [];
  const invalidated = [];
  const setCache = [];

  const code = transpile(detailHookSource)
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]react['"];?/,
      'const { useEffect } = dependencies.react;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
      'const { useMutation, useQuery, useQueryClient } = dependencies.rq;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/hooks\/useAuth['"];?/,
      'const { useAuth } = dependencies.auth;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@\/utils\/tokenStorage['"];?/,
      'const { tokenStorage } = dependencies.tokenStorage;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/incidentDetailApi['"];?/,
      'const { incidentDetailApi } = dependencies.api;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]\.\/incidentKeys['"];?/,
      'const { incidentKeys } = dependencies.keys;'
    )
    .replace('export function useIncidentDetail', 'function useIncidentDetail')
    .replace('export function useInspectIncident', 'function useInspectIncident')
    .concat('\nreturn { useIncidentDetail, useInspectIncident };');

  const hooks = new Function('dependencies', code)({
    react: {
      useEffect: (fn) => {
        capturedEffects.push(fn);
      },
    },
    rq: {
      useQueryClient: () => ({
        cancelQueries: async (arg) => cancelled.push(arg),
        invalidateQueries: async (arg) => invalidated.push(arg),
        setQueryData: (key, data) => setCache.push({ key, data }),
      }),
      useQuery: (opts) => {
        capturedQueryOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
      useMutation: (opts) => {
        capturedMutationOpts = opts;
        return { isError: false, error: null, ...mutationState };
      },
    },
    auth: { useAuth: () => ({ logout }) },
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    api: { incidentDetailApi: { getDetail: async () => ({}), inspect: async () => ({}) } },
    keys: { incidentKeys },
  });

  return {
    ...hooks,
    flushEffects: () => {
      for (const fn of capturedEffects) fn();
    },
    getQueryOpts: () => capturedQueryOpts,
    getMutationOpts: () => capturedMutationOpts,
    cancelled,
    invalidated,
    setCache,
  };
}

const disabledHarness = loadDetailHooks();
disabledHarness.useIncidentDetail('tenant-1', '');
assert.equal(disabledHarness.getQueryOpts().enabled, false);

let logoutCalls = 0;
const harness = loadDetailHooks({
  logout: () => {
    logoutCalls += 1;
  },
  accessToken: null,
  queryState: { isError: true, error: { statusCode: 401 } },
  mutationState: { isError: false, error: null },
});

harness.useIncidentDetail('tenant-1', 'inc-1');
assert.equal(harness.getQueryOpts().enabled, true);
assert.equal(harness.getQueryOpts().retry, false);
harness.useInspectIncident('tenant-1', 'inc-1');
harness.flushEffects();
assert.equal(logoutCalls, 1);

const tokenPresentHarness = loadDetailHooks({
  logout: () => {
    logoutCalls += 1;
  },
  accessToken: 'still-present',
  queryState: { isError: true, error: { statusCode: 401 } },
  mutationState: { isError: true, error: { statusCode: 401 } },
});
tokenPresentHarness.useIncidentDetail('tenant-1', 'inc-1');
tokenPresentHarness.useInspectIncident('tenant-1', 'inc-1');
tokenPresentHarness.flushEffects();
assert.equal(logoutCalls, 1);

const updatedTicket = { id: 'inc-1', status: 'CLOSED' };
await harness.getMutationOpts().onSuccess(updatedTicket);
assert.deepEqual(harness.cancelled, [{ queryKey: ['incidents', 'tenant-1', 'detail', 'inc-1'], exact: true }]);
assert.deepEqual(harness.invalidated[0], { queryKey: ['incidents', 'tenant-1'], refetchType: 'none' });
assert.deepEqual(harness.setCache[0], {
  key: ['incidents', 'tenant-1', 'detail', 'inc-1'],
  data: updatedTicket,
});

harness.getMutationOpts().onError();
assert.deepEqual(harness.invalidated[1], {
  queryKey: ['incidents', 'tenant-1', 'detail', 'inc-1'],
  exact: true,
});

console.log('[PASS] Incidents hooks regression tests passed.');

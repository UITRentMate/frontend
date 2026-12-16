import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const keysSource = await readFile(
  new URL('../src/features/complaint-detail/hooks/complaintDetailKeys.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/complaint-detail/utils/validation.ts', import.meta.url),
  'utf8'
);
const hookSource = await readFile(
  new URL('../src/features/complaint-detail/hooks/useComplaintDetail.ts', import.meta.url),
  'utf8'
);

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const { complaintDetailKeys } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(keysSource)).toString('base64')
);
const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(validationSource)).toString('base64')
);

// 1. User-scoped cache key isolation
assert.deepEqual(complaintDetailKeys.user('user-a'), ['complaint-detail', 'user-a']);
assert.notDeepEqual(
  complaintDetailKeys.detail('user-a', 'cmp-2027-001'),
  complaintDetailKeys.detail('user-b', 'cmp-2027-001')
);

// 2. Execute hook against mocked TanStack Query & Auth
const runHook = (authState, complaintId, queryState = {}, accessToken = null) => {
  let capturedOpts = null;
  let capturedEffect = null;

  let code = transpile(hookSource)
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]react['"];?/,
      'const { useEffect } = dependencies.react;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]@tanstack\/react-query['"];?/,
      'const { useQuery } = dependencies.rq;'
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
      /import\s+\{[^}]*\}\s+from\s+['"]\.\.\/api\/complaintDetailApi['"];?/,
      'const { complaintDetailApi } = dependencies.api;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { normalizeComplaintDetailId, shouldRetryComplaintDetailQuery } = dependencies.validation;'
    )
    .replace(
      /import\s+\{[^}]*\}\s+from\s+['"]\.\/complaintDetailKeys['"];?/,
      'const { complaintDetailKeys } = dependencies.keys;'
    )
    .replace('export function useComplaintDetail', 'function useComplaintDetail')
    .concat('\nreturn useComplaintDetail;');

  const hook = new Function('dependencies', code)({
    react: {
      useEffect: (fn) => {
        capturedEffect = fn;
      },
    },
    rq: {
      useQuery: (opts) => {
        capturedOpts = opts;
        return { data: undefined, isError: false, error: null, ...queryState };
      },
    },
    auth: { useAuth: () => authState },
    tokenStorage: { tokenStorage: { getAccessToken: () => accessToken } },
    api: { complaintDetailApi: { getComplaintDetail: async () => ({}) } },
    validation: validationModule,
    keys: { complaintDetailKeys },
  });

  const result = hook(complaintId);
  if (capturedEffect) capturedEffect();
  return { result, capturedOpts };
};

// Unauthenticated or blank ID stays disabled
const unauthed = runHook({ user: null, isAuthenticated: false, logout: () => {} }, 'cmp-2027-001');
assert.equal(unauthed.capturedOpts.enabled, false);
assert.deepEqual(unauthed.capturedOpts.queryKey, [
  'complaint-detail',
  'anonymous',
  'detail',
  'cmp-2027-001',
]);

const blankId = runHook({ user: { id: 'tenant-1' }, isAuthenticated: true, logout: () => {} }, '  ');
assert.equal(blankId.capturedOpts.enabled, false);
assert.equal(blankId.result.cleanComplaintId, '');

// Authenticated with 401 & missing token logs out
let logoutCalls = 0;
const unauthorized = runHook(
  {
    user: { id: 'tenant-1' },
    isAuthenticated: true,
    logout: () => {
      logoutCalls += 1;
    },
  },
  '  cmp-2027-001  ',
  { isError: true, error: Object.assign(new Error('401'), { statusCode: 401 }) },
  null
);
assert.equal(unauthorized.capturedOpts.enabled, true);
assert.equal(unauthorized.result.cleanComplaintId, 'cmp-2027-001');
assert.equal(unauthorized.result.errorStatusCode, 401);
assert.equal(logoutCalls, 1);

// 404 keeps user logged in
let skippedLogouts = 0;
const notFound = runHook(
  {
    user: { id: 'tenant-1' },
    isAuthenticated: true,
    logout: () => {
      skippedLogouts += 1;
    },
  },
  'cmp-999',
  { isError: true, error: Object.assign(new Error('404'), { statusCode: 404 }) },
  null
);
assert.equal(notFound.result.errorStatusCode, 404);
assert.equal(skippedLogouts, 0);

// Unauthenticated state disables query even if stale user.id exists
const unauthedWithUser = runHook(
  { user: { id: 'tenant-1' }, isAuthenticated: false, logout: () => {} },
  'cmp-2027-001'
);
assert.equal(unauthedWithUser.capturedOpts.enabled, false);

console.log('[PASS] Complaint Detail hooks regression tests passed.');

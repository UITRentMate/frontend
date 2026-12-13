import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/roommates/api/roommatesApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/roommates/utils/validation.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/roommates/services/mockData.ts', import.meta.url),
  'utf8'
);

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(validationSource)).toString('base64')
);
const fixturesModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(fixtureSource)).toString('base64')
);

async function loadApi(dev, mockFlag, client) {
  let code = transpile(apiSource)
    .replace(
      /import\s+.*?\s+from\s+['"]@\/api\/endpoints['"];?/,
      'const ENDPOINTS = dependencies.endpoints;'
    )
    .replace(
      /import\s+.*?\s+from\s+['"]@\/lib\/apiClient['"];?/,
      'const apiClient = dependencies.client;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/services\/mockData['"];?/,
      'const { getMockRoommateProfileDetails, MOCK_ROOMMATE_CANDIDATES, MOCK_ROOMMATE_MY_PROFILE } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{\s*readMockRoommateSearchProfile\s*\}\s+from\s+['"]\.\.\/services\/roommateProfileMock['"];?/,
      'const readMockRoommateSearchProfile = () => null;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { filterAndSortRoommates, normalizeRoommateListResponse, normalizeRoommateQueryParams } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_ROOMMATES_MOCK', JSON.stringify(mockFlag));

  const dependencies = {
    client,
    fixtures: fixturesModule,
    validation: validationModule,
    endpoints: {
      ROOMMATES: {
        LIST: '/roommates',
        CONNECT: (id) => `/roommates/${encodeURIComponent(id)}/connections`,
      },
    },
  };

  const factoryCode = code
    .replace('export function createRoommateApiError', 'function createRoommateApiError')
    .replace('export function resetRoommatesMock()', 'function resetRoommatesMock()')
    .replace('export const roommatesApi', 'const roommatesApi')
    .replace('export default roommatesApi;', 'return { roommatesApi, resetRoommatesMock, createRoommateApiError };');

  return new Function('dependencies', factoryCode)(dependencies);
}

// 1. Mock mode works ONLY when DEV && VITE_ROOMMATES_MOCK === 'true' and scopes state by account.
const { roommatesApi: mockApi, resetRoommatesMock } = await loadApi(true, 'true', {
  get: async () => {
    throw new Error('Should not call network in mock mode');
  },
  post: async () => {
    throw new Error('Should not call network in mock mode');
  },
});

const initialList = await mockApi.getRoommates({}, 'tenant-a');
assert.equal(initialList.items.length, 2);
assert.equal(initialList.items[0].connectionSent, false);

const connResult = await mockApi.sendConnection('rm-01', 'tenant-a');
assert.equal(connResult.candidateId, 'rm-01');
assert.equal(connResult.connectionSent, true);

const afterConnectList = await mockApi.getRoommates({}, 'tenant-a');
assert.equal(afterConnectList.items.find((c) => c.id === 'rm-01').connectionSent, true);
assert.equal((await mockApi.getRoommates({}, 'tenant-b')).items[0].connectionSent, false);
assert.equal((await mockApi.sendConnection('rm-01', 'tenant-b')).connectionSent, true);

// Duplicate connection rejected with Error(409), invalid ID with Error(400), missing candidate with Error(404)
await assert.rejects(
  mockApi.sendConnection('rm-01', 'tenant-a'),
  (err) => err instanceof Error && err.statusCode === 409
);
await assert.rejects(
  mockApi.sendConnection('..'),
  (err) => err instanceof Error && err.statusCode === 400
);
await assert.rejects(
  mockApi.sendConnection('rm-999'),
  (err) => err instanceof Error && err.statusCode === 404
);

const detail = await mockApi.getRoommateDetail('rm-09', 'tenant-a');
assert.equal(detail.candidate.code, 'RM-09');
assert.equal(detail.room.capacity, 2);
assert.equal(detail.room.monthlyRentVnd / detail.room.capacity, detail.candidate.monthlyBudgetVnd);
assert.equal(Object.keys(detail.habits).length, 6);
assert.equal(detail.matchedHabits, 5);
assert.equal(detail.groupInvitationSent, false);
assert.equal(await mockApi.getRoommateDetail('missing', 'tenant-a'), null);
assert.equal((await mockApi.getRoommateDetail('rm-01', 'tenant-a')).candidate.connectionSent, true);

await mockApi.inviteToRoommateGroup('rm-09', 'tenant-a');
assert.equal((await mockApi.getRoommateDetail('rm-09', 'tenant-a')).groupInvitationSent, true);
assert.equal((await mockApi.getRoommateDetail('rm-09', 'tenant-b')).groupInvitationSent, false);
await assert.rejects(
  mockApi.inviteToRoommateGroup('rm-09', 'tenant-a'),
  (err) => err instanceof Error && err.statusCode === 409
);
await assert.rejects(
  mockApi.inviteToRoommateGroup('missing', 'tenant-a'),
  (err) => err instanceof Error && err.statusCode === 404
);

// resetRoommatesMock restores clean state across connections, invitations, and profiles
resetRoommatesMock();
assert.equal((await mockApi.getRoommates({}, 'tenant-a')).items[0].connectionSent, false);
assert.equal((await mockApi.getRoommateDetail('rm-09', 'tenant-a')).groupInvitationSent, false);

const newFilters = { ...initialList.myProfile.defaultFilters, area: 'QUAN_5', lifestyles: [] };
mockApi.saveMockProfile('tenant-a', newFilters, false);
const disabledProfile = await mockApi.getRoommates(newFilters, 'tenant-a');
assert.equal(disabledProfile.myProfile.isMatchingEnabled, false);
assert.equal(disabledProfile.total, 0);
assert.deepEqual(disabledProfile.myProfile.defaultFilters, newFilters);
assert.equal((await mockApi.getRoommates({}, 'tenant-b')).myProfile.isMatchingEnabled, true);

mockApi.saveMockProfile('tenant-a', newFilters, true);
const updatedList = await mockApi.getRoommates(newFilters, 'tenant-a');
assert.equal(updatedList.myProfile.hasProfile, true);
assert.deepEqual(updatedList.items.map((candidate) => candidate.id), ['rm-02']);

// 2. Production builds ALWAYS call the real API even if VITE_ROOMMATES_MOCK === 'true',
// and DEV without explicit VITE_ROOMMATES_MOCK === 'true' also calls the real API.
for (const [devFlag, mockFlag] of [[false, 'true'], [false, undefined], [true, undefined]]) {
  let calledUrl = '';
  const { roommatesApi: netApi } = await loadApi(devFlag, mockFlag, {
    get: async (url) => {
      calledUrl = url;
      return {
        data: {
          data: validationModule.filterAndSortRoommates(
            fixturesModule.MOCK_ROOMMATE_CANDIDATES,
            fixturesModule.MOCK_ROOMMATE_MY_PROFILE,
            {}
          ),
        },
      };
    },
    post: async () => ({ data: {} }),
  });
  await netApi.getRoommates({});
  assert.equal(calledUrl, '/roommates');
}

// 3. Real API forwards params + AbortSignal and validates both list & connection payloads
let capturedUrl = '';
let capturedParams = null;
let capturedSignal = null;
let postUrl = '';
const prodSample = validationModule.filterAndSortRoommates(
  fixturesModule.MOCK_ROOMMATE_CANDIDATES,
  fixturesModule.MOCK_ROOMMATE_MY_PROFILE,
  {}
);

const { roommatesApi: prodApi } = await loadApi(false, undefined, {
  get: async (url, cfg) => {
    capturedUrl = url;
    capturedParams = cfg?.params ?? null;
    capturedSignal = cfg?.signal ?? null;
    return { data: { data: prodSample } };
  },
  post: async (url) => {
    postUrl = url;
    return {
      data: {
        data: { candidateId: 'rm-02', connectionSent: true, sentAt: '2026-12-11T00:00:00Z' },
      },
    };
  },
});

const ac = new AbortController();
const prodRes = await prodApi.getRoommates({
  page: 1,
  limit: 10,
  gender: 'MALE',
  maxBudget: 3500000,
  area: 'QUAN_10',
  lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30'],
  sort: 'MATCH_DESC',
  scenario: 'NO_PROFILE',
}, 'u-1', ac.signal);
assert.equal(capturedUrl, '/roommates');
assert.equal(capturedParams.lifestyles, 'NO_SMOKING,SLEEP_BEFORE_23_30');
assert.equal(capturedParams.scenario, undefined);
assert.equal(capturedSignal, ac.signal);
assert.equal(prodRes.items.length, 2);
await assert.rejects(
  prodApi.getRoommateDetail('rm-09', 'tenant-a'),
  (err) => err instanceof Error && err.statusCode === 503
);
await assert.rejects(
  prodApi.inviteToRoommateGroup('rm-09', 'tenant-a'),
  (err) => err instanceof Error && err.statusCode === 503
);

await prodApi.sendConnection(' rm-02 ');
assert.equal(postUrl, '/roommates/rm-02/connections');

// 4. Reject malformed API responses for both list and sendConnection
for (const malformed of [{}, { data: null }, { data: {} }, { data: { items: null } }]) {
  const { roommatesApi: badApi } = await loadApi(false, 'false', {
    get: async () => ({ data: malformed }),
    post: async () => ({ data: malformed }),
  });
  await assert.rejects(badApi.getRoommates());
  await assert.rejects(badApi.sendConnection('rm-01'));
}

const { roommatesApi: badConnApi } = await loadApi(false, 'false', {
  get: async () => ({ data: {} }),
  post: async () => ({ data: { data: { candidateId: '', connectionSent: 'true' } } }),
});
await assert.rejects(badConnApi.sendConnection('rm-01'));

// 5. Roommate profile API (mock/prod gate & AbortSignal)
const profileApiSource = await readFile(
  new URL('../src/features/roommates/api/roommateProfileApi.ts', import.meta.url),
  'utf8'
);
const loadProfileApi = (isMock) => {
  const store = new Map();
  const code = transpile(profileApiSource)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/services\/roommateProfileMock['"];?/, 'const { readMockRoommateProfile, writeMockRoommateProfile } = dependencies.mock;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\/roommatesApi['"];?/, 'const { createRoommateApiError, roommatesApi } = dependencies.base;')
    .replace('export const roommateProfileApi =', 'const roommateProfileApi =')
    .concat('\nreturn roommateProfileApi;');

  return new Function('dependencies', code)({
    mock: {
      readMockRoommateProfile: (uid) => store.get(uid) ?? null,
      writeMockRoommateProfile: (uid, p) => {
        store.set(uid, p);
        return p;
      },
    },
    base: {
      createRoommateApiError: prodApi && Object.assign(new Error('err'), { statusCode: 503 })
        ? (statusCode, message) => Object.assign(new Error(message), { statusCode })
        : undefined,
      roommatesApi: { isMock },
    },
  });
};

const demoProfileApi = loadProfileApi(true);
assert.equal(await demoProfileApi.get('u-1'), null);
const savedProfile = await demoProfileApi.save('u-1', { isMatchingEnabled: true, roomStatus: 'LOOKING' });
assert.equal(savedProfile.isMatchingEnabled, true);
assert.equal((await demoProfileApi.get('u-1')).isMatchingEnabled, true);

const abortedAc = new AbortController();
abortedAc.abort();
await assert.rejects(() => demoProfileApi.get('u-1', abortedAc.signal));

const nonMockProfileApi = loadProfileApi(false);
await assert.rejects(() => nonMockProfileApi.get('u-1'), (err) => err instanceof Error && err.statusCode === 503);
await assert.rejects(() => nonMockProfileApi.save('u-1', {}), (err) => err instanceof Error && err.statusCode === 503);

// 6. Roommate group mock & API checks (create/join/edit/transfer/message, corrupt storage recovery, 503 gate)
const [groupConstantsSrc, groupValidationSrc, groupMockDataSrc, groupMockSrc, groupApiSrc] = await Promise.all([
  readFile(new URL('../src/features/roommates/groupConstants.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/roommates/utils/groupValidation.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/roommates/services/roommateGroupMockData.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/roommates/services/roommateGroupMock.ts', import.meta.url), 'utf8'),
  readFile(new URL('../src/features/roommates/api/roommateGroupApi.ts', import.meta.url), 'utf8'),
]);

const groupConstants = new Function(
  transpile(groupConstantsSrc)
    .replace(/export\s+const\s+/g, 'const ')
    .concat('\nreturn { ROOMMATE_GROUP_CAPACITY, ROOMMATE_GROUP_NAME_LIMIT, ROOMMATE_GROUP_AREA_LIMIT, ROOMMATE_GROUP_GOAL_LIMIT, ROOMMATE_GROUP_MESSAGE_LIMIT, ROOMMATE_GROUP_BUDGET_LIMIT, ROOMMATE_GROUP_CODE_PREFIX, ROOMMATE_GROUP_FULL_SAMPLE_CODE, ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE, EMPTY_GROUP_FIELDS };')
)();
const groupValidation = new Function('c', transpile(groupValidationSrc)
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/groupConstants['"];?/, 'const { ROOMMATE_GROUP_AREA_LIMIT, ROOMMATE_GROUP_BUDGET_LIMIT, ROOMMATE_GROUP_GOAL_LIMIT, ROOMMATE_GROUP_NAME_LIMIT } = c;')
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { normalizeGroupCode, isGroupCode, normalizeGroupFields, validateGroupFields };'))(groupConstants);
const groupMockData = new Function('c', transpile(groupMockDataSrc)
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/groupConstants['"];?/, 'const { ROOMMATE_GROUP_CAPACITY, ROOMMATE_GROUP_FULL_SAMPLE_CODE, ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE } = c;')
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { makeMockAccountGroups, makeMockDemoGroup };'))(groupConstants);
const groupMock = new Function('deps', transpile(groupMockSrc)
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/groupConstants['"];?/, 'const { ROOMMATE_GROUP_CAPACITY, ROOMMATE_GROUP_CODE_PREFIX, ROOMMATE_GROUP_MESSAGE_LIMIT } = deps.c;')
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/groupValidation['"];?/, 'const { isGroupCode, normalizeGroupCode, normalizeGroupFields, validateGroupFields } = deps.v;')
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\/roommateGroupMockData['"];?/, 'const { makeMockAccountGroups, makeMockDemoGroup } = deps.d;')
  .replace(/export\s+function\s+/g, 'function ')
  .replace(/export\s+async\s+function\s+/g, 'async function ')
  .concat('\nreturn { getMockGroupStorageKey, getMockRoommateGroup, updateMockRoommateGroup };'))({
  c: groupConstants,
  v: groupValidation,
  d: groupMockData,
});

const prevLocalStorage = globalThis.localStorage;
const storageMap = new Map();
globalThis.localStorage = {
  getItem: (key) => storageMap.get(key) ?? null,
  setItem: (key, val) => storageMap.set(key, String(val)),
  removeItem: (key) => storageMap.delete(key),
  clear: () => storageMap.clear(),
};

try {
  const actor1 = { id: 'tenant-1', name: 'Sinh Viên A' };
  const actor2 = { id: 'tenant-2', name: 'Sinh Viên B' };

  assert.equal(groupMock.getMockRoommateGroup('account', actor1), null);
  assert.ok(groupMock.getMockRoommateGroup('demo', actor1));

  const created = await groupMock.updateMockRoommateGroup('account', actor1, {
    type: 'create',
    fields: { name: 'Nhóm test', area: 'Quận 10', budget: '3000000', goal: 'Tìm studio' },
  });
  assert.match(created.code, /^RM-GRP-/);
  assert.equal(created.leaderId, 'tenant-1');

  await assert.rejects(() => groupMock.updateMockRoommateGroup('account', actor2, {
    type: 'join',
    code: groupConstants.ROOMMATE_GROUP_FULL_SAMPLE_CODE,
  }), /đủ thành viên/);

  const joined = await groupMock.updateMockRoommateGroup('account', actor2, {
    type: 'join',
    code: created.code,
  });
  assert.equal(joined.members.length, 2);

  await assert.rejects(() => groupMock.updateMockRoommateGroup('account', actor2, {
    type: 'edit',
    fields: { name: 'Hack', area: 'Q10', budget: '2500000', goal: '' },
  }), /Chỉ trưởng nhóm/);

  const messaged = await groupMock.updateMockRoommateGroup('account', actor2, {
    type: 'message',
    text: 'Cuối tuần đi xem phòng nhé!',
  });
  assert.equal(messaged.messages.length, 1);

  const transferred = await groupMock.updateMockRoommateGroup('account', actor1, {
    type: 'transfer',
    memberId: 'tenant-2',
  });
  assert.equal(transferred.leaderId, 'tenant-2');

  // Corrupt JSON in localStorage throws controlled Vietnamese error instead of uncaught SyntaxError
  storageMap.set(groupMock.getMockGroupStorageKey('account', actor1.id), '{invalid-json');
  assert.throws(() => groupMock.getMockRoommateGroup('account', actor1), /Không thể đọc dữ liệu nhóm demo/);

  const loadGroupApi = (isMock) => new Function('deps', transpile(groupApiSrc)
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\.\/services\/roommateGroupMock['"];?/, 'const { getMockRoommateGroup, updateMockRoommateGroup } = deps.m;')
    .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\/roommatesApi['"];?/, 'const { createRoommateApiError, roommatesApi } = deps.b;')
    .replace('export const roommateGroupApi =', 'const roommateGroupApi =')
    .concat('\nreturn roommateGroupApi;'))({
    m: groupMock,
    b: {
      createRoommateApiError: (statusCode, message) => Object.assign(new Error(message), { statusCode }),
      roommatesApi: { isMock },
    },
  });

  const nonMockGroupApi = loadGroupApi(false);
  await assert.rejects(() => nonMockGroupApi.get('account', actor1), (err) => err instanceof Error && err.statusCode === 503);
  await assert.rejects(() => nonMockGroupApi.submit('account', actor1, { type: 'message', text: 'hi' }), (err) => err instanceof Error && err.statusCode === 503);

  const demoGroupApi = loadGroupApi(true);
  await assert.rejects(() => demoGroupApi.get('demo', actor1, abortedAc.signal));
} finally {
  globalThis.localStorage = prevLocalStorage;
}

console.log('[PASS] Roommates API regression tests passed.');

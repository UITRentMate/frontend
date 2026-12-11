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
    .replace('export const roommatesApi', 'const roommatesApi')
    .replace('export default roommatesApi;', 'return roommatesApi;');

  return new Function('dependencies', factoryCode)(dependencies);
}

// Explicit mock mode supports a production demo and scopes state by account.
const mockApi = await loadApi(false, 'true', {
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

// Duplicate connection rejected with 409, invalid ID with 400, missing candidate with 404
await assert.rejects(
  mockApi.sendConnection('rm-01', 'tenant-a'),
  (err) => err?.statusCode === 409
);
await assert.rejects(
  mockApi.sendConnection('..'),
  (err) => err?.statusCode === 400
);
await assert.rejects(
  mockApi.sendConnection('rm-999'),
  (err) => err?.statusCode === 404
);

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
await assert.rejects(mockApi.inviteToRoommateGroup('rm-09', 'tenant-a'), (err) => err?.statusCode === 409);
await assert.rejects(mockApi.inviteToRoommateGroup('missing', 'tenant-a'), (err) => err?.statusCode === 404);

// Production defaults to the real API.
let capturedUrl = '';
let capturedParams = null;
let postUrl = '';
const prodSample = validationModule.filterAndSortRoommates(
  fixturesModule.MOCK_ROOMMATE_CANDIDATES,
  fixturesModule.MOCK_ROOMMATE_MY_PROFILE,
  {}
);

const prodApi = await loadApi(false, undefined, {
  get: async (url, cfg) => {
    capturedUrl = url;
    capturedParams = cfg?.params ?? null;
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

const prodRes = await prodApi.getRoommates({
  page: 1,
  limit: 10,
  gender: 'MALE',
  maxBudget: 3500000,
  area: 'QUAN_10',
  lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30'],
  sort: 'MATCH_DESC',
  scenario: 'NO_PROFILE',
});
assert.equal(capturedUrl, '/roommates');
assert.equal(capturedParams.lifestyles, 'NO_SMOKING,SLEEP_BEFORE_23_30');
assert.equal(capturedParams.scenario, undefined);
assert.equal(prodRes.items.length, 2);
await assert.rejects(prodApi.getRoommateDetail('rm-09', 'tenant-a'), (err) => err?.statusCode === 503);

await prodApi.sendConnection(' rm-02 ');
assert.equal(postUrl, '/roommates/rm-02/connections');

// 3. Reject malformed API responses
for (const malformed of [{}, { data: null }, { data: {} }, { data: { items: null } }]) {
  const badApi = await loadApi(false, 'false', {
    get: async () => ({ data: malformed }),
    post: async () => ({ data: null }),
  });
  await assert.rejects(badApi.getRoommates());
}

console.log('[PASS] Roommates API regression tests passed.');

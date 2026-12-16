import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/complaint-detail/api/complaintDetailApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/complaint-detail/utils/validation.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/complaint-detail/services/mockData.ts', import.meta.url),
  'utf8'
);

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(validationSource)).toString('base64')
);
const { MOCK_COMPLAINT_DETAILS_BY_ID } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(fixtureSource)).toString('base64')
);

async function loadApi(dev, detailMock, listMock, client) {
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
      'const { MOCK_COMPLAINT_DETAILS_BY_ID } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { findMockComplaintDetailById, normalizeComplaintDetailId, normalizeComplaintDetailRecord } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_COMPLAINT_DETAIL_MOCK', JSON.stringify(detailMock))
    .replaceAll('import.meta.env.VITE_COMPLAINTS_MOCK', JSON.stringify(listMock));

  const dependencies = {
    client,
    fixtures: { MOCK_COMPLAINT_DETAILS_BY_ID },
    validation: validationModule,
    endpoints: {
      COMPLAINTS: {
        DETAIL: (complaintId) => `/complaints/${encodeURIComponent(complaintId)}`,
      },
    },
  };

  const factoryCode = code
    .replace('export const complaintDetailApi', 'const complaintDetailApi')
    .replace('export default complaintDetailApi;', 'return complaintDetailApi;');

  return new Function('dependencies', factoryCode)(dependencies);
}

// 1. Blank ID rejected synchronously with 400
for (const dev of [true, false]) {
  const api = await loadApi(dev, 'true', 'true', { get: async () => ({}) });
  await assert.rejects(
    api.getComplaintDetail('   '),
    (error) => error?.statusCode === 400
  );
}

// 2. Mock lookup in DEV when detail mock enabled (or inherited from list mock)
const mockApi = await loadApi(true, 'true', 'false', {
  get: async () => {
    throw new Error('Should not call network in mock mode');
  },
});
const detailById = await mockApi.getComplaintDetail('cmp-2027-001');
assert.equal(detailById.complaintCode, 'CMP-2027-001');
detailById.title = 'Mutated';
assert.notEqual(MOCK_COMPLAINT_DETAILS_BY_ID['cmp-2027-001'].title, 'Mutated');
const detailByCode = await mockApi.getComplaintDetail('  CMP-2027-002  ');
assert.equal(detailByCode.id, 'cmp-2027-002');
await assert.rejects(
  mockApi.getComplaintDetail('cmp-does-not-exist'),
  (error) => error?.statusCode === 404
);

// Explicit VITE_COMPLAINT_DETAIL_MOCK='false' disables inheritance from list mock
let networkCalls = 0;
const disabledInheritApi = await loadApi(true, 'false', 'true', {
  get: async (url) => {
    networkCalls += 1;
    return { data: { data: MOCK_COMPLAINT_DETAILS_BY_ID['cmp-2027-001'] }, url };
  },
});
await disabledInheritApi.getComplaintDetail('cmp-2027-001');
assert.equal(networkCalls, 1);

// 3. Production build NEVER uses mock even when flags are 'true'
let lastRequestedUrl = '';
const prodApi = await loadApi(false, 'true', 'true', {
  get: async (url) => {
    lastRequestedUrl = url;
    return { data: { data: MOCK_COMPLAINT_DETAILS_BY_ID['cmp-2027-003'] } };
  },
});
const prodRes = await prodApi.getComplaintDetail(' cmp/2027 003 ');
assert.equal(lastRequestedUrl, '/complaints/cmp%2F2027%20003');
assert.equal(prodRes.id, 'cmp-2027-003');

// 4. Real API error propagation & malformed payload rejection
for (const statusCode of [400, 401, 403, 404, 422, 429, 500, 0]) {
  const failure = { statusCode, message: 'err' };
  const failingApi = await loadApi(false, 'false', 'false', {
    get: async () => {
      throw failure;
    },
  });
  await assert.rejects(
    failingApi.getComplaintDetail('cmp-2027-001'),
    (error) => error === failure
  );
}

for (const badBody of [{}, { data: null }, { data: {} }, { data: [] }]) {
  const badApi = await loadApi(false, 'false', 'false', {
    get: async () => ({ data: badBody }),
  });
  await assert.rejects(badApi.getComplaintDetail('cmp-2027-001'));
}

console.log('[PASS] Complaint Detail API regression tests passed.');

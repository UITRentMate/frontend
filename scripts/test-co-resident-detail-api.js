import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/co-resident-detail/api/coResidentDetailApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/co-resident-detail/services/mockData.ts', import.meta.url),
  'utf8'
);
const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CO_RESIDENT_DETAIL, MOCK_CO_RESIDENT_DETAILS_BY_KEY } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  code = code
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
      'const { MOCK_CO_RESIDENT_DETAIL, MOCK_CO_RESIDENT_DETAILS_BY_KEY } = dependencies.fixtures;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CO_RESIDENT_DETAIL_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_CO_RESIDENT_DETAIL, MOCK_CO_RESIDENT_DETAILS_BY_KEY },
    endpoints: {
      CO_RESIDENTS: {
        DETAIL_BY_CONTRACT: (contractId, residentId) =>
          `/contracts/${encodeURIComponent(contractId)}/co-residents/${encodeURIComponent(residentId)}`,
      },
    },
  };

  const factoryCode = code
    .replace('export const coResidentDetailApi', 'const coResidentDetailApi')
    .replace('export default coResidentDetailApi;', 'return coResidentDetailApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

for (const dev of [true, false]) {
  for (const statusCode of [400, 401, 403, 404, 422, 500, 0]) {
    const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
    const client = {
      get: async () => {
        throw failure;
      },
    };
    const api = await loadApi(dev, 'false', client);
    await assert.rejects(
      api.getCoResidentDetail('rm-ctr-001', 'co-res-001'),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getCoResidentDetail('rm-ctr-001', 'co-res-001'));
  }
}

let calls = 0;
let lastRequestedUrl = '';
const client = {
  get: async (url) => {
    calls++;
    lastRequestedUrl = url;
    return { data: { data: MOCK_CO_RESIDENT_DETAIL } };
  },
};

const mockApi = await loadApi(true, 'true', client);
const defaultMatch = await mockApi.getCoResidentDetail('rm-ctr-001', 'co-res-001');
assert.equal(defaultMatch.contractCode, 'RM-CTR-001');
assert.equal(defaultMatch.resident.fullName, 'Trần Quốc Bảo');
assert.equal(defaultMatch.resident.status, 'ACTIVE');

const movedOutMatch = await mockApi.getCoResidentDetail('  CTR-005  ', '  CO-RES-005B  ');
assert.equal(movedOutMatch.contractId, 'CTR-005');
assert.equal(movedOutMatch.resident.fullName, 'Lý Gia Hân');
assert.equal(movedOutMatch.resident.status, 'MOVED_OUT');

await assert.rejects(
  mockApi.getCoResidentDetail('rm-ctr-001', 'forbidden'),
  (error) => error && error.statusCode === 403
);

await assert.rejects(
  mockApi.getCoResidentDetail('rm-ctr-001', 'non-existent-member'),
  (error) => error && error.statusCode === 404
);
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
assert.equal(
  await productionApi.getCoResidentDetail('rm-ctr-001/a', 'co-res/1'),
  MOCK_CO_RESIDENT_DETAIL
);
assert.equal(calls, 1);
assert.equal(lastRequestedUrl, '/contracts/rm-ctr-001%2Fa/co-residents/co-res%2F1');

console.log('Co-Resident Detail API regression tests passed.');

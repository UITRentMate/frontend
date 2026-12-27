import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/co-residents/api/coResidentsApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/co-residents/services/mockData.ts', import.meta.url),
  'utf8'
);
const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CO_RESIDENTS_OVERVIEW, MOCK_CO_RESIDENTS_BY_CONTRACT_ID } = await import(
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
      'const { MOCK_CO_RESIDENTS_OVERVIEW, MOCK_CO_RESIDENTS_BY_CONTRACT_ID } = dependencies.fixtures;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CO_RESIDENTS_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_CO_RESIDENTS_OVERVIEW, MOCK_CO_RESIDENTS_BY_CONTRACT_ID },
    endpoints: {
      CO_RESIDENTS: {
        LIST_BY_CONTRACT: (id) => `/contracts/${encodeURIComponent(id)}/co-residents`,
      },
    },
  };

  const factoryCode = code
    .replace('export const coResidentsApi', 'const coResidentsApi')
    .replace('export default coResidentsApi;', 'return coResidentsApi;');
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
      api.getCoResidentsByContract('rm-ctr-001'),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getCoResidentsByContract('rm-ctr-001'));
  }
}

let calls = 0;
let lastRequestedUrl = '';
const client = {
  get: async (url) => {
    calls++;
    lastRequestedUrl = url;
    return { data: { data: MOCK_CO_RESIDENTS_OVERVIEW } };
  },
};

const mockApi = await loadApi(true, 'true', client);
const defaultMatch = await mockApi.getCoResidentsByContract('rm-ctr-001');
assert.equal(defaultMatch.contractCode, 'RM-CTR-001');
assert.equal(defaultMatch.coResidents.length, 1);
assert.equal(defaultMatch.coResidents[0].fullName, 'Trần Quốc Bảo');

const trimmedUpperMatch = await mockApi.getCoResidentsByContract('  RM-CTR-002  ');
assert.equal(trimmedUpperMatch.contractId, 'RM-CTR-002');
assert.equal(trimmedUpperMatch.viewerRole, 'CO_RESIDENT');

const emptyListMatch = await mockApi.getCoResidentsByContract('ctr-002');
assert.equal(emptyListMatch.coResidents.length, 0);

const fallbackMatch = await mockApi.getCoResidentsByContract('contract-custom');
assert.equal(fallbackMatch.contractId, 'contract-custom');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
assert.equal(await productionApi.getCoResidentsByContract('rm-ctr-001/a'), MOCK_CO_RESIDENTS_OVERVIEW);
assert.equal(calls, 1);
assert.equal(lastRequestedUrl, '/contracts/rm-ctr-001%2Fa/co-residents');

console.log('Co-Residents API regression tests passed.');

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/contract-detail/api/contractDetailApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/contract-detail/services/mockData.ts', import.meta.url),
  'utf8'
);
const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CONTRACT_DETAIL, MOCK_CONTRACT_DETAILS_BY_ID } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  code = code
    .replace(/import .* from ['"]@\/api\/endpoints['"];?/, 'const ENDPOINTS = dependencies.endpoints;')
    .replace(/import .* from ['"]@\/lib\/apiClient['"];?/, 'const apiClient = dependencies.client;')
    .replace(
      /import .* from ['"]\.\.\/services\/mockData['"];?/,
      'const { MOCK_CONTRACT_DETAIL, MOCK_CONTRACT_DETAILS_BY_ID } = dependencies.fixtures;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CONTRACT_DETAIL_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_CONTRACT_DETAIL, MOCK_CONTRACT_DETAILS_BY_ID },
    endpoints: { CONTRACT_DETAIL: { DETAIL: (id) => '/contracts/' + id } },
  };

  const factoryCode = code
    .replace('export const contractDetailApi', 'const contractDetailApi')
    .replace('export default contractDetailApi;', 'return contractDetailApi;');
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
      api.getContractDetail('rm-ctr-001'),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getContractDetail('rm-ctr-001'));
  }
}

let calls = 0;
const client = {
  get: async () => {
    calls++;
    return { data: { data: MOCK_CONTRACT_DETAIL } };
  },
};

const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getContractDetail('contract-test')).id, 'contract-test');
assert.equal((await mockApi.getContractDetail('RM-CTR-002')).viewerRole, 'CO_RESIDENT');
assert.equal((await mockApi.getContractDetail('ctr-003')).room.title, 'Phòng C-104');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
assert.equal(await productionApi.getContractDetail('rm-ctr-001'), MOCK_CONTRACT_DETAIL);
assert.equal(calls, 1);

console.log('Contract Detail API regression tests passed.');

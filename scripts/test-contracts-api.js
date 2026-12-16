import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

import { filterAndPaginateContracts } from '../src/features/contracts/utils/validation.ts';

const apiSource = await readFile(
  new URL('../src/features/contracts/api/contractsApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/contracts/services/mockData.ts', import.meta.url),
  'utf8'
);
const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CONTRACTS } = await import(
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
      'const MOCK_CONTRACTS = dependencies.fixture;'
    )
    .replace(
      /import .* from ['"]\.\.\/utils\/validation['"];?/,
      'const filterAndPaginateContracts = dependencies.filterAndPaginateContracts;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CONTRACTS_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixture: MOCK_CONTRACTS,
    filterAndPaginateContracts,
    endpoints: { CONTRACTS: { LIST: '/contracts', DETAIL: (id) => '/contracts/' + id } },
  };

  const factoryCode = code
    .replace('export const contractsApi', 'const contractsApi')
    .replace('export default contractsApi;', 'return contractsApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

for (const dev of [true, false]) {
  for (const statusCode of [400, 401, 403, 404, 422, 500, 0]) {
    const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
    const client = { get: async () => { throw failure; } };
    const api = await loadApi(dev, 'false', client);
    await assert.rejects(
      api.getContracts({ page: 1, limit: 6, status: 'ALL', search: '' }),
      (error) => error === failure
    );
  }
  for (const emptyData of [{}, { data: null }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getContracts({ page: 1, limit: 6 }));
  }
}

let calls = 0;
let lastQueryParams = null;
const realResponse = { items: MOCK_CONTRACTS.slice(0, 2), page: 1, limit: 6, total: 2 };
const client = {
  get: async (_url, config) => {
    calls++;
    lastQueryParams = config?.params ?? null;
    return { data: { data: realResponse } };
  },
};

const mockApi = await loadApi(true, 'true', client);
const allMockRes = await mockApi.getContracts({ page: 1, limit: 6, status: 'ALL', search: '' });
assert.equal(allMockRes.total, 6);
assert.equal(allMockRes.items.length, 6);

const filteredMockRes = await mockApi.getContracts({
  page: 1,
  limit: 6,
  status: 'ACTIVE',
  search: 'AG-302',
});
assert.equal(filteredMockRes.total, 1);
assert.equal(filteredMockRes.items[0].contractCode, 'RM-CTR-001');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
const prodRes = await productionApi.getContracts({
  page: 2,
  limit: 6,
  status: 'EXPIRED',
  search: '  RM-CTR-004  ',
});
assert.equal(prodRes, realResponse);
assert.equal(calls, 1);
assert.deepEqual(lastQueryParams, {
  page: 2,
  limit: 6,
  status: 'EXPIRED',
  search: 'RM-CTR-004',
});

console.log('Contracts API regression tests passed.');

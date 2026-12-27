import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/complaints/api/complaintsApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/complaints/utils/validation.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/complaints/services/mockData.ts', import.meta.url),
  'utf8'
);

const validationCode = ts.transpileModule(validationSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(validationCode).toString('base64')
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_COMPLAINTS } = await import(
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
      'const { MOCK_COMPLAINTS } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { MAX_COMPLAINTS_PAGE_SIZE, filterAndPaginateComplaints, isValidComplaintStatusFilter, normalizeComplaintSearch } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_COMPLAINTS_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_COMPLAINTS },
    validation: validationModule,
    endpoints: {
      COMPLAINTS: {
        LIST: '/complaints',
      },
    },
  };

  const factoryCode = code
    .replace('export const complaintsApi', 'const complaintsApi')
    .replace('export default complaintsApi;', 'return complaintsApi;');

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
      api.getComplaints({ page: 1, limit: 10 }),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getComplaints({ page: 1, limit: 10 }));
  }
}

let calls = 0;
let lastUrl = '';
let lastParams = null;
const sampleResponse = validationModule.filterAndPaginateComplaints(MOCK_COMPLAINTS, {
  page: 1,
  limit: 10,
});
const client = {
  get: async (url, config) => {
    calls += 1;
    lastUrl = url;
    lastParams = config?.params ?? null;
    return { data: { data: sampleResponse } };
  },
};

const mockApi = await loadApi(true, 'true', client);
const mockAll = await mockApi.getComplaints({ page: 1, limit: 10 });
assert.equal(mockAll.items.length, 3);
assert.equal(mockAll.total, 3);
assert.equal(mockAll.activeHighlightComplaint?.complaintCode, 'CMP-2027-001');

const mockVerifying = await mockApi.getComplaints({ status: 'VERIFYING' });
assert.equal(mockVerifying.items.length, 1);
assert.equal(mockVerifying.items[0].complaintCode, 'CMP-2027-002');
assert.equal(mockVerifying.activeHighlightComplaint?.complaintCode, 'CMP-2027-001');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
const prodRes = await productionApi.getComplaints({
  page: 2,
  limit: 10,
  status: 'PENDING_RECEPTION',
  search: '  CMP-2027-001  ',
});
assert.equal(prodRes, sampleResponse);
assert.equal(calls, 1);
assert.equal(lastUrl, '/complaints');
assert.deepEqual(lastParams, {
  page: 2,
  limit: 10,
  status: 'PENDING_RECEPTION',
  search: 'CMP-2027-001',
});

await productionApi.getComplaints({
  page: Number.POSITIVE_INFINITY,
  limit: 500,
  status: 'ALL',
  search: '   ',
});
assert.deepEqual(lastParams, { limit: 100 });

await productionApi.getComplaints({
  page: 0.5,
  limit: 0.5,
  status: 'ALL',
});
assert.deepEqual(lastParams, {});

console.log('✅ Complaints API regression tests passed.');

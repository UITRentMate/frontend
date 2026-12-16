import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/invoice-detail/api/invoiceDetailApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/invoice-detail/services/mockData.ts', import.meta.url),
  'utf8'
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_INVOICE_DETAILS_BY_ID } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

async function loadApi(dev, detailMock, listMock, client) {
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
      'const { MOCK_INVOICE_DETAILS_BY_ID } = dependencies.fixtures;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_INVOICE_DETAIL_MOCK', JSON.stringify(detailMock))
    .replaceAll('import.meta.env.VITE_INVOICES_MOCK', JSON.stringify(listMock));

  const dependencies = {
    client,
    fixtures: { MOCK_INVOICE_DETAILS_BY_ID },
    endpoints: {
      INVOICES: {
        DETAIL: (id) => '/invoices/' + encodeURIComponent(id),
      },
    },
  };

  const factoryCode = code
    .replace('export const invoiceDetailApi', 'const invoiceDetailApi')
    .replace('export default invoiceDetailApi;', 'return invoiceDetailApi;');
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
    const api = await loadApi(dev, 'false', 'false', client);
    await assert.rejects(
      api.getInvoiceDetail('inv-202611-001'),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getInvoiceDetail('inv-202611-001'));
  }
}

let calls = 0;
let lastUrl = '';
const sampleDetail = MOCK_INVOICE_DETAILS_BY_ID['inv-202611-001'];
const client = {
  get: async (url) => {
    calls++;
    lastUrl = url;
    return { data: { data: sampleDetail } };
  },
};

const mockApi = await loadApi(true, 'true', 'false', client);
await assert.rejects(
  mockApi.getInvoiceDetail('   '),
  (err) => err?.statusCode === 400
);

const overdueDetail = await mockApi.getInvoiceDetail('  INV-202611-001 ');
assert.equal(overdueDetail.invoiceCode, 'INV-202611-001');
assert.equal(overdueDetail.isWaterEstimated, true);
assert.equal(overdueDetail.waterViolationStreak, 1);

const coResidentDetail = await mockApi.getInvoiceDetail('inv-202612-003');
assert.equal(coResidentDetail.viewerRole, 'CO_RESIDENT');
assert.equal(coResidentDetail.waterViolationStreak, 3);

await assert.rejects(
  mockApi.getInvoiceDetail('inv-not-found-404'),
  (err) => err?.statusCode === 404
);
assert.equal(calls, 0);

const listInheritedMockApi = await loadApi(true, undefined, 'true', client);
const inheritedRes = await listInheritedMockApi.getInvoiceDetail('inv-202612-001');
assert.equal(inheritedRes.status, 'PARTIALLY_PAID');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', 'true', client);
const prodDetail = await productionApi.getInvoiceDetail('inv-202611-001/test');
assert.equal(prodDetail, sampleDetail);
assert.equal(calls, 1);
assert.equal(lastUrl, '/invoices/inv-202611-001%2Ftest');

console.log('Invoice Detail API regression tests passed.');

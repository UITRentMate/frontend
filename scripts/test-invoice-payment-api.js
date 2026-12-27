import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/invoice-payment/api/invoicePaymentApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/invoice-payment/services/mockData.ts', import.meta.url),
  'utf8'
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_INVOICE_PAYMENTS_BY_ID } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

async function loadApi(dev, paymentMock, detailMock, listMock, client) {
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
      'const { MOCK_INVOICE_PAYMENTS_BY_ID } = dependencies.fixtures;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_INVOICE_PAYMENT_MOCK', JSON.stringify(paymentMock))
    .replaceAll('import.meta.env.VITE_INVOICE_DETAIL_MOCK', JSON.stringify(detailMock))
    .replaceAll('import.meta.env.VITE_INVOICES_MOCK', JSON.stringify(listMock));

  const dependencies = {
    client,
    fixtures: { MOCK_INVOICE_PAYMENTS_BY_ID },
    endpoints: {
      INVOICES: {
        DETAIL: (id) => '/invoices/' + encodeURIComponent(id),
      },
    },
  };

  const factoryCode = code
    .replace('export const invoicePaymentApi', 'const invoicePaymentApi')
    .replace('export default invoicePaymentApi;', 'return invoicePaymentApi;');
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
    const api = await loadApi(dev, 'false', 'false', 'false', client);
    await assert.rejects(
      api.getInvoicePaymentDetail('inv-202611-001'),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', 'false', 'false', {
      get: async () => ({ data: emptyData }),
    });
    await assert.rejects(api.getInvoicePaymentDetail('inv-202611-001'));
  }
}

let calls = 0;
let lastUrl = '';
const samplePayment = MOCK_INVOICE_PAYMENTS_BY_ID['inv-202611-001'];
const client = {
  get: async (url) => {
    calls++;
    lastUrl = url;
    return { data: { data: samplePayment } };
  },
};

const mockApi = await loadApi(true, 'true', 'false', 'false', client);
await assert.rejects(
  mockApi.getInvoicePaymentDetail('   '),
  (err) => err?.statusCode === 400
);

const overduePayment = await mockApi.getInvoicePaymentDetail('  INV-202611-001 ');
assert.equal(overduePayment.invoiceCode, 'INV-202611-001');
assert.equal(overduePayment.bankAccount.accountNumber, '0368889988');
assert.equal(overduePayment.landlord.name, 'Nguyễn Văn An');

const coResidentPayment = await mockApi.getInvoicePaymentDetail('inv-202612-003');
assert.equal(coResidentPayment.viewerRole, 'CO_RESIDENT');

await assert.rejects(
  mockApi.getInvoicePaymentDetail('inv-unknown-404'),
  (err) => err?.statusCode === 404
);
assert.equal(calls, 0);

const inheritedListMockApi = await loadApi(true, undefined, undefined, 'true', client);
const inheritedPayment = await inheritedListMockApi.getInvoicePaymentDetail('inv-202612-001');
assert.equal(inheritedPayment.status, 'PARTIALLY_PAID');
assert.equal(calls, 0);

const explicitDisabledMockApi = await loadApi(true, 'false', 'true', 'true', client);
const liveInDev = await explicitDisabledMockApi.getInvoicePaymentDetail('inv-202611-001');
assert.equal(liveInDev, samplePayment);
assert.equal(calls, 1);

const productionApi = await loadApi(false, 'true', 'true', 'true', client);
const prodPayment = await productionApi.getInvoicePaymentDetail('inv-202611-001/pay');
assert.equal(prodPayment, samplePayment);
assert.equal(calls, 2);
assert.equal(lastUrl, '/invoices/inv-202611-001%2Fpay');

console.log('Invoice Payment API regression tests passed.');

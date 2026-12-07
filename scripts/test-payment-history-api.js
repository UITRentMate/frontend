import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/payment-history/api/paymentHistoryApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/payment-history/utils/validation.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/payment-history/services/mockData.ts', import.meta.url),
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
const { MOCK_PAYMENT_HISTORY_RECORDS } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

async function loadApi(dev, historyMock, paymentMock, detailMock, listMock, client) {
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
      'const { MOCK_PAYMENT_HISTORY_RECORDS } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { parseSubmittedAtParts } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_PAYMENT_HISTORY_MOCK', JSON.stringify(historyMock))
    .replaceAll('import.meta.env.VITE_INVOICE_PAYMENT_MOCK', JSON.stringify(paymentMock))
    .replaceAll('import.meta.env.VITE_INVOICE_DETAIL_MOCK', JSON.stringify(detailMock))
    .replaceAll('import.meta.env.VITE_INVOICES_MOCK', JSON.stringify(listMock));

  const dependencies = {
    client,
    fixtures: { MOCK_PAYMENT_HISTORY_RECORDS },
    validation: validationModule,
    endpoints: {
      INVOICES: {
        LIST: '/invoices',
        PAYMENT_PROOFS: (id) => '/invoices/' + encodeURIComponent(id) + '/payment-proofs',
      },
    },
  };

  const factoryCode = code
    .replace('export const paymentHistoryApi', 'const paymentHistoryApi')
    .replace('export default paymentHistoryApi;', 'return paymentHistoryApi;');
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
    const api = await loadApi(dev, 'false', 'false', 'false', 'false', client);
    await assert.rejects(
      api.getPaymentHistory(),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', 'false', 'false', 'false', {
      get: async () => ({ data: emptyData }),
    });
    await assert.rejects(api.getPaymentHistory());
  }
}

let requestedUrls = [];
const liveClient = {
  get: async (url) => {
    requestedUrls.push(url);
    if (url === '/invoices') {
      return {
        data: {
          data: {
            items: [
              {
                id: 'inv-1',
                invoiceCode: 'INV-202611-001',
                billingMonth: '2026-11',
                contractCode: 'RM-CTR-001',
                roomShortLabel: 'Phòng AG-302',
              },
              {
                id: 'inv-2',
                invoiceCode: 'INV-202612-001',
                billingMonth: '2026-12',
                contractCode: 'RM-CTR-001',
                roomCode: 'AG-302',
              },
            ],
          },
        },
      };
    }
    if (url === '/invoices/inv-1/payment-proofs') {
      return {
        data: {
          data: [
            {
              id: 'p-older',
              installmentLabel: 'Thanh toán đủ',
              amountReported: 5000000,
              confirmedAmount: 5000000,
              status: 'CONFIRMED',
              submittedAt: '02/11/2026 08:30',
              reviewedAt: '02/11/2026 10:00',
            },
          ],
        },
      };
    }
    return {
      data: {
        data: {
          items: [
            {
              id: 'p-newer',
              amountReported: 2500000,
              confirmedAmount: null,
              status: 'PENDING',
              submittedAt: '2026-12-06T14:20:00Z',
            },
          ],
        },
      },
    };
  },
};

const mockApi = await loadApi(true, 'true', 'false', 'false', 'false', liveClient);
const mockRecords = await mockApi.getPaymentHistory();
assert.equal(mockRecords.length, 5);
assert.equal(requestedUrls.length, 0);

const inheritedMockApi = await loadApi(true, undefined, undefined, undefined, 'true', liveClient);
const inheritedRecords = await inheritedMockApi.getPaymentHistory();
assert.equal(inheritedRecords.length, 5);
assert.equal(requestedUrls.length, 0);

const productionApi = await loadApi(false, 'true', 'true', 'true', 'true', liveClient);
const liveRecords = await productionApi.getPaymentHistory();
assert.equal(liveRecords.length, 2);
assert.equal(liveRecords[0].id, 'p-newer');
assert.equal(liveRecords[0].roomCode, 'AG-302');
assert.equal(liveRecords[0].isExternalTransferNote, true);
assert.equal(liveRecords[1].id, 'p-older');
assert.equal(liveRecords[1].roomCode, 'AG-302');
assert.deepEqual(requestedUrls, [
  '/invoices',
  '/invoices/inv-1/payment-proofs',
  '/invoices/inv-2/payment-proofs',
]);

console.log('Payment History API regression tests passed.');

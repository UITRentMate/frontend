import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/invoices/api/invoicesApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/invoices/utils/validation.ts', import.meta.url),
  'utf8'
);
const formatterSource = await readFile(
  new URL('../src/utils/invoiceFormatters.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/invoices/services/mockData.ts', import.meta.url),
  'utf8'
);

const validationCode = ts.transpileModule(validationSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(validationCode).toString('base64')
);

const formatterCode = ts.transpileModule(formatterSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const formatterModule = await import(
  'data:text/javascript;base64,' + Buffer.from(formatterCode).toString('base64')
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_INVOICES } = await import(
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
      /import\s+\{[\s\S]*?\}\s+from\s+['"]@\/utils['"];?/,
      'const { isValidBillingMonth } = dependencies.formatters;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/services\/mockData['"];?/,
      'const { MOCK_INVOICES } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { filterAndPaginateInvoices, isValidInvoiceStatusFilter } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_INVOICES_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_INVOICES },
    validation: validationModule,
    formatters: formatterModule,
    endpoints: {
      INVOICES: {
        LIST: '/invoices',
      },
    },
  };

  const factoryCode = code
    .replace('export const invoicesApi', 'const invoicesApi')
    .replace('export default invoicesApi;', 'return invoicesApi;');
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
      api.getInvoices({ page: 1, limit: 4 }),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getInvoices({ page: 1, limit: 4 }));
  }
}

let calls = 0;
let lastUrl = '';
let lastParams = null;
const sampleResponse = validationModule.filterAndPaginateInvoices(MOCK_INVOICES, {
  page: 1,
  limit: 4,
});
const client = {
  get: async (url, config) => {
    calls++;
    lastUrl = url;
    lastParams = config?.params ?? null;
    return { data: { data: sampleResponse } };
  },
};

const mockApi = await loadApi(true, 'true', client);
const pageOne = await mockApi.getInvoices({ page: 1, limit: 4 });
assert.equal(pageOne.items.length, 4);
assert.equal(pageOne.total, 6);

const overdueOnly = await mockApi.getInvoices({ status: 'OVERDUE' });
assert.equal(overdueOnly.total, 1);
assert.equal(overdueOnly.items[0].invoiceCode, 'INV-202611-001');

const contractFiltered = await mockApi.getInvoices({ contractId: 'rm-ctr-002' });
assert.equal(contractFiltered.total, 2);
assert.equal(contractFiltered.items[0].viewerRole, 'CO_RESIDENT');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
const prodRes = await productionApi.getInvoices({
  page: 2,
  limit: 4,
  contractId: 'rm-ctr-001',
  billingMonth: '2026-12',
  status: 'PARTIALLY_PAID',
  search: '  INV-202612  ',
});
assert.equal(prodRes, sampleResponse);
assert.equal(calls, 1);
assert.equal(lastUrl, '/invoices');
assert.deepEqual(lastParams, {
  page: 2,
  limit: 4,
  contractId: 'rm-ctr-001',
  billingMonth: '2026-12',
  status: 'PARTIALLY_PAID',
  search: 'INV-202612',
});

// Regression test for PR #20 review note: filter catalog must not shrink when backend omits availableContracts/availableBillingMonths
const unfilteredServerSnapshot = {
  items: MOCK_INVOICES,
  availableContracts: undefined,
  availableBillingMonths: undefined,
};
const filteredNarrowSnapshot = {
  items: [MOCK_INVOICES[4]], // only rm-ctr-002 (2026-12)
  availableContracts: undefined,
  availableBillingMonths: undefined,
};
const emptyFilteredSnapshot = {
  items: [],
  availableContracts: undefined,
  availableBillingMonths: undefined,
};

const mergedWhenFiltered = validationModule.mergeInvoiceFilterCatalog([
  unfilteredServerSnapshot,
  filteredNarrowSnapshot,
]);
assert.equal(mergedWhenFiltered.availableContracts.length, 2);
assert.deepEqual(
  mergedWhenFiltered.availableContracts.map((c) => c.contractId),
  ['rm-ctr-001', 'rm-ctr-002']
);
assert.deepEqual(mergedWhenFiltered.availableBillingMonths, [
  '2026-12',
  '2026-11',
  '2026-10',
  '2026-09',
]);

const mergedWhenEmpty = validationModule.mergeInvoiceFilterCatalog([
  unfilteredServerSnapshot,
  emptyFilteredSnapshot,
]);
assert.equal(mergedWhenEmpty.availableContracts.length, 2);
assert.equal(mergedWhenEmpty.availableBillingMonths.length, 4);

console.log('Invoices API regression tests passed.');

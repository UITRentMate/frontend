import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/incidents/api/incidentsApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/features/incidents/utils/validation.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/incidents/services/mockData.ts', import.meta.url),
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
const { MOCK_INCIDENTS } = await import(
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
      'const { MOCK_INCIDENTS } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/validation['"];?/,
      'const { MAX_INCIDENTS_PAGE_SIZE, filterAndPaginateIncidents, isValidIncidentStatusFilter, normalizeIncidentSearch } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_INCIDENTS_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_INCIDENTS },
    validation: validationModule,
    endpoints: {
      INCIDENTS: {
        LIST: '/incidents',
      },
    },
  };

  const factoryCode = code
    .replace('export const incidentsApi', 'const incidentsApi')
    .replace('export default incidentsApi;', 'return incidentsApi;');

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
      api.getIncidents({ page: 1, limit: 10 }),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }, { data: undefined }]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: emptyData }) });
    await assert.rejects(api.getIncidents({ page: 1, limit: 10 }));
  }
}

let calls = 0;
let lastUrl = '';
let lastParams = null;
const sampleResponse = validationModule.filterAndPaginateIncidents(MOCK_INCIDENTS, {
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
const mockAll = await mockApi.getIncidents({ page: 1, limit: 10 });
assert.equal(mockAll.items.length, 3);
assert.equal(mockAll.total, 3);
assert.deepEqual(mockAll.statusCounts, {
  ALL: 3,
  NEW: 1,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 1,
  CLOSED: 0,
});
assert.equal(mockAll.priorityPendingInspection?.incidentCode, 'INC-2027-003');

const mockClosed = await mockApi.getIncidents({ status: 'CLOSED' });
assert.equal(mockClosed.items.length, 0);
assert.equal(mockClosed.total, 0);
assert.deepEqual(mockClosed.statusCounts, {
  ALL: 3,
  NEW: 1,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 1,
  CLOSED: 0,
});
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
const prodRes = await productionApi.getIncidents({
  page: 2,
  limit: 10,
  status: 'PENDING_INSPECTION',
  search: '  INC-2027-003  ',
});
assert.equal(prodRes, sampleResponse);
assert.equal(calls, 1);
assert.equal(lastUrl, '/incidents');
assert.deepEqual(lastParams, {
  page: 2,
  limit: 10,
  status: 'PENDING_INSPECTION',
  search: 'INC-2027-003',
});

await productionApi.getIncidents({
  page: 1,
  limit: 10,
  status: 'ALL',
  search: '   ',
});
assert.deepEqual(lastParams, { page: 1, limit: 10 });

await productionApi.getIncidents({
  page: Number.POSITIVE_INFINITY,
  limit: 500,
  status: 'ALL',
});
assert.deepEqual(lastParams, { limit: 100 });

console.log('✅ Incidents API regression tests passed.');

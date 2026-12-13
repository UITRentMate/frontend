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

const detailApiSource = await readFile(
  new URL('../src/features/incidents/api/incidentDetailApi.ts', import.meta.url),
  'utf8'
);
const detailUtilSource = await readFile(
  new URL('../src/features/incidents/utils/incidentDetail.ts', import.meta.url),
  'utf8'
);
const mockDetailSource = await readFile(
  new URL('../src/features/incidents/services/mockIncidentDetailData.ts', import.meta.url),
  'utf8'
);

const detailUtilModule = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      ts.transpileModule(detailUtilSource, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText
    ).toString('base64')
);

async function loadDetailApi(dev, mock, client) {
  const clonedFixturesUrl =
    'data:text/javascript;base64,' +
    Buffer.from(
      `export const MOCK_INCIDENTS = ${JSON.stringify(MOCK_INCIDENTS)};`
    ).toString('base64');
  const mockDetailUrl =
    'data:text/javascript;base64,' +
    Buffer.from(
      ts
        .transpileModule(mockDetailSource, {
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
        })
        .outputText.replace('./mockData', clonedFixturesUrl)
    ).toString('base64');

  let code = ts.transpileModule(detailApiSource, {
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
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/incidentDetail['"];?/,
      'const { validateRepairRejection } = dependencies.detailUtil;'
    )
    .replace("import('../services/mockIncidentDetailData')", `import(${JSON.stringify(mockDetailUrl)})`)
    .replace("import('../services/mockIncidentDetailData')", `import(${JSON.stringify(mockDetailUrl)})`)
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_INCIDENTS_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    detailUtil: detailUtilModule,
    endpoints: {
      INCIDENTS: {
        LIST: '/incidents',
        DETAIL: (id) => `/repair-tickets/${encodeURIComponent(id)}`,
        CONFIRM: (id) => `/repair-tickets/${encodeURIComponent(id)}/confirm-completion`,
        REJECT: (id) => `/repair-tickets/${encodeURIComponent(id)}/reject-completion`,
      },
    },
  };

  return new Function(
    'dependencies',
    code.replace('export const incidentDetailApi', 'const incidentDetailApi') + '\nreturn incidentDetailApi;'
  )(dependencies);
}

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

// Incident detail & inspection API tests (mock + production)
const mockDetailApi = await loadDetailApi(true, 'true', {
  get: async () => {
    throw new Error('should not call network in mock mode');
  },
  patch: async () => {
    throw new Error('should not call network in mock mode');
  },
});
const mockTicket = await mockDetailApi.getDetail('inc-2027-003');
assert.equal(mockTicket.status, 'AWAITING_CONFIRMATION');
assert.equal(mockTicket.viewerRole, 'PRIMARY_TENANT');
const rejectedMockTicket = await mockDetailApi.inspect('inc-2027-003', {
  kind: 'reject',
  reason: '  Ổ khóa vẫn còn bị kẹt khi vặn  ',
});
assert.equal(rejectedMockTicket.status, 'IN_PROGRESS');
assert.equal(rejectedMockTicket.reopenHistory.length, 1);

const patchCalls = [];
const sampleProdTicket = {
  id: 'ticket-100',
  title: 'Sửa ống nước',
  description: null,
  status: 'AWAITING_CONFIRMATION',
  property: { id: 'p1', name: 'An Gia', address: 'Q10' },
  room: { id: 'r1', roomCode: 'AG-302' },
  createdBy: { id: 'u1', fullName: 'Minh Hoàng' },
  createdAt: '2027-03-01T10:00:00+07:00',
  scheduledAt: null,
  completedAt: '2027-03-02T10:00:00+07:00',
  closedAt: null,
  autoCloseAt: null,
  resolutionPlan: null,
  repairCost: undefined,
  costBearer: null,
  canEscalateToComplaint: false,
  latestRejectionReason: null,
  reopenHistory: null,
  attachments: [],
};

const prodDetailApi = await loadDetailApi(false, 'true', {
  get: async (url) => {
    assert.equal(url, '/repair-tickets/ticket-100');
    return { data: { data: sampleProdTicket } };
  },
  patch: async (url, body) => {
    patchCalls.push({ url, body });
    return {
      data: {
        data: {
          ...sampleProdTicket,
          status: url.endsWith('/confirm-completion') ? 'CLOSED' : 'IN_PROGRESS',
        },
      },
    };
  },
});

const fetchedTicket = await prodDetailApi.getDetail('ticket-100');
assert.equal(fetchedTicket.description, '');
assert.equal(fetchedTicket.repairCost, null);
assert.deepEqual(fetchedTicket.reopenHistory, []);

await assert.rejects(
  prodDetailApi.inspect('ticket-100', { kind: 'reject', reason: 'ngắn' })
);
assert.equal(patchCalls.length, 0);

const confirmedTicket = await prodDetailApi.inspect('ticket-100', { kind: 'confirm' });
assert.equal(confirmedTicket.status, 'CLOSED');
assert.equal(patchCalls[0].url, '/repair-tickets/ticket-100/confirm-completion');

const rejectedTicket = await prodDetailApi.inspect('ticket-100', {
  kind: 'reject',
  reason: '  Nước vẫn còn rò rỉ dưới bồn  ',
});
assert.equal(rejectedTicket.status, 'IN_PROGRESS');
assert.deepEqual(patchCalls[1], {
  url: '/repair-tickets/ticket-100/reject-completion',
  body: { reason: 'Nước vẫn còn rò rỉ dưới bồn' },
});

const malformedDetailApi = await loadDetailApi(false, 'false', {
  get: async () => ({ data: { data: { id: 'broken' } } }),
});
await assert.rejects(malformedDetailApi.getDetail('broken'));

console.log('✅ Incidents API regression tests passed.');

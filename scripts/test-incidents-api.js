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
const { MOCK_INCIDENTS, MOCK_INCIDENT_REPORT_ROOMS } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

const reportApiSource = await readFile(
  new URL('../src/features/incidents/api/incidentReportApi.ts', import.meta.url),
  'utf8'
);
const reportConstantsSource = await readFile(
  new URL('../src/features/incidents/incidentReportConstants.ts', import.meta.url),
  'utf8'
);
const reportValidationSource = await readFile(
  new URL('../src/features/incidents/utils/incidentReportValidation.ts', import.meta.url),
  'utf8'
);
const reportConstantsUrl =
  'data:text/javascript;base64,' +
  Buffer.from(
    ts.transpileModule(reportConstantsSource, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText
  ).toString('base64');
const reportValidationModule = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      ts
        .transpileModule(reportValidationSource, {
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
        })
        .outputText.replace('../incidentReportConstants', reportConstantsUrl)
    ).toString('base64')
);

async function loadReportApi(dev, mock, client) {
  let code = ts.transpileModule(reportApiSource, {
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
      'const { MOCK_INCIDENT_REPORT_ROOMS } = dependencies.fixtures;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/utils\/incidentReportValidation['"];?/,
      'const { formatIncidentReportDescription } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_INCIDENTS_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_INCIDENT_REPORT_ROOMS },
    validation: reportValidationModule,
    endpoints: {
      CONTRACTS: { LIST: '/contracts' },
      INCIDENTS: { LIST: '/incidents', CREATE: '/repair-tickets' },
    },
  };

  return new Function(
    'dependencies',
    code.replace('export const incidentReportApi', 'const incidentReportApi') + '\nreturn incidentReportApi;'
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

// Incident report API tests (mock + production contracts)
const mockReportApi = await loadReportApi(true, 'true', {
  get: async () => {
    throw new Error('should not call network in mock mode');
  },
  postForm: async () => {
    throw new Error('should not call network in mock mode');
  },
});
const mockRooms = await mockReportApi.getReportRooms('user-1');
assert.equal(mockRooms.length, MOCK_INCIDENT_REPORT_ROOMS.length);
const mockCreated = await mockReportApi.createReport({
  roomId: mockRooms[0].id,
  category: 'Điện',
  priority: 'HIGH',
  title: '  Hỏng công tắc đèn  ',
  description: 'Công tắc bật không lên đèn.',
  attachments: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })],
});
assert.ok(mockCreated.id);
assert.equal(mockCreated.title, 'Hỏng công tắc đèn');

let contractPagesFetched = 0;
let postedForm = null;
const prodReportClient = {
  get: async (_url, config) => {
    contractPagesFetched += 1;
    if (config.params.page === 1) {
      return {
        data: {
          data: {
            totalPages: 2,
            items: [
              {
                id: 'c1',
                tenantId: 'tenant-1',
                contractCode: 'CTR-01',
                acceptedAt: '2026-11-01',
                room: { id: 'r1', roomCode: 'A101', property: null },
                landlord: { fullName: 'Chủ trọ A' },
              },
            ],
          },
        },
      };
    }
    return {
      data: {
        data: {
          totalPages: 50,
          items: [],
        },
      },
    };
  },
  postForm: async (url, form) => {
    postedForm = { url, form };
    return {
      data: {
        data: {
          id: 'ticket-001',
          title: 'Hỏng vòi nước',
          status: 'NEW',
        },
      },
    };
  },
};

const prodReportApi = await loadReportApi(false, 'true', prodReportClient);
const prodRooms = await prodReportApi.getReportRooms('tenant-1');
assert.equal(contractPagesFetched, 2);
assert.equal(prodRooms.length, 1);
assert.equal(prodRooms[0].propertyName, 'Khu trọ đang thuê');
assert.equal(prodRooms[0].reporterRole, 'PRIMARY_TENANT');

const prodCreated = await prodReportApi.createReport({
  roomId: 'r1',
  category: 'Cấp thoát nước',
  priority: 'MEDIUM',
  title: '  Hỏng vòi nước  ',
  description: 'Rò rỉ nước liên tục',
  attachments: [new File(['img'], 'leak.png', { type: 'image/png' })],
});
assert.equal(prodCreated.id, 'ticket-001');
assert.equal(postedForm.url, '/repair-tickets');
assert.equal(postedForm.form.get('title'), 'Hỏng vòi nước');
assert.match(String(postedForm.form.get('description')), /^Hạng mục: Cấp thoát nước/);

const invalidReportApi = await loadReportApi(false, 'false', {
  get: async () => ({ data: { data: { items: null, totalPages: -1 } } }),
  postForm: async () => ({ data: { data: { id: '' } } }),
});
await assert.rejects(invalidReportApi.getReportRooms('tenant-1'));
await assert.rejects(
  invalidReportApi.createReport({
    roomId: 'r1',
    category: 'Điện',
    priority: 'LOW',
    title: 'Test lỗi server',
    description: 'Mô tả sự cố hợp lệ',
    attachments: [],
  })
);

console.log('✅ Incidents API regression tests passed.');

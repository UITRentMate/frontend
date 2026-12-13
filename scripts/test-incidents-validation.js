import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

import {
  INCIDENTS_PAGE_SIZE,
  MAX_INCIDENTS_PAGE_SIZE,
  isValidIncidentStatusFilter,
  normalizeIncidentSearch,
  normalizeIncidentQueryParams,
  canInspectIncident,
  parseIncidentDMYDate,
  selectPriorityPendingInspectionIncident,
  computeIncidentStatusCounts,
  filterAndPaginateIncidents,
  formatIncidentPaginationRange,
  buildIncidentPaginationItems,
} from '../src/features/incidents/utils/validation.ts';
import { MOCK_INCIDENTS } from '../src/features/incidents/services/mockData.ts';

assert.strictEqual(INCIDENTS_PAGE_SIZE, 10);

// 1. Status filter guard
assert.strictEqual(isValidIncidentStatusFilter('ALL'), true);
assert.strictEqual(isValidIncidentStatusFilter('NEW'), true);
assert.strictEqual(isValidIncidentStatusFilter('IN_PROGRESS'), true);
assert.strictEqual(isValidIncidentStatusFilter('PENDING_INSPECTION'), true);
assert.strictEqual(isValidIncidentStatusFilter('CLOSED'), true);
assert.strictEqual(isValidIncidentStatusFilter('UNKNOWN'), false);
assert.strictEqual(isValidIncidentStatusFilter(null), false);

// 2. Search normalization & query param clamping
assert.strictEqual(normalizeIncidentSearch('  INC-2027-001   rò rỉ  '), 'INC-2027-001 rò rỉ');
assert.strictEqual(normalizeIncidentSearch('INC\u0000-2027\u0007-001'), 'INC-2027-001');
assert.strictEqual(normalizeIncidentSearch('   '), '');
assert.strictEqual(normalizeIncidentSearch('a'.repeat(150)).length, 100);
assert.deepEqual(
  normalizeIncidentQueryParams({ page: 2.8, limit: 999, status: 'NEW', search: '  vòi  ' }),
  { page: 2, limit: MAX_INCIDENTS_PAGE_SIZE, status: 'NEW', search: 'vòi' }
);

// 3. Role guard for inspection
assert.strictEqual(
  canInspectIncident({ viewerRole: 'PRIMARY_TENANT', status: 'PENDING_INSPECTION' }),
  true
);
assert.strictEqual(
  canInspectIncident({ viewerRole: 'CO_RESIDENT', status: 'PENDING_INSPECTION' }),
  false
);
assert.strictEqual(
  canInspectIncident({ viewerRole: 'PRIMARY_TENANT', status: 'NEW' }),
  false
);
assert.strictEqual(
  canInspectIncident({ viewerRole: 'PRIMARY_TENANT', status: 'IN_PROGRESS' }),
  false
);
assert.strictEqual(
  canInspectIncident({ viewerRole: 'PRIMARY_TENANT', status: 'CLOSED' }),
  false
);

// 4. Date parsing & priority pending inspection selection
assert.strictEqual(parseIncidentDMYDate('28/02/2027')?.getFullYear(), 2027);
assert.strictEqual(parseIncidentDMYDate('31/02/2027'), null);
assert.strictEqual(parseIncidentDMYDate('invalid'), null);
assert.strictEqual(parseIncidentDMYDate(null), null);

const priorityFromMock = selectPriorityPendingInspectionIncident(MOCK_INCIDENTS);
assert.ok(priorityFromMock);
assert.strictEqual(priorityFromMock.incidentCode, 'INC-2027-003');
assert.strictEqual(priorityFromMock.inspectionDeadline, '28/02/2027');

const earliestPriority = selectPriorityPendingInspectionIncident([
  { ...MOCK_INCIDENTS[2], id: 'p-later', incidentCode: 'INC-2027-010', inspectionDeadline: '10/03/2027' },
  { ...MOCK_INCIDENTS[2], id: 'p-earlier', incidentCode: 'INC-2027-009', inspectionDeadline: '25/02/2027' },
]);
assert.strictEqual(earliestPriority?.incidentCode, 'INC-2027-009');

const fallbackPriority = selectPriorityPendingInspectionIncident([
  { ...MOCK_INCIDENTS[0] },
  { ...MOCK_INCIDENTS[2], inspectionDeadline: null },
]);
assert.strictEqual(fallbackPriority?.incidentCode, 'INC-2027-003');
assert.strictEqual(selectPriorityPendingInspectionIncident([MOCK_INCIDENTS[0], MOCK_INCIDENTS[1]]), null);

// 5. Status counts & mock dataset integrity
assert.strictEqual(MOCK_INCIDENTS.length, 3);
const mockCounts = computeIncidentStatusCounts(MOCK_INCIDENTS);
assert.deepEqual(mockCounts, {
  ALL: 3,
  NEW: 1,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 1,
  CLOSED: 0,
});

// 6. Filtering & pagination
const defaultPage = filterAndPaginateIncidents(MOCK_INCIDENTS, {});
assert.strictEqual(defaultPage.items.length, 3);
assert.strictEqual(defaultPage.total, 3);
assert.strictEqual(defaultPage.page, 1);
assert.strictEqual(defaultPage.limit, 10);
assert.deepEqual(defaultPage.statusCounts, {
  ALL: 3,
  NEW: 1,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 1,
  CLOSED: 0,
});
assert.strictEqual(defaultPage.priorityPendingInspection?.incidentCode, 'INC-2027-003');

const closedPage = filterAndPaginateIncidents(MOCK_INCIDENTS, { status: 'CLOSED' });
assert.strictEqual(closedPage.items.length, 0);
assert.strictEqual(closedPage.total, 0);
assert.deepEqual(closedPage.statusCounts, {
  ALL: 3,
  NEW: 1,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 1,
  CLOSED: 0,
});
assert.strictEqual(closedPage.priorityPendingInspection?.incidentCode, 'INC-2027-003');

const searchByCode = filterAndPaginateIncidents(MOCK_INCIDENTS, { search: 'INC-2027-002' });
assert.strictEqual(searchByCode.total, 1);
assert.strictEqual(searchByCode.items[0].incidentCode, 'INC-2027-002');
assert.deepEqual(searchByCode.statusCounts, {
  ALL: 1,
  NEW: 0,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 0,
  CLOSED: 0,
});

const searchByTitle = filterAndPaginateIncidents(MOCK_INCIDENTS, { search: 'khóa cửa' });
assert.strictEqual(searchByTitle.total, 1);
assert.strictEqual(searchByTitle.items[0].incidentCode, 'INC-2027-003');

// 7. Pagination slicing (> 10 items)
const twelveIncidents = Array.from({ length: 12 }, (_, idx) => ({
  ...MOCK_INCIDENTS[0],
  id: `inc-${idx + 1}`,
  incidentCode: `INC-2027-${String(idx + 1).padStart(3, '0')}`,
}));
const page1 = filterAndPaginateIncidents(twelveIncidents, { page: 1, limit: 10 });
const page2 = filterAndPaginateIncidents(twelveIncidents, { page: 2, limit: 10 });
assert.strictEqual(page1.items.length, 10);
assert.strictEqual(page1.total, 12);
assert.strictEqual(page2.items.length, 2);
assert.strictEqual(page2.page, 2);

assert.deepEqual(formatIncidentPaginationRange(1, 10, 12), { start: 1, end: 10, totalPages: 2, safePage: 1 });
assert.deepEqual(formatIncidentPaginationRange(2, 10, 12), { start: 11, end: 12, totalPages: 2, safePage: 2 });
assert.deepEqual(formatIncidentPaginationRange(9, 10, 12), { start: 11, end: 12, totalPages: 2, safePage: 2 });
assert.deepEqual(formatIncidentPaginationRange(1, 10, 0), { start: 0, end: 0, totalPages: 1, safePage: 1 });
assert.deepEqual(buildIncidentPaginationItems(1, 2), [
  { kind: 'page', page: 1 },
  { kind: 'page', page: 2 },
]);
assert.strictEqual(buildIncidentPaginationItems(4, 8).some((entry) => entry.kind === 'ellipsis'), true);

// 8. Defensive status counting with unexpected status
const countsWithUnexpected = computeIncidentStatusCounts([
  ...MOCK_INCIDENTS,
  { ...MOCK_INCIDENTS[0], id: 'weird', status: 'UNKNOWN_STATUS' },
]);
assert.deepEqual(countsWithUnexpected, {
  ALL: 4,
  NEW: 1,
  IN_PROGRESS: 1,
  PENDING_INSPECTION: 1,
  CLOSED: 0,
});

// 9. Incident detail formatting, URL sanitization, and rejection validation
const detailUtilSource = await readFile(
  new URL('../src/features/incidents/utils/incidentDetail.ts', import.meta.url),
  'utf8'
);
const detailUtilCode = ts.transpileModule(detailUtilSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const detailUtilModule = await import(
  'data:text/javascript;base64,' + Buffer.from(detailUtilCode).toString('base64')
);
const {
  formatRepairDate,
  getRepairDescription,
  getRepairImageUrl,
  getRepairFilename,
  validateRepairRejection,
} = detailUtilModule;

assert.strictEqual(formatRepairDate(null), undefined);
assert.strictEqual(formatRepairDate('not-a-date'), undefined);
assert.strictEqual(formatRepairDate('2027-02-23T15:20:00+07:00'), '23/02/2027');
assert.strictEqual(formatRepairDate('2027-02-23T15:20:00+07:00', true), '23/02/2027 • 15:20');

assert.deepEqual(
  getRepairDescription({
    categoryLabel: undefined,
    description: 'Hạng mục: Điện\r\n\r\nĐèn phòng tắm bị hỏng.',
  }),
  { category: 'Điện', description: 'Đèn phòng tắm bị hỏng.' }
);
assert.deepEqual(
  getRepairDescription({ categoryLabel: 'Khác', description: null }),
  { category: 'Khác', description: '' }
);

const prevWindow = globalThis.window;
globalThis.window = { location: { origin: 'http://localhost:5173' } };
try {
  assert.strictEqual(
    getRepairImageUrl('/incident-detail/door-lock.jpg'),
    'http://localhost:5173/incident-detail/door-lock.jpg'
  );
  assert.strictEqual(getRepairImageUrl('https://cdn.example.com/a.jpg'), 'https://cdn.example.com/a.jpg');
  assert.strictEqual(getRepairImageUrl('http://evil.example.com/a.jpg'), undefined);
  assert.strictEqual(getRepairImageUrl('https://user:pass@cdn.example.com/a.jpg'), undefined);
  assert.strictEqual(getRepairImageUrl('javascript:alert(1)'), undefined);
  assert.strictEqual(getRepairImageUrl('data:image/png;base64,abc'), undefined);
  assert.strictEqual(
    getRepairFilename({ id: '1', fileUrl: '/incident-detail/door-lock.jpg', stage: 'INITIAL' }, 0),
    'door-lock.jpg'
  );
  assert.strictEqual(
    getRepairFilename({ id: '2', fileUrl: 'javascript:alert(1)', stage: 'INITIAL' }, 1),
    'Ảnh 2'
  );
} finally {
  if (prevWindow === undefined) delete globalThis.window;
  else globalThis.window = prevWindow;
}

assert.ok(validateRepairRejection('   quá ngắn  '));
assert.ok(validateRepairRejection('a'.repeat(1001)));
assert.strictEqual(validateRepairRejection('  Khóa cửa vẫn bị kẹt khi xoay  '), undefined);

// 10. Incident report form validation tests
const reportConstantsSource = await readFile(
  new URL('../src/features/incidents/incidentReportConstants.ts', import.meta.url),
  'utf8'
);
const reportValidationSource = await readFile(
  new URL('../src/features/incidents/utils/incidentReportValidation.ts', import.meta.url),
  'utf8'
);
const reportConstantsCode = ts.transpileModule(reportConstantsSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const reportConstantsUrl =
  'data:text/javascript;base64,' + Buffer.from(reportConstantsCode).toString('base64');
const reportValidationCode = ts
  .transpileModule(reportValidationSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  })
  .outputText.replace('../incidentReportConstants', reportConstantsUrl);
const {
  formatIncidentReportDescription,
  getIncidentReportDescriptionLength,
  getMaxIncidentReportDescriptionInputLength,
  validateIncidentReport,
  validateIncidentReportImages,
} = await import(
  'data:text/javascript;base64,' + Buffer.from(reportValidationCode).toString('base64')
);

assert.strictEqual(
  formatIncidentReportDescription('Điện', '  Đèn tắt\nĐã kiểm tra CB  '),
  'Hạng mục: Điện\r\n\r\nĐèn tắt\r\nĐã kiểm tra CB'
);
const maxDescInput = getMaxIncidentReportDescriptionInputLength('Cấp thoát nước');
assert.ok(maxDescInput < 2000 && maxDescInput > 1900);
assert.strictEqual(
  getIncidentReportDescriptionLength('Cấp thoát nước', 'a'.repeat(maxDescInput)),
  2000
);

const validImg = new File(['abc'], 'photo.jpg', { type: 'image/jpeg' });
const gifImg = new File(['abc'], 'anim.gif', { type: 'image/gif' });
const emptyImg = new File([], 'empty.png', { type: 'image/png' });
const hugeImg = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'huge.webp', { type: 'image/webp' });

assert.ok(validateIncidentReportImages([]));
assert.ok(validateIncidentReportImages([validImg, validImg, validImg, validImg, validImg, validImg]));
assert.ok(validateIncidentReportImages([gifImg]));
assert.ok(validateIncidentReportImages([emptyImg]));
assert.ok(validateIncidentReportImages([hugeImg]));
assert.strictEqual(validateIncidentReportImages([validImg]), undefined);

const invalidDraftErrors = validateIncidentReport({
  category: 'Không hợp lệ',
  priority: 'MEDIUM',
  title: 'Ngắn',
  description: 'Quá ngắn',
  attachments: [],
});
assert.ok(invalidDraftErrors.category);
assert.ok(invalidDraftErrors.title);
assert.ok(invalidDraftErrors.description);
assert.ok(invalidDraftErrors.attachments);

const validDraftErrors = validateIncidentReport({
  category: 'Điện',
  priority: 'HIGH',
  title: 'Đèn phòng tắm bị nhấp nháy',
  description: 'Đèn bật lên bị chớp liên tục từ tối qua.',
  attachments: [validImg],
});
assert.deepEqual(validDraftErrors, {});

console.log('✅ Incidents validation unit tests passed.');

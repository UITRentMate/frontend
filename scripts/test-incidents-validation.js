import assert from 'node:assert/strict';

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

console.log('✅ Incidents validation unit tests passed.');

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  COMPLAINTS_PAGE_SIZE,
  MAX_COMPLAINTS_PAGE_SIZE,
  isValidComplaintStatusFilter,
  normalizeComplaintSearch,
  normalizeComplaintQueryParams,
  selectActiveHighlightComplaint,
  filterAndPaginateComplaints,
  formatComplaintPaginationRange,
  buildComplaintPaginationItems,
} from '../src/features/complaints/utils/validation.ts';
import { MOCK_COMPLAINTS } from '../src/features/complaints/services/mockData.ts';

assert.strictEqual(COMPLAINTS_PAGE_SIZE, 10);
assert.strictEqual(MAX_COMPLAINTS_PAGE_SIZE, 100);

// 1. Status filter guard
assert.strictEqual(isValidComplaintStatusFilter('ALL'), true);
assert.strictEqual(isValidComplaintStatusFilter('PENDING_RECEPTION'), true);
assert.strictEqual(isValidComplaintStatusFilter('VERIFYING'), true);
assert.strictEqual(isValidComplaintStatusFilter('RESOLVED'), true);
assert.strictEqual(isValidComplaintStatusFilter('CLOSED'), false);
assert.strictEqual(isValidComplaintStatusFilter(null), false);

// 2. Search normalization & query param clamping
assert.strictEqual(normalizeComplaintSearch('  CMP-2027-001   rò rỉ  '), 'CMP-2027-001 rò rỉ');
assert.strictEqual(normalizeComplaintSearch('CMP\u0000-2027\u0007-001'), 'CMP-2027-001');
assert.strictEqual(normalizeComplaintSearch('   '), '');
assert.strictEqual(normalizeComplaintSearch('a'.repeat(150)).length, 100);
assert.deepEqual(
  normalizeComplaintQueryParams({ page: 2.9, limit: 500, status: 'VERIFYING', search: '  đèn  ' }),
  { page: 2, limit: MAX_COMPLAINTS_PAGE_SIZE, status: 'VERIFYING', search: 'đèn' }
);
assert.deepEqual(
  normalizeComplaintQueryParams({ page: 0.5, limit: 0.5, status: 'ALL', search: '' }),
  { page: 1, limit: COMPLAINTS_PAGE_SIZE, status: 'ALL', search: '' }
);

// 3. Active highlight selection
const highlightFromMock = selectActiveHighlightComplaint(MOCK_COMPLAINTS);
assert.ok(highlightFromMock);
assert.strictEqual(highlightFromMock.complaintCode, 'CMP-2027-001');
assert.strictEqual(highlightFromMock.linkedIncidentCode, 'INC-2027-001');

// Prioritizes PENDING_RECEPTION over VERIFYING, ignores RESOLVED
const verifyingOnly = selectActiveHighlightComplaint([MOCK_COMPLAINTS[2], MOCK_COMPLAINTS[1]]);
assert.strictEqual(verifyingOnly?.complaintCode, 'CMP-2027-002');
assert.strictEqual(selectActiveHighlightComplaint([MOCK_COMPLAINTS[2]]), null);

// 4. Mock dataset integrity
assert.strictEqual(MOCK_COMPLAINTS.length, 3);
assert.strictEqual(MOCK_COMPLAINTS[0].complaintCode, 'CMP-2027-001');
assert.strictEqual(MOCK_COMPLAINTS[1].complaintCode, 'CMP-2027-002');
assert.strictEqual(MOCK_COMPLAINTS[2].complaintCode, 'CMP-2027-003');

// 5. Filtering & pagination
const defaultPage = filterAndPaginateComplaints(MOCK_COMPLAINTS, {});
assert.strictEqual(defaultPage.items.length, 3);
assert.strictEqual(defaultPage.total, 3);
assert.strictEqual(defaultPage.page, 1);
assert.strictEqual(defaultPage.limit, 10);
assert.strictEqual(defaultPage.activeHighlightComplaint?.complaintCode, 'CMP-2027-001');

const verifyingPage = filterAndPaginateComplaints(MOCK_COMPLAINTS, { status: 'VERIFYING' });
assert.strictEqual(verifyingPage.items.length, 1);
assert.strictEqual(verifyingPage.items[0].complaintCode, 'CMP-2027-002');
assert.strictEqual(verifyingPage.activeHighlightComplaint?.complaintCode, 'CMP-2027-001');

const searchByIncidentCode = filterAndPaginateComplaints(MOCK_COMPLAINTS, { search: 'INC-2026-089' });
assert.strictEqual(searchByIncidentCode.total, 1);
assert.strictEqual(searchByIncidentCode.items[0].complaintCode, 'CMP-2027-003');

const searchEmpty = filterAndPaginateComplaints(MOCK_COMPLAINTS, { search: 'không tồn tại' });
assert.strictEqual(searchEmpty.total, 0);
assert.strictEqual(searchEmpty.items.length, 0);

// 6. Pagination slicing (> 10 items)
const twelveComplaints = Array.from({ length: 12 }, (_, idx) => ({
  ...MOCK_COMPLAINTS[0],
  id: `cmp-${idx + 1}`,
  complaintCode: `CMP-2027-${String(idx + 1).padStart(3, '0')}`,
}));
const page1 = filterAndPaginateComplaints(twelveComplaints, { page: 1, limit: 10 });
const page2 = filterAndPaginateComplaints(twelveComplaints, { page: 2, limit: 10 });
assert.strictEqual(page1.items.length, 10);
assert.strictEqual(page1.total, 12);
assert.strictEqual(page2.items.length, 2);
assert.strictEqual(page2.page, 2);

assert.deepEqual(formatComplaintPaginationRange(1, 10, 12), {
  start: 1,
  end: 10,
  totalPages: 2,
  safePage: 1,
});
assert.deepEqual(formatComplaintPaginationRange(2, 10, 12), {
  start: 11,
  end: 12,
  totalPages: 2,
  safePage: 2,
});
assert.deepEqual(formatComplaintPaginationRange(9, 10, 12), {
  start: 11,
  end: 12,
  totalPages: 2,
  safePage: 2,
});
assert.deepEqual(formatComplaintPaginationRange(1, 10, 0), {
  start: 0,
  end: 0,
  totalPages: 1,
  safePage: 1,
});
assert.deepEqual(buildComplaintPaginationItems(1, 2), [
  { kind: 'page', page: 1 },
  { kind: 'page', page: 2 },
]);
assert.strictEqual(
  buildComplaintPaginationItems(4, 8).some((entry) => entry.kind === 'ellipsis'),
  true
);

// 7. Static wiring assertions for routes, endpoints, env, and UserMenuDropdown
const [pathsSource, endpointsSource, envSource, appRoutesSource, userMenuSource, navbarSource] =
  await Promise.all([
    readFile(new URL('../src/routes/paths.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/api/endpoints.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/vite-env.d.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/routes/AppRoutes.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/layouts/UserMenuDropdown.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/layouts/Navbar.tsx', import.meta.url), 'utf8'),
  ]);

assert.match(pathsSource, /COMPLAINTS:\s*'\/complaints'/);
assert.match(endpointsSource, /COMPLAINTS:\s*\{\s*LIST:\s*'\/complaints'/);
assert.match(envSource, /VITE_COMPLAINTS_MOCK\?:\s*string/);
assert.match(appRoutesSource, /path:\s*'complaints'/);
assert.match(appRoutesSource, /ComplaintsPage/);
assert.match(userMenuSource, /ROUTES\.CONTRACTS/);
assert.match(userMenuSource, /ROUTES\.INVOICES/);
assert.match(userMenuSource, /ROUTES\.INCIDENTS/);
assert.match(userMenuSource, /ROUTES\.COMPLAINTS/);
assert.match(userMenuSource, /ROUTES\.PROFILE/);
assert.match(navbarSource, /UserMenuDropdown/);

console.log('✅ Complaints validation unit tests passed.');

import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { register } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const { ownerDashboardKeys } = await import(
  '../src/features/ownerDashboard/hooks/ownerDashboardKeys.ts'
);
const {
  formatVietnamTime,
  isValidHttpUrl,
  mapPriorityTasks,
  mapRoomStatusBadge,
  mergePendingReceipts,
  sanitizeTelHref,
  toVietnamIsoString,
} = await import('../src/features/ownerDashboard/utils/dashboardMappers.ts');

test('ENDPOINTS exposes BE-8 landlord dashboard route', () => {
  assert.equal(ENDPOINTS.LANDLORD_DASHBOARD.OVERVIEW, '/landlord/dashboard');
});

test('ownerDashboardKeys scopes overview by userId and propertyId while keeping all stable', () => {
  assert.deepEqual(ownerDashboardKeys.all, ['ownerDashboard']);
  assert.deepEqual(ownerDashboardKeys.user('u-1'), ['ownerDashboard', 'u-1']);
  assert.deepEqual(ownerDashboardKeys.overview('u-1'), [
    'ownerDashboard',
    'u-1',
    'overview',
    'all',
  ]);
  assert.deepEqual(ownerDashboardKeys.overview('u-1', null), [
    'ownerDashboard',
    'u-1',
    'overview',
    'all',
  ]);
  assert.deepEqual(ownerDashboardKeys.overview('u-1', 'prop-1'), [
    'ownerDashboard',
    'u-1',
    'overview',
    'prop-1',
  ]);
});

test('mapPriorityTasks filters zero counts and maps routes with urgent repair note', () => {
  const items = mapPriorityTasks({
    pendingViewingAppointmentsCount: 2,
    pendingRentalRequestsCount: 0,
    openRepairTicketsCount: 3,
    urgentRepairTicketsCount: 1,
    overdueInvoicesCount: 4,
  });

  assert.equal(items.length, 3);
  assert.equal(items[0].id, 'pending-appointments');
  assert.equal(items[0].to, '/landlord/appointments');
  assert.equal(items[1].id, 'open-repairs');
  assert.equal(items[1].to, '/landlord/incidents');
  assert.match(items[1].subtitle ?? '', /1.*khẩn cấp/i);
  assert.equal(items[2].id, 'overdue-invoices');
  assert.equal(items[2].to, '/landlord/debt-ledger');
});

test('mergePendingReceipts combines deposits and proofs sorted desc and sanitizes unsafe URLs', () => {
  const rows = mergePendingReceipts({
    depositCount: 6,
    paymentProofCount: 7,
    totalCount: 13,
    deposits: [
      {
        id: 'dep-1',
        contractId: 'c-1',
        roomCode: 'P101',
        tenantName: 'Nguyen A',
        amount: 3000000,
        proofUrl: 'https://res.cloudinary.com/demo/image/upload/dep.jpg',
        submittedAt: '2026-12-26T08:00:00.000Z',
      },
      {
        id: 'dep-2',
        contractId: 'c-2',
        roomCode: 'P102',
        tenantName: 'Tran B',
        amount: 2500000,
        proofUrl: 'javascript:alert(1)',
        submittedAt: '2026-12-26T10:00:00.000Z',
      },
    ],
    paymentProofs: [
      {
        id: 'pay-1',
        invoiceId: 'inv-1',
        roomCode: 'P201',
        tenantName: 'Le C',
        amountReported: 4200000,
        proofUrl: 'data:text/html,<script>alert(1)</script>',
        submittedAt: '2026-12-26T09:00:00.000Z',
      },
    ],
  });

  assert.deepEqual(
    rows.map((row) => [row.kind, row.id, row.amount, row.safeProofUrl]),
    [
      ['DEPOSIT', 'dep-2', 2500000, null],
      ['PAYMENT_PROOF', 'pay-1', 4200000, null],
      [
        'DEPOSIT',
        'dep-1',
        3000000,
        'https://res.cloudinary.com/demo/image/upload/dep.jpg',
      ],
    ],
  );
});

test('mapRoomStatusBadge handles all statuses and prioritizes adminLocked label', () => {
  assert.equal(mapRoomStatusBadge('VACANT', false).label, 'Trống');
  assert.equal(mapRoomStatusBadge('HELD', false).label, 'Giữ chỗ');
  assert.equal(mapRoomStatusBadge('RENTED', false).label, 'Đang thuê');
  assert.equal(mapRoomStatusBadge('MAINTENANCE', false).label, 'Bảo trì');
  const locked = mapRoomStatusBadge('RENTED', true);
  assert.equal(locked.label, 'Bị khóa (Admin)');
  assert.equal(locked.key, 'RENTED');
});

test('formatVietnamTime formats UTC timestamps in Asia/Ho_Chi_Minh', () => {
  const formatted = formatVietnamTime('2026-12-27T02:30:00.000Z');
  assert.equal(formatted.time, '09:30');
  assert.equal(formatted.period, 'AM');

  const afternoon = formatVietnamTime('2026-12-27T07:05:00.000Z');
  assert.equal(afternoon.time, '02:05');
  assert.equal(afternoon.period, 'PM');
});

test('toVietnamIsoString outputs +07:00 offset and rejects invalid dates', () => {
  assert.equal(toVietnamIsoString('2026-12-27T09:30'), '2026-12-27T09:30:00+07:00');
  assert.equal(toVietnamIsoString(''), null);
  assert.equal(toVietnamIsoString('not-a-date'), null);
  assert.equal(toVietnamIsoString('2026-02-31T09:30'), null);
  assert.equal(toVietnamIsoString('2026-12-27T25:00'), null);
});

test('isValidHttpUrl and sanitizeTelHref reject unsafe values', () => {
  assert.equal(isValidHttpUrl('https://example.com/a.png'), true);
  assert.equal(isValidHttpUrl('http://localhost:5000/a.png'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('data:image/png;base64,abc'), false);
  assert.equal(isValidHttpUrl(''), false);

  assert.equal(sanitizeTelHref('+84 909-123-456'), 'tel:+84909123456');
  assert.equal(sanitizeTelHref('0909 123 456'), 'tel:0909123456');
  assert.equal(sanitizeTelHref('abc'), null);
  assert.equal(sanitizeTelHref(''), null);
});

async function walkFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else {
      results.push(full);
    }
  }
  return results;
}

test('src/ contains zero mock files and zero VITE_*_MOCK flags', async () => {
  const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
  const files = await walkFiles(srcDir);
  const mockFiles = files
    .filter((file) => /mock/i.test(path.basename(file)) || /[\\/]mocks?[\\/]/.test(file))
    .map((file) => path.relative(srcDir, file));
  assert.deepEqual(mockFiles, []);

  const mockFlagHits = [];
  for (const file of files) {
    if (!/\.(ts|tsx|js|jsx|css)$/.test(file)) continue;
    const text = await readFile(file, 'utf8');
    if (/VITE_[A-Z0-9_]*MOCK/.test(text) || /register[A-Za-z0-9_]*MockAdapter/.test(text)) {
      mockFlagHits.push(path.relative(srcDir, file));
    }
  }
  assert.deepEqual(mockFlagHits, []);
});

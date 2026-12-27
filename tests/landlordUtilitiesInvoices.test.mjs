// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { landlordUtilitiesKeys } = await import(
  '../src/features/landlord-utilities-invoices/hooks/landlordUtilitiesKeys.ts'
);
const { createMockLandlordUtilitiesOverview } = await import(
  '../src/features/landlord-utilities-invoices/services/mockData.ts'
);
const {
  calculateMeterRowMetrics,
  computeMeterBatchMetrics,
  filterInvoices,
  filterMeterRows,
  getInvoiceTabCounts,
  paginateList,
  shouldRetryUtilitiesQuery,
  validateMeterBatchReady,
  validatePartialPaymentInput,
  validateSurchargeInput,
} = await import('../src/features/landlord-utilities-invoices/utils/helpers.ts');
const { mockLandlordUtilitiesService: service } = await import(
  '../src/features/landlord-utilities-invoices/services/mockLandlordUtilitiesService.ts'
);

async function withMockedApiClient(run) {
  const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null },
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => null },
  });

  const { registerLandlordUtilitiesMockAdapter } = await import(
    '../src/features/landlord-utilities-invoices/api/landlordUtilitiesMockHandler.ts'
  );
  const cleanup = registerLandlordUtilitiesMockAdapter();

  try {
    const { landlordUtilitiesApi } = await import(
      '../src/features/landlord-utilities-invoices/api/landlordUtilitiesApi.ts'
    );
    await run(landlordUtilitiesApi);
  } finally {
    cleanup();
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      delete globalThis.localStorage;
    }
    if (originalSessionStorage) {
      Object.defineProperty(globalThis, 'sessionStorage', originalSessionStorage);
    } else {
      delete globalThis.sessionStorage;
    }
  }
}

test('Query keys are user-scoped and retry policy skips 4xx errors', () => {
  assert.deepEqual(landlordUtilitiesKeys.overview('owner-1'), [
    'landlord-utilities-invoices',
    'owner-1',
    'overview',
  ]);
  assert.notDeepEqual(
    landlordUtilitiesKeys.overview('owner-1'),
    landlordUtilitiesKeys.overview('owner-2'),
  );

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(shouldRetryUtilitiesQuery(0, { statusCode }), false);
  }
  assert.equal(shouldRetryUtilitiesQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryUtilitiesQuery(1, { statusCode: 500 }), false);
});

test('Meter reading guard rules detect invalid new < old, >200% spike warnings, and pending entries', () => {
  const overview = createMockLandlordUtilitiesOverview();
  const batch = computeMeterBatchMetrics(overview.meterReadings);
  assert.equal(batch.totalRooms, 19);
  assert.equal(batch.validOrSpikeCount, 17);
  assert.equal(batch.invalidGuardCount, 1);
  assert.equal(batch.pendingEntryCount, 1);
  assert.equal(batch.spikeWarningCount, 1);

  const p304 = overview.meterReadings.find((item) => item.roomCode === 'P.304');
  assert.equal(calculateMeterRowMetrics(p304).guardStatus, 'invalid_guard');

  const p104 = overview.meterReadings.find((item) => item.roomCode === 'P.104');
  assert.equal(calculateMeterRowMetrics(p104).guardStatus, 'spike_warning');
  assert.equal(calculateMeterRowMetrics(p104).electricUsedKwh, 330);

  const p201 = overview.meterReadings.find((item) => item.roomCode === 'P.201');
  assert.equal(calculateMeterRowMetrics(p201).guardStatus, 'pending_entry');

  assert.ok(validateMeterBatchReady(overview.meterReadings));

  const fixedAll = overview.meterReadings.map((row) => {
    if (row.roomCode === 'P.304') {
      return { ...row, electricNew: 1360 };
    }
    if (row.roomCode === 'P.201') {
      return { ...row, electricNew: 1540 };
    }
    return row;
  });
  assert.equal(validateMeterBatchReady(fixedAll), null);
});

test('Invoice filters, tab counts, KPI totals, and validators behave accurately', () => {
  const overview = createMockLandlordUtilitiesOverview();
  assert.equal(overview.invoices.length, 19);
  assert.equal(overview.summary.totalInvoiceAmountVnd, 84650000);
  assert.equal(overview.summary.pendingApprovalCount, 5);
  assert.equal(overview.summary.overdueCount, 2);

  const counts = getInvoiceTabCounts(overview.invoices, '10/2026');
  assert.equal(counts.all, 19);
  assert.equal(counts.pending_approval, 5);
  assert.equal(counts.unpaid, 7);
  assert.equal(counts.paid, 5);
  assert.equal(counts.overdue, 2);

  const pendingList = filterInvoices(overview.invoices, {
    activeTab: 'pending_approval',
    periodFilter: '10/2026',
    floorFilter: 'all',
    searchQuery: '',
  });
  assert.equal(pendingList.length, 5);

  const incompleteMeters = filterMeterRows(overview.meterReadings, 'all', '', true);
  assert.equal(incompleteMeters.length, 2);

  const page1 = paginateList(overview.invoices, 1, 5);
  assert.equal(page1.items.length, 5);
  assert.equal(page1.totalPages, 4);

  assert.ok(
    validateSurchargeInput({
      roomCode: 'P.102',
      title: 'Phụ thu',
      amountVnd: 0,
      isDiscount: false,
    }),
  );
  assert.ok(
    validatePartialPaymentInput(
      { invoiceId: 'inv-1', amountVnd: 5000000, note: 'Đóng 1 phần' },
      4247000,
    ),
  );
});

test('Mock service supports full workflow: meter finalize -> surcharge -> batch issue -> approve/partial/reject', async () => {
  service.reset();
  const initial = await service.getOverview();

  // Finalizing with invalid P.304 rejects 422
  await assert.rejects(() => service.finalizeMeters(initial.meterReadings), { statusCode: 422 });

  // Fix P.304 and P.201 and finalize meters
  const validMeters = initial.meterReadings.map((row) => {
    if (row.roomCode === 'P.304') {
      return { ...row, electricNew: 1360 };
    }
    if (row.roomCode === 'P.201') {
      return { ...row, electricNew: 1540 };
    }
    return row;
  });
  const afterFinalize = await service.finalizeMeters(validMeters);
  assert.equal(afterFinalize.metersFinalized, true);
  assert.equal(afterFinalize.summary.metersFinalizedCount, 19);

  // Add surcharge in batch queue increases total
  const beforeTotal = afterFinalize.summary.batchRentAndServiceTotalVnd +
    afterFinalize.summary.batchUtilitiesTotalVnd +
    afterFinalize.summary.batchSurchargeAndDebtTotalVnd;

  const afterSurcharge = await service.addSurcharge({
    roomCode: 'P.102',
    title: 'Phí làm lại thẻ từ cổng',
    amountVnd: 100000,
    isDiscount: false,
  });
  const p102Queue = afterSurcharge.batchQueue.find((q) => q.roomCode === 'P.102');
  assert.equal(p102Queue.priorDebtAndSurchargeVnd, 100000);
  const afterTotal = afterSurcharge.summary.batchRentAndServiceTotalVnd +
    afterSurcharge.summary.batchUtilitiesTotalVnd +
    afterSurcharge.summary.batchSurchargeAndDebtTotalVnd;
  assert.equal(afterTotal - beforeTotal, 100000);

  // Batch issue synchronizes updated meter consumption, lineItems & summaryDetailsLines onto invoice
  const afterIssue = await service.issueBatchInvoices({
    roomCodes: ['P.304', 'P.201'],
    asDraft: false,
  });
  const issuedP304 = afterIssue.invoices.find((inv) => inv.roomCode === 'P.304');
  assert.equal(issuedP304.electricUsedKwh, 110);
  assert.equal(issuedP304.electricCostVnd, 385000);
  assert.ok(issuedP304.lineItems.some((item) => item.kind === 'electric' && item.amountVnd === 385000));
  assert.ok(issuedP304.lineItems.some((item) => item.kind === 'water' && item.amountVnd === 50000));
  assert.ok(issuedP304.summaryDetailsLines.some((line) => line.includes('Điện: 385k')));

  // Approve pending P.102 transfer updates status to paid and drops pendingApprovalCount
  const p102Inv = afterSurcharge.invoices.find((inv) => inv.roomCode === 'P.102');
  const afterApprove = await service.approvePayment(p102Inv.id);
  assert.equal(afterApprove.invoices.find((i) => i.id === p102Inv.id).status, 'paid');
  assert.equal(afterApprove.summary.pendingApprovalCount, 4);

  // Reject another pending bill moves it to unpaid
  const nextPending = afterApprove.invoices.find((inv) => inv.status === 'pending_approval');
  const afterReject = await service.rejectTransfer({
    invoiceId: nextPending.id,
    reason: 'Chưa thấy tiền vào tài khoản MB Bank',
  });
  assert.equal(afterReject.invoices.find((i) => i.id === nextPending.id).status, 'unpaid');

  // Batch approve all remaining pending invoices clears pendingApprovalCount to 0
  const remainingPendingIds = afterReject.invoices
    .filter((i) => i.status === 'pending_approval')
    .map((i) => i.id);
  const afterBatchApprove = await service.batchApprovePayments(remainingPendingIds);
  assert.equal(afterBatchApprove.summary.pendingApprovalCount, 0);
});

test('Mock HTTP handler enforces AbortSignal, payload validation, and error codes', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const res = await api.getOverview();
    assert.equal(res.success, true);
    assert.equal(res.data.invoices.length, 19);

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getOverview(aborted.signal));

    await assert.rejects(
      () => api.approvePayment('missing-invoice-id'),
      (err) => err && err.statusCode === 404,
    );
  });
});

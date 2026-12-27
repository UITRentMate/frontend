// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { landlordDebtKeys } = await import(
  '../src/features/landlord-debt-ledger/hooks/landlordDebtKeys.ts'
);
const { createMockLandlordDebtOverview } = await import(
  '../src/features/landlord-debt-ledger/services/mockData.ts'
);
const {
  buildDebtLedgerCsv,
  calculateLiquidationSettlement,
  filterAndSortDebtRecords,
  getDebtTabCounts,
  recomputeDebtSummary,
  shouldRetryDebtQuery,
  validateLiquidationExecution,
  validateRecordDebtPayment,
  validateWaivePenalty,
} = await import('../src/features/landlord-debt-ledger/utils/helpers.ts');
const { mockLandlordDebtService: service } = await import(
  '../src/features/landlord-debt-ledger/services/mockLandlordDebtService.ts'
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

  const { registerLandlordDebtMockAdapter } = await import(
    '../src/features/landlord-debt-ledger/api/landlordDebtMockHandler.ts'
  );
  const cleanup = registerLandlordDebtMockAdapter();

  try {
    const { landlordDebtApi } = await import(
      '../src/features/landlord-debt-ledger/api/landlordDebtApi.ts'
    );
    await run(landlordDebtApi);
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

test('Debt query keys are user-scoped and retry policy skips 4xx errors', () => {
  assert.deepEqual(landlordDebtKeys.overview('owner-1'), [
    'landlord-debt-ledger',
    'owner-1',
    'overview',
  ]);
  assert.notDeepEqual(
    landlordDebtKeys.overview('owner-1'),
    landlordDebtKeys.overview('owner-2'),
  );

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(shouldRetryDebtQuery(0, { statusCode }), false);
  }
  assert.equal(shouldRetryDebtQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryDebtQuery(1, { statusCode: 500 }), false);
});

test('Debt ledger KPI summary, filters, sorting, and CSV neutralization compute accurately', () => {
  const overview = createMockLandlordDebtOverview();
  assert.equal(overview.records.length, 4);

  const summary = recomputeDebtSummary(overview.records);
  // 4,850,000 + 4,445,000 + 3,100,000 + 1,500,000 = 13,895,000
  assert.equal(summary.totalPrincipalRemainingVnd, 13895000);
  // 140,000 + 60,000 + 40,000 + 40,000 = 280,000
  assert.equal(summary.totalLatePenaltyVnd, 280000);
  assert.equal(summary.totalOutstandingVnd, 14175000);
  assert.equal(summary.badDebtCount, 1);
  assert.equal(summary.overdueLightCount, 2);
  assert.equal(summary.partialCount, 1);

  const counts = getDebtTabCounts(overview.records);
  assert.deepEqual(counts, {
    all: 4,
    overdue_light: 2,
    bad_debt: 1,
    partial: 1,
  });

  const sortedByRoom = filterAndSortDebtRecords(overview.records, 'all', '', 'room_asc');
  assert.deepEqual(
    sortedByRoom.map((item) => item.roomCode),
    ['P.108', 'P.204', 'P.205', 'P.304'],
  );

  const searched = filterAndSortDebtRecords(overview.records, 'all', 'Hoài Phương', 'debt_desc');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].roomCode, 'P.304');

  const csv = buildDebtLedgerCsv([
    { ...overview.records[0], tenantName: '=cmd|calc' },
  ]);
  assert.ok(csv.includes('"\'=cmd|calc"'));
});

test('Liquidation balance math & validation enforce deposit deduction and two confirmations', () => {
  const overview = createMockLandlordDebtOverview();
  const p108 = overview.records.find((r) => r.roomCode === 'P.108');
  assert.ok(p108?.liquidationCase);

  const settlement = calculateLiquidationSettlement(p108, p108.liquidationCase);
  assert.equal(settlement.depositHeldVnd, 3500000);
  assert.equal(settlement.totalDeductionsVnd, 5190000);
  assert.equal(settlement.netBalanceVnd, -1690000);
  assert.equal(settlement.remainingDepositVnd, 0);
  assert.equal(settlement.outstandingBadDebtVnd, 1690000);

  assert.ok(
    validateLiquidationExecution(
      { recordId: p108.id, confirmedNotice: true, confirmedLiability: false },
      p108.liquidationCase,
    ),
  );
  assert.equal(
    validateLiquidationExecution(
      { recordId: p108.id, confirmedNotice: true, confirmedLiability: true },
      p108.liquidationCase,
    ),
    null,
  );
});

test('Mock debt service executes waive penalty, batch remind, installment settlement, and bad debt liquidation', async () => {
  service.reset();
  const initial = await service.getOverview();
  const p304 = initial.records.find((r) => r.roomCode === 'P.304');
  const p205 = initial.records.find((r) => r.roomCode === 'P.205');
  const p108 = initial.records.find((r) => r.roomCode === 'P.108');

  assert.ok(validateWaivePenalty({ recordId: p304.id, waiveAmountVnd: 999999, reason: 'Miễn giảm' }, p304));
  const afterWaive = await service.waivePenalty({
    recordId: p304.id,
    waiveAmountVnd: 60000,
    reason: 'Khách cam kết thanh toán trong ngày',
  });
  const p304After = afterWaive.records.find((r) => r.id === p304.id);
  assert.equal(p304After.latePenaltyVnd, 0);
  assert.equal(p304After.totalDueVnd, 4445000);

  assert.ok(
    validateRecordDebtPayment(
      {
        recordId: p205.id,
        amountVnd: 2000000,
        method: 'bank_transfer',
        paidDate: '2026-10-28',
        note: 'Vượt mức',
      },
      p205,
    ),
  );

  const afterPartialPay = await service.recordPayment({
    recordId: p205.id,
    amountVnd: 1540000,
    method: 'bank_transfer',
    paidDate: '2026-10-28',
    note: 'Tất toán đợt 2 tiền phòng P.205',
  });
  const p205Settled = afterPartialPay.records.find((r) => r.id === p205.id);
  assert.equal(p205Settled.status, 'settled');
  assert.equal(p205Settled.totalDueVnd, 0);
  assert.equal(p205Settled.receipts.length, 2);
  assert.equal(afterPartialPay.summary.partialCount, 0);
  assert.equal(getDebtTabCounts(afterPartialPay.records).all, afterPartialPay.records.length);

  await service.sendReminder({ recordId: p304.id, channel: 'SMS' });
  const afterSecondRemind = await service.sendReminder({ recordId: p304.id, channel: 'Zalo' });
  const remindIds = afterSecondRemind.records.find((r) => r.id === p304.id).reminderLogs.map((l) => l.id);
  assert.equal(new Set(remindIds).size, remindIds.length);

  const afterBatchRemind = await service.sendBatchReminders([p304.id]);
  const p304Reminded = afterBatchRemind.records.find((r) => r.id === p304.id);
  assert.ok(p304Reminded.reminderLogs.length > p304.reminderLogs.length);

  const afterLiquidate = await service.liquidateBadDebt({
    recordId: p108.id,
    confirmedNotice: true,
    confirmedLiability: true,
  });
  const p108Done = afterLiquidate.records.find((r) => r.id === p108.id);
  assert.equal(p108Done.status, 'liquidated');
  assert.equal(p108Done.liquidationCase.isExecuted, true);
  assert.equal(afterLiquidate.summary.badDebtCount, 0);
});

test('Mock HTTP debt adapter enforces AbortSignal and error handling', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const res = await api.getOverview();
    assert.equal(res.success, true);
    assert.equal(res.data.records.length, 4);

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getOverview(aborted.signal));

    await assert.rejects(
      () => api.sendReminder({ recordId: 'missing-debt-id', channel: 'SMS' }),
      (err) => err && err.statusCode === 404,
    );
  });
});

// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { landlordContractsKeys } = await import(
  '../src/features/landlord-contracts/hooks/landlordContractsKeys.ts'
);
const { createMockLandlordContractsOverview } = await import(
  '../src/features/landlord-contracts/services/mockData.ts'
);
const {
  buildContractsCsvReport,
  calculateHandoverMetrics,
  calculateRenewalDates,
  calculateSettlementTotals,
  calculateUnilateralTotals,
  filterLandlordContracts,
  numberToVietnameseWords,
  paginateItems,
  shouldRetryLandlordContractsQuery,
  validateContractDraftInput,
  validateContractFormInput,
  validateHandoverInput,
  validateRenewalInput,
  validateSettlementInput,
  validateUnilateralInput,
} = await import('../src/features/landlord-contracts/utils/helpers.ts');
const { mockLandlordContractsService: service } = await import(
  '../src/features/landlord-contracts/services/mockLandlordContractsService.ts'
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

  const { registerLandlordContractsMockAdapter } = await import(
    '../src/features/landlord-contracts/api/landlordContractsMockHandler.ts'
  );
  const cleanup = registerLandlordContractsMockAdapter();

  try {
    const { landlordContractsApi } = await import(
      '../src/features/landlord-contracts/api/landlordContractsApi.ts'
    );
    await run(landlordContractsApi);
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
  assert.deepEqual(landlordContractsKeys.overview('owner-1'), [
    'landlord-contracts',
    'owner-1',
    'overview',
  ]);
  assert.notDeepEqual(
    landlordContractsKeys.overview('owner-1'),
    landlordContractsKeys.overview('owner-2'),
  );
  assert.deepEqual(landlordContractsKeys.detail('owner-1', 'c-101'), [
    'landlord-contracts',
    'owner-1',
    'detail',
    'c-101',
  ]);

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(
      shouldRetryLandlordContractsQuery(0, { statusCode }),
      false,
      `Expected status ${statusCode} not to retry`,
    );
  }
  assert.equal(shouldRetryLandlordContractsQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryLandlordContractsQuery(1, { statusCode: 500 }), false);
});

test('Vietnamese currency-to-words and financial calculators match business math', () => {
  assert.equal(numberToVietnameseWords(1250000), 'Một triệu hai trăm năm mươi nghìn đồng chẵn');
  assert.equal(numberToVietnameseWords(-3600000), 'Âm ba triệu sáu trăm nghìn đồng');
  assert.equal(numberToVietnameseWords(0), 'Không đồng chẵn');

  const unilateral = calculateUnilateralTotals(3200000, 6800000);
  assert.equal(unilateral.netBalanceVnd, -3600000);
  assert.equal(unilateral.netBalanceWords, 'Âm ba triệu sáu trăm nghìn đồng');

  const settlement = calculateSettlementTotals({
    originalDepositVnd: 3500000,
    proRatedRentAmountVnd: 1200000,
    finalElectricAmountVnd: 280000,
    finalWaterAmountVnd: 120000,
    fixedServiceAmountVnd: 80000,
    priorDebtAmountVnd: 0,
    damageItems: [
      { id: 'd1', label: 'Khắc phục xước kính cửa lùa', amountVnd: 350000 },
      { id: 'd2', label: 'Làm lại 01 thẻ từ ra vào bị mất', amountVnd: 70000 },
      { id: 'd3', label: 'Dọn dẹp rác cồng kềnh phòng', amountVnd: 150000 },
    ],
  });
  assert.equal(settlement.totalDeductionsVnd, 2250000);
  assert.equal(settlement.netSettlementVnd, 1250000);
  assert.equal(settlement.isRefundToTenant, true);
  assert.equal(settlement.netSettlementWords, 'Một triệu hai trăm năm mươi nghìn đồng chẵn');

  const handover = calculateHandoverMetrics({
    electricPrevReading: 1340,
    electricNewReading: 1420,
    waterPrevReading: 82,
    waterNewReading: 88,
    electricRateVnd: 3500,
    waterRateVnd: 20000,
    checklist: [
      {
        id: 'eq-1',
        order: 1,
        name: 'Máy lạnh Inverter 1HP',
        note: 'Hoạt động tốt',
        status: 'normal',
        repairCostVnd: 0,
      },
      {
        id: 'eq-2',
        order: 2,
        name: 'Cửa kính ban công',
        note: 'Xước mặt kính',
        status: 'damaged',
        damageSummary: 'Khắc phục xước kính cửa lùa',
        repairCostVnd: 350000,
      },
      {
        id: 'eq-3',
        order: 3,
        name: 'Thẻ từ ra vào',
        note: 'Mất 01 thẻ',
        status: 'lost',
        damageSummary: 'Làm lại 01 thẻ từ',
        repairCostVnd: 70000,
      },
    ],
  });
  assert.equal(handover.electricUsedKwh, 80);
  assert.equal(handover.electricCostVnd, 280000);
  assert.equal(handover.waterUsedM3, 6);
  assert.equal(handover.waterCostVnd, 120000);
  assert.equal(handover.repairTotalVnd, 420000);
  assert.equal(handover.damagedItems.length, 2);
});

test('Renewal date calculator, filters, pagination, and CSV export behave accurately', () => {
  const renewal12 = calculateRenewalDates('2026-11-05', '12m', '2027-11-05');
  assert.equal(renewal12.newStartDateIso, '2026-11-06');
  assert.equal(renewal12.newEndDateIso, '2027-11-05');

  const renewal6 = calculateRenewalDates('2026-11-05', '6m', '');
  assert.equal(renewal6.newStartDateIso, '2026-11-06');
  assert.equal(renewal6.newEndDateIso, '2027-05-05');

  const overview = createMockLandlordContractsOverview();
  assert.equal(overview.contracts.length, 25);
  assert.equal(overview.summary.totalActiveCount, 19);
  assert.equal(overview.summary.expiringSoonCount, 3);
  assert.equal(overview.summary.handoverAndSettlingCount, 2);
  assert.equal(overview.summary.overdueViolationCount, 1);
  assert.equal(overview.summary.totalDepositHeldVnd, 68400000);

  const filteredActive = filterLandlordContracts(overview.contracts, {
    activeTab: 'active',
    searchQuery: '',
    durationFilter: 'all',
    floorFilter: 'all',
  });
  assert.equal(filteredActive.length, 19);

  const searchP108 = filterLandlordContracts(overview.contracts, {
    activeTab: 'all',
    searchQuery: 'P108',
    durationFilter: 'all',
    floorFilter: 'all',
  });
  assert.equal(searchP108.length, 1);
  assert.equal(searchP108[0].status, 'overdue_violation');

  const page1 = paginateItems(overview.contracts, 1, 5);
  assert.equal(page1.items.length, 5);
  assert.equal(page1.totalPages, 5);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 5);

  const csv = buildContractsCsvReport(page1.items);
  assert.match(csv, /#HD-202512-P102/);
  assert.match(csv, /Trần Hữu Nam/);
});

test('Domain validators enforce business constraints across all 5 modals', () => {
  assert.ok(
    validateHandoverInput(
      {
        contractId: 'c1',
        electricNewReading: 1200,
        waterNewReading: 85,
        electricPhotoUrl: '/assets/5d031.png',
        waterPhotoUrl: '/assets/955a8.png',
        checklist: [],
        tenantConfirmed: true,
      },
      1340,
      82,
    ),
  );
  assert.equal(
    validateHandoverInput(
      {
        contractId: 'c1',
        electricNewReading: 1400,
        waterNewReading: 88,
        electricPhotoUrl: '/assets/5d031.png',
        waterPhotoUrl: '/assets/955a8.png',
        checklist: [],
        tenantConfirmed: true,
      },
      1340,
      82,
    ),
    null,
  );

  assert.ok(
    validateSettlementInput({
      contractId: 'c1',
      releaseStatus: 'vacant',
      bothPartiesAgreed: false,
      receiptTransactionCode: 'FT123',
    }),
  );
  assert.ok(
    validateUnilateralInput({
      contractId: 'c1',
      inspectionPdfName: 'report.pdf',
      roomConditionPhotos: ['/assets/5d031.png'],
      landlordDeclared: true,
    }),
  );
  assert.ok(
    validateRenewalInput({
      contractId: 'c1',
      termOption: '12m',
      newStartDateIso: '2026-11-06',
      newEndDateIso: '2026-11-01',
      newMonthlyRentVnd: 3600000,
      newDepositVnd: 3600000,
      extraAgreement: '',
    }),
  );
  assert.ok(
    validateContractFormInput({
      roomCode: '',
      tenantName: 'A',
      tenantPhone: '090',
      tenantEmail: 'a@b.com',
      tenantCccd: '123',
      durationMonths: 12,
      startDateIso: '2026-01-01',
      endDateIso: '2026-12-31',
      monthlyRentVnd: 3000000,
      depositVnd: 3000000,
      electricityRateVnd: 3500,
      waterRateVnd: 20000,
      paymentDueDayLabel: 'Ngày 01 - 05',
      initialElectricReading: 100,
      initialWaterReading: 10,
      includePropertyRules: true,
      extraAgreement: '',
    }),
  );

  assert.ok(
    validateContractDraftInput({
      roomCode: 'P.304',
      tenantName: 'A',
      tenantPhone: '090',
      tenantEmail: 'a@b.com',
      tenantCccd: '123',
      durationMonths: 12,
      startDateIso: '2026-01-01',
      endDateIso: '2026-12-31',
      monthlyRentVnd: -1,
      depositVnd: 0,
      electricityRateVnd: 3500,
      waterRateVnd: 20000,
      paymentDueDayLabel: 'Ngày 05 hàng tháng',
      initialElectricReading: 0,
      initialWaterReading: 0,
      includePropertyRules: true,
      extraAgreement: '',
    }),
  );
});

test('Mock service transitions sync handover damages to settlement and recompute KPI counts', async () => {
  service.reset();

  const initial = await service.getOverview();
  const p104 = initial.contracts.find((item) => item.roomCode === 'P.104');
  assert.ok(p104);
  assert.equal(p104.status, 'pending_handover');

  const afterHandover = await service.completeHandover({
    contractId: p104.id,
    electricNewReading: p104.handover.electricPrevReading + 50,
    waterNewReading: p104.handover.waterPrevReading + 4,
    electricPhotoUrl: p104.handover.electricPhotoUrl,
    waterPhotoUrl: p104.handover.waterPhotoUrl,
    checklist: p104.handover.checklist.map((eq, index) =>
      index === 0
        ? {
            ...eq,
            status: 'damaged',
            damageSummary: 'Vệ sinh dàn lạnh bám bẩn nặng',
            repairCostVnd: 250000,
          }
        : eq,
    ),
    tenantConfirmed: true,
  });

  const p104Updated = afterHandover.contracts.find((item) => item.id === p104.id);
  assert.equal(p104Updated.status, 'settling_deposit');
  assert.equal(p104Updated.settlement.damageItems.length, 3);
  assert.equal(
    p104Updated.settlement.damageItems.find((item) => item.label === 'Vệ sinh dàn lạnh bám bẩn nặng')?.amountVnd,
    250000,
  );

  const afterSettlement = await service.completeSettlement({
    contractId: p104.id,
    releaseStatus: 'vacant',
    bothPartiesAgreed: true,
    receiptTransactionCode: 'FT2630999888',
  });
  const p104Ended = afterSettlement.contracts.find((item) => item.id === p104.id);
  assert.equal(p104Ended.status, 'ended');
  assert.equal(afterSettlement.summary.handoverAndSettlingCount, 1);

  const p202 = afterSettlement.contracts.find((item) => item.roomCode === 'P.202');
  const afterRenewal = await service.submitRenewal({
    contractId: p202.id,
    termOption: '12m',
    newStartDateIso: '2026-11-06',
    newEndDateIso: '2027-11-05',
    newMonthlyRentVnd: 3800000,
    newDepositVnd: 3800000,
    extraAgreement: 'Miễn phí bảo dưỡng máy lạnh đầu kỳ mới.',
  });
  const p202Renewed = afterRenewal.contracts.find((item) => item.id === p202.id);
  assert.equal(p202Renewed.status, 'active');
  assert.equal(p202Renewed.monthlyRentVnd, 3800000);
  assert.equal(afterRenewal.summary.expiringSoonCount, 2);
  assert.equal(afterRenewal.summary.totalActiveCount, 20);

  const p108 = afterRenewal.contracts.find((item) => item.roomCode === 'P.108');
  const afterTerminate = await service.unilateralTerminate({
    contractId: p108.id,
    inspectionPdfName: 'Bien_ban_P108_cuong_che.pdf',
    roomConditionPhotos: ['/assets/5d031.png', '/assets/955a8.png'],
    landlordDeclared: true,
  });
  assert.equal(
    afterTerminate.contracts.find((item) => item.id === p108.id).status,
    'ended',
  );
  assert.equal(afterTerminate.summary.overdueViolationCount, 0);

  const afterCreate = await service.createContract({
    roomCode: 'P.401',
    tenantName: 'Phạm Quốc Bảo',
    tenantPhone: '0918444555',
    tenantEmail: 'bao.pham@student.uit.edu.vn',
    tenantCccd: '079204008811',
    durationMonths: 12,
    startDateIso: '2026-12-18',
    endDateIso: '2027-12-18',
    monthlyRentVnd: 3400000,
    depositVnd: 3400000,
    electricityRateVnd: 3500,
    waterRateVnd: 20000,
    paymentDueDayLabel: 'Ngày 01 - 05',
    initialElectricReading: 120,
    initialWaterReading: 14,
    includePropertyRules: true,
    extraAgreement: 'Giữ xe miễn phí 1 chiếc.',
  });
  assert.equal(afterCreate.contracts.length, 26);
  assert.equal(afterCreate.contracts[0].roomCode, 'P.401');

  await assert.rejects(
    () =>
      service.saveContractDraft(afterCreate.contracts[0].id, {
        ...afterCreate.contracts[0],
        tenantName: afterCreate.contracts[0].tenant.name,
        tenantPhone: afterCreate.contracts[0].tenant.phone,
        tenantEmail: afterCreate.contracts[0].tenant.email,
        tenantCccd: afterCreate.contracts[0].tenant.cccdMasked,
        monthlyRentVnd: -500000,
      }),
    { statusCode: 400 },
  );

  const afterDraftPhoto = await service.saveContractDraft(afterCreate.contracts[0].id, {
    ...afterCreate.contracts[0],
    tenantName: afterCreate.contracts[0].tenant.name,
    tenantPhone: afterCreate.contracts[0].tenant.phone,
    tenantEmail: afterCreate.contracts[0].tenant.email,
    tenantCccd: afterCreate.contracts[0].tenant.cccdMasked,
    electricMeterPhotoUrl: '/assets/a9e42.png',
    waterMeterPhotoUrl: '/assets/25cb2.png',
  });
  assert.equal(afterDraftPhoto.contracts[0].electricMeterPhotoUrl, '/assets/a9e42.png');
  assert.equal(afterDraftPhoto.contracts[0].waterMeterPhotoUrl, '/assets/25cb2.png');
});

test('Mock HTTP handler enforces payload validation, 404, and AbortSignal', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const overviewRes = await api.getOverview();
    const overview = overviewRes.data;
    assert.equal(overview.contracts.length, 25);

    const abortedController = new AbortController();
    abortedController.abort();
    await assert.rejects(() => api.getOverview(abortedController.signal));

    const p202 = overview.contracts.find((item) => item.roomCode === 'P.202');
    await assert.rejects(
      () =>
        api.submitRenewal({
          contractId: p202.id,
          termOption: '12m',
          newStartDateIso: '2026-11-06',
          newEndDateIso: '2026-11-01',
          newMonthlyRentVnd: 3600000,
          newDepositVnd: 3600000,
          extraAgreement: '',
        }),
      (err) => err?.response?.status === 400 || err?.statusCode === 400,
    );

    await assert.rejects(
      () =>
        api.completeSettlement({
          contractId: 'missing-contract-id',
          releaseStatus: 'vacant',
          bothPartiesAgreed: true,
          receiptTransactionCode: 'FT999',
        }),
      (err) => err?.response?.status === 404 || err?.statusCode === 404,
    );
  });
});

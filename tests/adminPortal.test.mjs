// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { adminPortalKeys } = await import('../src/features/admin-portal/hooks/adminPortalKeys.ts');
const { createMockAdminPortalOverview } = await import(
  '../src/features/admin-portal/services/mockData.ts'
);
const {
  clampZoomPercent,
  filterKycApplications,
  filterRegionOccupancy,
  getKycTabCounts,
  getNextRotationDeg,
  maskNationalId,
  shouldRetryAdminQuery,
  validateApproveKycChecklist,
  validateRejectKycInput,
} = await import('../src/features/admin-portal/utils/helpers.ts');
const { mockAdminPortalService: service } = await import(
  '../src/features/admin-portal/services/mockAdminPortalService.ts'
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

  const { registerAdminPortalMockAdapter } = await import(
    '../src/features/admin-portal/api/adminPortalMockHandler.ts'
  );
  const cleanup = registerAdminPortalMockAdapter();

  try {
    const { adminPortalApi } = await import('../src/features/admin-portal/api/adminPortalApi.ts');
    await run(adminPortalApi);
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

test('Admin portal query keys are user-scoped and retry skips 4xx errors', () => {
  assert.deepEqual(adminPortalKeys.overview('admin-1'), ['admin-portal', 'admin-1', 'overview']);
  assert.notDeepEqual(adminPortalKeys.overview('admin-1'), adminPortalKeys.overview('admin-2'));

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(shouldRetryAdminQuery(0, { statusCode }), false);
  }
  assert.equal(shouldRetryAdminQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryAdminQuery(1, { statusCode: 500 }), false);
});

test('Admin filters, tab counts, masking, zoom/rotate helpers, and validators behave accurately', () => {
  const overview = createMockAdminPortalOverview();
  const counts = getKycTabCounts(overview.kycApplications);

  assert.ok(counts.pending >= 5);
  assert.ok(counts.approved >= 1);
  assert.ok(counts.rejected >= 1);
  assert.equal(counts.all, overview.kycApplications.length);

  assert.equal(filterRegionOccupancy(overview.regionOccupancy, 'all').length, 4);
  assert.equal(filterRegionOccupancy(overview.regionOccupancy, 'q10').length, 1);

  assert.equal(
    filterKycApplications(overview.kycApplications, 'pending', 'thu-duc', 'Trần Thị Mai').length,
    1,
  );
  assert.equal(
    filterKycApplications(overview.kycApplications, 'all', 'all', 'KYC-8488').length,
    1,
  );

  assert.equal(maskNationalId('079198004512'), '079•••••4512');
  assert.equal(clampZoomPercent(50), 70);
  assert.equal(clampZoomPercent(220), 180);
  assert.equal(getNextRotationDeg(270), 0);

  assert.ok(
    validateApproveKycChecklist({
      idCardAuthentic: true,
      identityMatchesAccount: true,
      ownershipValid: false,
    }),
  );
  assert.equal(
    validateApproveKycChecklist({
      idCardAuthentic: true,
      identityMatchesAccount: true,
      ownershipValid: true,
    }),
    null,
  );

  assert.ok(
    validateRejectKycInput({
      kycId: 'kyc-8492',
      mode: 'reject',
      reason: 'Mờ quá',
      internalNote: '',
    }),
  );
  assert.equal(
    validateRejectKycInput({
      kycId: 'kyc-8492',
      mode: 'needs_supplement',
      reason: 'Ảnh mặt sau CCCD bị lóa sáng, vui lòng tải lại ảnh rõ nét.',
      internalNote: 'Đã gửi nhắc nhở',
    }),
    null,
  );
});

test('Mock admin service handles draft save, checklist-guarded approve, reject/supplement, and audit log updates', async () => {
  service.reset();
  const initial = await service.getOverview();
  const initialAuditCount = initial.auditLogs.length;

  // Save draft on pending record #KYC-8492
  const afterDraft = await service.saveDraft({
    kycId: 'kyc-8492',
    checklist: {
      idCardAuthentic: true,
      identityMatchesAccount: true,
      ownershipValid: false,
    },
    internalNote: 'Đang kiểm tra lại trang 2 sơ đồ thửa đất.',
  });
  const drafted = afterDraft.kycApplications.find((item) => item.id === 'kyc-8492');
  assert.equal(drafted.internalNote, 'Đang kiểm tra lại trang 2 sơ đồ thửa đất.');
  assert.equal(drafted.checklist.ownershipValid, false);

  // Approve fails if checklist incomplete
  await assert.rejects(
    () =>
      service.approveKyc({
        kycId: 'kyc-8492',
        checklist: {
          idCardAuthentic: true,
          identityMatchesAccount: true,
          ownershipValid: false,
        },
        internalNote: '',
      }),
    (err) => err && err.status === 422,
  );

  // Approve succeeds when all 3 mandatory checks are true
  const afterApprove = await service.approveKyc({
    kycId: 'kyc-8492',
    checklist: {
      idCardAuthentic: true,
      identityMatchesAccount: true,
      ownershipValid: true,
    },
    internalNote: 'Đối soát hoàn tất 100%, đủ điều kiện nâng cấp chủ trọ.',
  });
  const approved = afterApprove.kycApplications.find((item) => item.id === 'kyc-8492');
  assert.equal(approved.status, 'approved');
  assert.ok(afterApprove.auditLogs.length > initialAuditCount);
  assert.equal(afterApprove.auditLogs[0].status, 'success');

  // Request supplement on missing ownership record #KYC-8479
  const afterSupplement = await service.rejectKyc({
    kycId: 'kyc-8479',
    mode: 'needs_supplement',
    reason: 'Vui lòng bổ sung Sổ hồng hoặc Hợp đồng ủy quyền hợp lệ.',
    internalNote: 'Thiếu giấy tờ sở hữu nhà trọ.',
  });
  const supplemented = afterSupplement.kycApplications.find((item) => item.id === 'kyc-8479');
  assert.equal(supplemented.status, 'needs_supplement');
  assert.equal(afterSupplement.auditLogs[0].status, 'warning');
});

test('Mock HTTP admin adapter returns clean ApiResponse envelope and enforces AbortSignal / 404 / 409', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const res = await api.getOverview();
    assert.equal(res.success, true);
    assert.equal('statusCode' in res, false);
    assert.ok(res.data.kycApplications.length >= 6);

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getOverview(aborted.signal));

    await assert.rejects(
      () =>
        api.rejectKyc({
          kycId: 'missing-kyc-id',
          mode: 'reject',
          reason: 'Hồ sơ không tồn tại trong hệ thống.',
          internalNote: '',
        }),
      (err) => err && err.statusCode === 404,
    );

    // Double approve on already-approved record should return 409
    const alreadyApproved = res.data.kycApplications.find((item) => item.status === 'approved');
    await assert.rejects(
      () =>
        api.approveKyc({
          kycId: alreadyApproved.id,
          checklist: {
            idCardAuthentic: true,
            identityMatchesAccount: true,
            ownershipValid: true,
          },
          internalNote: '',
        }),
      (err) => err && err.statusCode === 409,
    );
  });
});

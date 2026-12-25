// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { adminPortalKeys } = await import('../src/features/admin-portal/hooks/adminPortalKeys.ts');
const { createMockAdminListings } = await import(
  '../src/features/admin-portal/services/mockListingsData.ts'
);
const { mockAdminListingsService: service } = await import(
  '../src/features/admin-portal/services/mockAdminListingsService.ts'
);
const {
  buildAdminListingsCsv,
  filterAdminListings,
  getListingFilterOptions,
  getListingSummaryStats,
  maskPhoneNumber,
  paginateAdminListings,
  validateListingModerationInput,
  validateListingReportReviewInput,
} = await import('../src/features/admin-portal/utils/listingHelpers.ts');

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

test('Admin listing query keys are admin-scoped and isolated from users/overview', () => {
  assert.deepEqual(adminPortalKeys.listings('admin-1'), ['admin-portal', 'admin-1', 'listings']);
  assert.deepEqual(adminPortalKeys.listingDetail('admin-1', 'rm-1025'), [
    'admin-portal',
    'admin-1',
    'listings',
    'rm-1025',
  ]);
  assert.notDeepEqual(adminPortalKeys.listings('admin-1'), adminPortalKeys.listings('admin-2'));
});

test('Listing stats, filtering, pagination, masking, validation, and CSV export behave accurately', () => {
  const listings = createMockAdminListings();
  const stats = getListingSummaryStats(listings);

  assert.equal(stats.totalListings, listings.length);
  assert.equal(
    stats.activeListings + stats.hiddenByLandlord + stats.hiddenByAdmin,
    stats.totalListings,
  );
  assert.ok(stats.reportedListings >= 1);
  assert.ok(stats.pendingReportsTotal >= 2);

  const options = getListingFilterOptions(listings);
  assert.ok(options.areas.length >= 4);
  assert.ok(options.landlords.length >= 4);

  const defaultFilters = {
    status: 'all',
    area: 'all',
    landlordName: 'all',
    reportFilter: 'all',
    search: '',
  };

  assert.equal(
    filterAdminListings(listings, { ...defaultFilters, search: 'RM-1025' }).length,
    1,
  );
  assert.equal(
    filterAdminListings(listings, { ...defaultFilters, status: 'hidden_by_admin' }).length,
    stats.hiddenByAdmin,
  );
  assert.equal(
    filterAdminListings(listings, { ...defaultFilters, status: 'reported' }).length,
    stats.reportedListings,
  );
  assert.equal(
    filterAdminListings(listings, { ...defaultFilters, reportFilter: 'no_reports' }).length,
    listings.filter((item) => item.totalReportsCount === 0).length,
  );

  const page1 = paginateAdminListings(listings, 1, 5);
  assert.equal(page1.items.length, 5);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 5);
  assert.ok(page1.totalPages >= 2);

  const clamped = paginateAdminListings(listings, 99, 5);
  assert.equal(clamped.safePage, page1.totalPages);

  assert.equal(maskPhoneNumber('0908 123 312'), '0908 ••• 312');

  assert.ok(
    validateListingModerationInput({
      listingId: 'rm-1025',
      mode: 'force_hide',
      reason: 'abc',
      notifyLandlord: true,
    }),
  );
  assert.equal(
    validateListingModerationInput({
      listingId: 'rm-1025',
      mode: 'restore',
      reason: '',
      notifyLandlord: true,
    }),
    null,
  );
  assert.equal(
    validateListingModerationInput({
      listingId: 'rm-1025',
      mode: 'force_hide',
      reason: 'Hình ảnh đăng tải sai lệch hoàn toàn so với thực tế kiểm tra.',
      notifyLandlord: true,
    }),
    null,
  );
  assert.ok(
    validateListingReportReviewInput({
      listingId: 'rm-1025',
      reportId: 'lr-1',
      reviewNote: 'ok',
    }),
  );

  const csv = buildAdminListingsCsv([
    { ...listings[0], title: ' =HYPERLINK("http://evil")' },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\' =HYPERLINK(""http://evil"")"'));
});

test('Mock admin listings service enforces force hide, restore, report review, 404, 409, and 422', async () => {
  service.reset();

  const listing = await service.getListingById('rm-1025');
  assert.equal(listing.status, 'active');
  assert.equal(listing.pendingReportsCount, 2);
  const initialHistoryCount = listing.history.length;

  // Mark one report reviewed
  const afterReview = await service.reviewReport({
    listingId: 'rm-1025',
    reportId: listing.reports[0].id,
    reviewNote: 'Đã liên hệ người thuê và đối chiếu ảnh thực tế.',
  });
  assert.equal(afterReview.pendingReportsCount, 1);
  assert.equal(afterReview.reports[0].status, 'reviewed');
  assert.equal(afterReview.history.length, initialHistoryCount + 1);

  // Reviewing an already reviewed report returns 409
  await assert.rejects(
    () =>
      service.reviewReport({
        listingId: 'rm-1025',
        reportId: listing.reports[0].id,
        reviewNote: 'Thử đánh dấu lại báo cáo đã rà soát.',
      }),
    (err) => err && err.status === 409,
  );

  // Invalid short reason returns 422
  await assert.rejects(
    () =>
      service.moderateListing({
        listingId: 'rm-1025',
        mode: 'force_hide',
        reason: 'Ngắn',
        notifyLandlord: true,
      }),
    (err) => err && err.status === 422,
  );

  // Force hide transitions listing to hidden_by_admin
  const afterHide = await service.moderateListing({
    listingId: 'rm-1025',
    mode: 'force_hide',
    reason: 'Tin đăng có dấu hiệu sai lệch ảnh thực tế và yêu cầu cọc ngoài hệ thống.',
    notifyLandlord: true,
  });
  assert.equal(afterHide.status, 'hidden_by_admin');
  assert.ok(afterHide.hiddenReason);

  // Double force hide returns 409
  await assert.rejects(
    () =>
      service.moderateListing({
        listingId: 'rm-1025',
        mode: 'force_hide',
        reason: 'Cố gắng ẩn lại tin đăng vốn đã bị ẩn bởi quản trị viên.',
        notifyLandlord: false,
      }),
    (err) => err && err.status === 409,
  );

  // Restore transitions back to active
  const afterRestore = await service.moderateListing({
    listingId: 'rm-1025',
    mode: 'restore',
    reason: 'Chủ trọ đã cập nhật lại ảnh thực tế và cam kết không thu cọc ngoài luồng.',
    notifyLandlord: true,
  });
  assert.equal(afterRestore.status, 'active');
  assert.equal(afterRestore.hiddenReason, undefined);

  // Missing listing returns 404
  await assert.rejects(
    () => service.getListingById('missing-listing'),
    (err) => err && err.status === 404,
  );
});

test('Mock HTTP admin listings adapter returns clean ApiResponse envelope and enforces AbortSignal', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const listRes = await api.getListings();
    assert.equal(listRes.success, true);
    assert.ok(Array.isArray(listRes.data));
    assert.ok(listRes.data.length >= 6);

    const detailRes = await api.getListingDetail('rm-1025');
    assert.equal(detailRes.success, true);
    assert.equal(detailRes.data.code, 'RM-1025');

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getListings(aborted.signal));

    const hideRes = await api.moderateListing({
      listingId: 'rm-1025',
      mode: 'force_hide',
      reason: 'Tạm ẩn tin để kiểm tra phản ánh từ sinh viên thuê phòng.',
      notifyLandlord: true,
    });
    assert.equal(hideRes.success, true);
    assert.equal(hideRes.data.status, 'hidden_by_admin');

    await assert.rejects(
      () => api.getListingDetail('nonexistent-listing'),
      (err) => err && err.statusCode === 404,
    );
  });
});

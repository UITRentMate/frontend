// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { adminPortalKeys } = await import('../src/features/admin-portal/hooks/adminPortalKeys.ts');
const { createMockAdminComplaints } = await import(
  '../src/features/admin-portal/services/mockComplaintsData.ts'
);
const { createMockAuditActors, createMockAuditLogs } = await import(
  '../src/features/admin-portal/services/mockAuditLogsData.ts'
);
const { mockAdminComplaintsService: complaintsService } = await import(
  '../src/features/admin-portal/services/mockAdminComplaintsService.ts'
);
const { mockAdminAuditLogsService: auditService } = await import(
  '../src/features/admin-portal/services/mockAdminAuditLogsService.ts'
);
const {
  buildActorProfileCsv,
  buildAdminAuditLogsCsv,
  buildAdminComplaintsCsv,
  filterAdminAuditLogs,
  filterAdminComplaints,
  getComplaintReasonOptions,
  getComplaintSummaryStats,
  paginateRecords,
  validateComplaintActionInput,
} = await import('../src/features/admin-portal/utils/complaintAuditHelpers.ts');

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

test('Complaint & audit query keys are admin-scoped and isolated', () => {
  assert.deepEqual(adminPortalKeys.complaints('admin-1'), [
    'admin-portal',
    'admin-1',
    'complaints',
  ]);
  assert.deepEqual(adminPortalKeys.complaintDetail('admin-1', 'kn-089'), [
    'admin-portal',
    'admin-1',
    'complaints',
    'kn-089',
  ]);
  assert.deepEqual(adminPortalKeys.auditLogs('admin-1'), [
    'admin-portal',
    'admin-1',
    'audit-logs',
  ]);
  assert.deepEqual(adminPortalKeys.auditActor('admin-1', 'actor-an'), [
    'admin-portal',
    'admin-1',
    'audit-logs',
    'actor',
    'actor-an',
  ]);
});

test('Complaint stats, filters, validation, and CSV export behave accurately', () => {
  const complaints = createMockAdminComplaints();
  const stats = getComplaintSummaryStats(complaints);

  assert.equal(stats.total, complaints.length);
  assert.equal(
    stats.pending + stats.inReview + stats.resolved + stats.rejected,
    stats.total,
  );
  assert.ok(getComplaintReasonOptions(complaints).length >= 3);

  const baseFilter = { search: '', status: 'all', targetType: 'all', reason: 'all' };
  assert.equal(
    filterAdminComplaints(complaints, { ...baseFilter, search: 'KN-2026-089' }).length,
    1,
  );
  assert.equal(
    filterAdminComplaints(complaints, { ...baseFilter, targetType: 'listing' }).length,
    complaints.filter((item) => item.targetType === 'listing').length,
  );

  // Validation: finalize requires >= 10 chars, reject cannot have sanctions
  assert.ok(
    validateComplaintActionInput({
      complaintId: 'kn-089',
      decision: 'resolve',
      sanctions: [],
      conclusionNote: 'Ngắn',
      isDraft: false,
    }),
  );
  assert.equal(
    validateComplaintActionInput({
      complaintId: 'kn-089',
      decision: 'resolve',
      sanctions: [],
      conclusionNote: 'Nháp',
      isDraft: true,
    }),
    null,
  );
  assert.ok(
    validateComplaintActionInput({
      complaintId: 'kn-089',
      decision: 'reject',
      sanctions: ['temp_lock_account'],
      conclusionNote: 'Không đủ bằng chứng xác thực khiếu nại từ người thuê.',
      isDraft: false,
    }),
  );

  const csv = buildAdminComplaintsCsv([
    { ...complaints[0], targetName: ' =SUM(1,2)' },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\' =SUM(1,2)"'));
});

test('Audit filters, pagination, and CSV exports behave accurately', () => {
  const logs = createMockAuditLogs();
  const actors = createMockAuditActors();
  const base = {
    search: '',
    category: 'all',
    actorQuery: '',
    targetQuery: '',
    fromDate: '',
    toDate: '',
  };

  assert.ok(
    filterAdminAuditLogs(logs, { ...base, targetQuery: 'HD-2026-045' }).length >= 2,
  );
  assert.ok(
    filterAdminAuditLogs(logs, {
      ...base,
      fromDate: '2026-09-12',
      toDate: '2026-09-14',
    }).length >= 2,
  );

  const page = paginateRecords(logs, 1, 5);
  assert.equal(page.items.length, 5);
  assert.equal(page.startIndex, 1);

  const logsCsv = buildAdminAuditLogsCsv([logs[0]]);
  assert.ok(logsCsv.startsWith('\uFEFF'));
  const actorCsv = buildActorProfileCsv(actors[0], [logs[0]]);
  assert.ok(actorCsv.startsWith('\uFEFF'));
  assert.ok(actorCsv.includes(actors[0].fullName));
});

test('Mock complaints service supports draft, finalize + audit log emission, 404, 409, and 422', async () => {
  complaintsService.reset();
  auditService.reset();
  const initialLogsCount = (await auditService.getLogs()).length;

  // Draft save succeeds on in_review complaint
  const afterDraft = await complaintsService.resolveComplaint({
    complaintId: 'kn-089',
    decision: 'resolve',
    sanctions: ['hide_listing'],
    conclusionNote: 'Đang chờ chủ trọ phản hồi biên bản bàn giao.',
    isDraft: true,
  });
  assert.equal(afterDraft.status, 'in_review');
  assert.equal(afterDraft.resolution?.isDraft, true);

  // Finalize with invalid short note fails with 422
  await assert.rejects(
    () =>
      complaintsService.resolveComplaint({
        complaintId: 'kn-089',
        decision: 'resolve',
        sanctions: ['hide_listing'],
        conclusionNote: 'Ngắn',
        isDraft: false,
      }),
    (err) => err && err.status === 422,
  );

  // Finalize complaint writes immutable audit entry
  const afterResolve = await complaintsService.resolveComplaint({
    complaintId: 'kn-089',
    decision: 'resolve',
    sanctions: ['hide_listing'],
    conclusionNote:
      'Qua đối chiếu Hợp đồng điện tử #HD-2026-045 và biên bản bàn giao, yêu cầu hoàn trả 2.500.000đ tiền cọc.',
    isDraft: false,
  });
  assert.equal(afterResolve.status, 'resolved');
  assert.equal(afterResolve.resolution?.isDraft, false);

  const logsAfterResolve = await auditService.getLogs();
  assert.equal(logsAfterResolve.length, initialLogsCount + 1);
  assert.equal(logsAfterResolve[0].targetCode, '#KN-2026-089');

  // Re-finalizing an already resolved complaint returns 409
  await assert.rejects(
    () =>
      complaintsService.resolveComplaint({
        complaintId: 'kn-089',
        decision: 'reject',
        sanctions: [],
        conclusionNote: 'Thử thay đổi kết luận đã chốt của hồ sơ.',
        isDraft: false,
      }),
    (err) => err && err.status === 409,
  );

  // Missing complaint & actor return 404
  await assert.rejects(
    () => complaintsService.getComplaintById('missing-kn'),
    (err) => err && err.status === 404,
  );
  await assert.rejects(
    () => auditService.getActorDetail('missing-actor'),
    (err) => err && err.status === 404,
  );
});

test('Mock HTTP adapter serves complaints, audit logs, and actor details with AbortSignal', async () => {
  complaintsService.reset();
  auditService.reset();

  await withMockedApiClient(async (api) => {
    const complaintsRes = await api.getComplaints();
    assert.equal(complaintsRes.success, true);
    assert.ok(complaintsRes.data.length >= 5);

    const detailRes = await api.getComplaintDetail('kn-089');
    assert.equal(detailRes.success, true);
    assert.equal(detailRes.data.code, 'KN-2026-089');

    const logsRes = await api.getAuditLogs();
    assert.equal(logsRes.success, true);
    assert.ok(logsRes.data.length >= 6);

    const actorRes = await api.getAuditActorDetail('actor-minh-anh');
    assert.equal(actorRes.success, true);
    assert.equal(actorRes.data.profile.fullName, 'Nguyễn Minh Anh');
    assert.ok(actorRes.data.activities.length >= 3);

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getAuditLogs(aborted.signal));
  });
});

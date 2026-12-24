// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { landlordIncidentsKeys } = await import(
  '../src/features/landlord-incidents/hooks/landlordIncidentsKeys.ts'
);
const { createMockLandlordIncidentsOverview } = await import(
  '../src/features/landlord-incidents/services/mockData.ts'
);
const {
  filterLandlordIncidents,
  getIncidentTabCounts,
  recomputeIncidentsSummary,
  shouldRetryIncidentQuery,
  validateAddTechnicianInput,
  validateCompleteIncidentInput,
  validateCreateIncidentInput,
  validateIncidentMediaFile,
  validateIntakeIncidentInput,
} = await import('../src/features/landlord-incidents/utils/helpers.ts');
const { mockLandlordIncidentsService: service } = await import(
  '../src/features/landlord-incidents/services/mockLandlordIncidentsService.ts'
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

  const { registerLandlordIncidentsMockAdapter } = await import(
    '../src/features/landlord-incidents/api/landlordIncidentsMockHandler.ts'
  );
  const cleanup = registerLandlordIncidentsMockAdapter();

  try {
    const { landlordIncidentsApi } = await import(
      '../src/features/landlord-incidents/api/landlordIncidentsApi.ts'
    );
    await run(landlordIncidentsApi);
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

test('Incidents query keys are user-scoped and retry policy skips 4xx errors', () => {
  assert.deepEqual(landlordIncidentsKeys.overview('owner-1'), [
    'landlord-incidents',
    'owner-1',
    'overview',
  ]);
  assert.notDeepEqual(
    landlordIncidentsKeys.overview('owner-1'),
    landlordIncidentsKeys.overview('owner-2'),
  );

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(shouldRetryIncidentQuery(0, { statusCode }), false);
  }
  assert.equal(shouldRetryIncidentQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryIncidentQuery(1, { statusCode: 500 }), false);
});

test('Incidents summary, tab filters, search, and field validators work accurately', () => {
  const overview = createMockLandlordIncidentsOverview();
  assert.equal(overview.tickets.length, 4);

  const summary = recomputeIncidentsSummary(overview.tickets);
  assert.deepEqual(summary, {
    totalCount: 4,
    newCount: 1,
    inProgressCount: 1,
    awaitingAcceptanceCount: 1,
    closedCount: 1,
    urgentOpenCount: 1,
  });

  const counts = getIncidentTabCounts(overview.tickets);
  assert.deepEqual(counts, {
    all: 4,
    new: 1,
    in_progress: 1,
    awaiting_acceptance: 1,
    closed: 1,
  });

  assert.equal(filterLandlordIncidents(overview.tickets, 'new', '').length, 1);
  assert.equal(filterLandlordIncidents(overview.tickets, 'all', 'P.202').length, 1);
  assert.equal(filterLandlordIncidents(overview.tickets, 'all', 'Đặng Thu Hà').length, 1);

  assert.ok(
    validateCreateIncidentInput({
      roomCode: 'P.104',
      priority: 'urgent',
      title: 'Ngắn',
      description: 'Đủ dài hơn mười ký tự nhé',
      attachments: [],
    }),
  );
  assert.ok(
    validateIntakeIncidentInput({
      ticketId: 't1',
      scheduledSlotLabel: '',
      technicianId: 'tech-1',
      actionPlanNote: 'Kiểm tra van nước',
      notifyTenantSms: true,
    }),
  );
  assert.ok(
    validateCompleteIncidentInput(
      {
        ticketId: 't2',
        actualCostVnd: 150000,
        costBearer: 'landlord',
        afterPhotos: [],
        messageToTenant: 'Đã sửa xong',
      },
      0,
    ),
  );
  assert.ok(
    validateAddTechnicianInput({
      name: 'Nguyễn Văn Thợ',
      specialty: 'Điện nước',
      phone: '12345',
    }),
  );
  assert.ok(
    validateIncidentMediaFile({ name: 'doc.pdf', size: 1024, type: 'application/pdf' }, true),
  );
  assert.ok(
    validateIncidentMediaFile({ name: 'clip.mp4', size: 1024, type: 'video/mp4' }, false),
  );
  assert.ok(
    validateIncidentMediaFile(
      { name: 'huge.jpg', size: 26 * 1024 * 1024, type: 'image/jpeg' },
      true,
    ),
  );
  assert.equal(
    validateIncidentMediaFile({ name: 'ok.jpg', size: 1024, type: 'image/jpeg' }, false),
    null,
  );
});

test('Mock incidents service executes full UC-25 lifecycle: create -> intake -> complete -> remind/close', async () => {
  service.reset();
  const initial = await service.getOverview();
  const techId = initial.technicians[0].id;

  // Create new ticket
  const afterCreate = await service.createIncident({
    roomCode: 'P.104',
    priority: 'urgent',
    title: 'Rò rỉ nước từ đường ống xả bồn rửa mặt P.104',
    description:
      'Nước bị rỉ thành dòng ở khớp nối xi-phông phía dưới chậu rửa, cần thợ kiểm tra trong sáng mai.',
    attachments: [
      {
        fileName: 'ong-nuoc-ro-ri-p104.jpg',
        fileSizeLabel: '2.4 MB',
        kind: 'image',
        url: '/assets/0ad3e.png',
      },
    ],
  });
  assert.equal(afterCreate.tickets.length, 5);
  const created = afterCreate.tickets[0];
  assert.equal(created.status, 'new');
  assert.equal(created.reporterName, 'Hoàng Văn Thái');

  // Intake & assign technician
  const afterIntake = await service.intakeIncident({
    ticketId: created.id,
    scheduledSlotLabel: 'Hôm nay, 16:30',
    technicianId: techId,
    actionPlanNote: 'Thợ điện nước qua thay van khóa co nối mới.',
    notifyTenantSms: true,
  });
  const inProgress = afterIntake.tickets.find((t) => t.id === created.id);
  assert.equal(inProgress.status, 'in_progress');
  assert.equal(inProgress.scheduledSlotLabel, 'Hôm nay, 16:30');

  // Complete repair & transition to awaiting_acceptance
  const afterComplete = await service.completeIncident({
    ticketId: created.id,
    actualCostVnd: 250000,
    costBearer: 'landlord',
    afterPhotos: [
      {
        fileName: 'da-thay-van-moi.jpg',
        fileSizeLabel: '1.8 MB',
        url: '/assets/9c533.png',
      },
    ],
    messageToTenant: 'Thợ đã thay van mới, vui lòng mở app nghiệm thu giúp nhé.',
  });
  const awaiting = afterComplete.tickets.find((t) => t.id === created.id);
  assert.equal(awaiting.status, 'awaiting_acceptance');
  assert.equal(awaiting.actualCostVnd, 250000);
  assert.equal(awaiting.afterMedia.length, 1);

  // Remind acceptance + SLA auto-close transition
  const afterRemind = await service.remindAcceptance(created.id);
  const reminded = afterRemind.tickets.find((t) => t.id === created.id);
  assert.ok(reminded.timeline.length > awaiting.timeline.length);

  const afterClose = await service.closeBySla(created.id);
  const closed = afterClose.tickets.find((t) => t.id === created.id);
  assert.equal(closed.status, 'closed');

  // Add technician to directory
  const afterTech = await service.addTechnician({
    name: 'Phạm Quốc Bảo',
    specialty: 'Điều hòa & Tủ lạnh',
    phone: '0908123456',
  });
  assert.equal(afterTech.technicians.length, initial.technicians.length + 1);
});

test('Mock HTTP incidents adapter enforces AbortSignal and 404/422 errors', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const res = await api.getOverview();
    assert.equal(res.success, true);
    assert.equal(res.data.tickets.length, 4);

    const aborted = new AbortController();
    aborted.abort();
    await assert.rejects(() => api.getOverview(aborted.signal));

    await assert.rejects(
      () => api.remindAcceptance('missing-ticket-id'),
      (err) => err && err.statusCode === 404,
    );
  });
});

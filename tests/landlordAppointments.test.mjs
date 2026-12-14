// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { apiClient } = await import('../src/lib/apiClient.ts');
const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const { landlordAppointmentsKeys } = await import(
  '../src/features/landlord-appointments/hooks/landlordAppointmentsKeys.ts'
);
const { createMockLandlordAppointments } = await import(
  '../src/features/landlord-appointments/services/mockData.ts'
);
const {
  addDaysIso,
  buildWeeklyScheduleMeta,
  clampPercentage,
  countOpenLandlordFunnelItems,
  filterDepositHolds,
  filterRentalRequests,
  filterViewingAppointments,
  formatScheduledTimeLabel,
  getTodayDateIso,
  shouldRetryLandlordAppointmentsQuery,
  validateExternalAppointment,
  validateReason,
} = await import('../src/features/landlord-appointments/utils/helpers.ts');
const { mockLandlordAppointmentsService: service } = await import(
  '../src/features/landlord-appointments/services/mockLandlordAppointmentsService.ts'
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

  const { registerLandlordAppointmentsMockAdapter } = await import(
    '../src/features/landlord-appointments/api/landlordAppointmentsMockHandler.ts'
  );
  const cleanup = registerLandlordAppointmentsMockAdapter();

  try {
    const { landlordAppointmentsApi } = await import(
      '../src/features/landlord-appointments/api/landlordAppointmentsApi.ts'
    );
    await run(landlordAppointmentsApi);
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
  assert.deepEqual(landlordAppointmentsKeys.overview('owner-1'), [
    'landlord-appointments',
    'owner-1',
    'overview',
  ]);
  assert.notDeepEqual(
    landlordAppointmentsKeys.overview('owner-1'),
    landlordAppointmentsKeys.overview('owner-2'),
  );

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(
      shouldRetryLandlordAppointmentsQuery(0, { statusCode }),
      false,
      `Expected status ${statusCode} not to retry`,
    );
  }
  assert.equal(shouldRetryLandlordAppointmentsQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryLandlordAppointmentsQuery(1, { statusCode: 500 }), false);
  assert.equal(shouldRetryLandlordAppointmentsQuery(0, new Error('Network error')), true);
});

test('Dynamic date helpers, weekly schedule metadata, progress clamping, and badge counts work accurately', () => {
  const todayIso = '2026-12-14';
  const tomorrowIso = addDaysIso(todayIso, 1);
  assert.equal(tomorrowIso, '2026-12-15');
  assert.equal(formatScheduledTimeLabel(todayIso, '15:30', todayIso), 'Hôm nay, 15:30');
  assert.equal(formatScheduledTimeLabel(tomorrowIso, '09:00', todayIso), 'Ngày mai, 09:00');
  assert.equal(formatScheduledTimeLabel('2026-12-20', '10:00', todayIso), '20/12/2026, 10:00');

  const weekMeta = buildWeeklyScheduleMeta(todayIso);
  assert.equal(weekMeta.todayDayIndex, 0);
  assert.equal(weekMeta.weekRangeLabel, '14/12 – 20/12/2026');
  assert.equal(weekMeta.columns.length, 7);
  assert.equal(weekMeta.columns[0].dateLabel, '14/12');
  assert.equal(weekMeta.columns[6].dateLabel, '20/12');

  assert.equal(clampPercentage(-12), 0);
  assert.equal(clampPercentage(42.6), 43);
  assert.equal(clampPercentage(135), 100);
  assert.equal(clampPercentage(Number.NaN), 0);

  const overview = createMockLandlordAppointments(todayIso);
  assert.equal(overview.todayDateIso, todayIso);
  assert.equal(countOpenLandlordFunnelItems(overview), 6);
});

test('Filters work consistently across rental requests, deposit holds, and viewing appointments', () => {
  const overview = createMockLandlordAppointments();

  const openRequests = filterRentalRequests(overview.rentalRequests, '', 'all', false, false);
  assert.equal(openRequests.length, 1);
  assert.equal(openRequests[0].roomCode, 'P.201');

  const allRequestsWithClosed = filterRentalRequests(
    overview.rentalRequests,
    'Tuấn',
    'all',
    true,
    true,
  );
  assert.equal(allRequestsWithClosed.length, 1);
  assert.equal(allRequestsWithClosed[0].status, 'rejected');

  const activeHolds = filterDepositHolds(overview.depositHolds, 'Phương', 'P.304', false);
  assert.equal(activeHolds.length, 1);

  const pendingApts = filterViewingAppointments(
    overview.appointments,
    '',
    'all',
    'pending',
    false,
    'all',
    false,
  );
  assert.equal(pendingApts.length, 2);

  const externalApts = filterViewingAppointments(
    overview.appointments,
    '',
    'all',
    'all',
    false,
    'external',
    false,
  );
  assert.equal(externalApts.length, 1);
  assert.equal(externalApts[0].roomCode, 'P.204');
});

test('Validation rejects invalid external appointment fields and short reasons', () => {
  const invalid = validateExternalAppointment({
    guestName: '  ',
    phone: '12345',
    roomCode: '',
    scheduledDateIso: '',
    scheduledTime24: '',
    note: '',
  });
  assert.ok(invalid.guestName);
  assert.ok(invalid.phone);
  assert.ok(invalid.roomCode);
  assert.ok(invalid.scheduledDateIso);
  assert.ok(invalid.scheduledTime24);

  const valid = validateExternalAppointment({
    guestName: 'Nguyễn Minh Khoa',
    phone: '0912345678',
    roomCode: 'P.201',
    scheduledDateIso: getTodayDateIso(),
    scheduledTime24: '16:30',
    note: 'Hẹn xem buổi chiều',
  });
  assert.deepEqual(valid, {});

  assert.ok(validateReason('Ngắn'));
  assert.equal(validateReason('Khách không phù hợp nội quy'), '');
});

test('Mock handler guards non-object payloads and honors AbortSignal', async () => {
  const todayIso = getTodayDateIso();
  service.reset(todayIso);

  await withMockedApiClient(async (api) => {
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(() => api.getOverview(controller.signal));

    await assert.rejects(
      () =>
        apiClient.post(ENDPOINTS.LANDLORD_APPOINTMENTS.REJECT_REQUEST('req-p201-nam'), 'bad-body'),
      (error) => error && error.statusCode === 400,
    );

    await assert.rejects(
      () => apiClient.post(ENDPOINTS.LANDLORD_APPOINTMENTS.CREATE_APPOINTMENT, null),
      (error) => error && error.statusCode === 400,
    );
  });

  service.reset();
});

test('Mock adapter flow covers request approval, deposit contract guard, appointment confirmation & completion', async () => {
  const todayIso = getTodayDateIso();
  service.reset(todayIso);

  await withMockedApiClient(async (api) => {
    const initial = await api.getOverview();
    assert.equal(initial.success, true);
    assert.equal(initial.data.rentalRequests.filter((r) => r.status === 'pending').length, 1);
    assert.equal(initial.data.depositHolds.length, 1);

    // Approve request creates a new 24h deposit hold
    const approved = await api.approveRentalRequest('req-p201-nam');
    assert.equal(approved.data.rentalRequests[0].status, 'approved');
    assert.equal(approved.data.depositHolds.length, 2);
    const createdHoldId = approved.data.depositHolds[0].id;

    // Cannot activate contract before deposit payment is confirmed
    await assert.rejects(() => api.activateContract(createdHoldId), {
      message: 'Khách thuê chưa hoàn tất thanh toán cọc nên chưa thể kích hoạt hợp đồng.',
    });

    // Send reminder + confirm payment + activate contract
    const reminded = await api.sendDepositReminder(createdHoldId);
    assert.equal(reminded.data.depositHolds[0].reminderCount, 1);

    const paid = await api.confirmDepositPayment(createdHoldId);
    assert.equal(paid.data.depositHolds[0].paymentStatus, 'paid');

    const activated = await api.activateContract(createdHoldId);
    assert.equal(activated.data.depositHolds[0].paymentStatus, 'contract_activated');

    // Confirm multi-slot appointment updates status & today timeline
    const confirmedApt = await api.confirmAppointment({
      appointmentId: 'apt-p201-an',
      slotId: 'slot-an-2',
    });
    const updatedAn = confirmedApt.data.appointments.find((a) => a.id === 'apt-p201-an');
    assert.equal(updatedAn.status, 'confirmed');
    assert.equal(updatedAn.scheduledTimeLabel, 'Hôm nay, 17:00 chiều');
    const milestoneAn = confirmedApt.data.timeline.find((m) => m.appointmentId === 'apt-p201-an');
    assert.equal(milestoneAn.status, 'confirmed');

    // Completing appointment increments weekly completed count
    const completed = await api.completeAppointment('apt-p102-thao');
    assert.equal(completed.data.weeklyCompletedCount, 6);
    assert.equal(
      completed.data.appointments.find((a) => a.id === 'apt-p102-thao').status,
      'completed',
    );

    // Creating external appointment adds confirmed entry and timeline milestone
    const createdExternal = await api.createExternalAppointment({
      guestName: 'Nguyễn Minh Khoa',
      phone: '0912345678',
      roomCode: 'P.301',
      scheduledDateIso: todayIso,
      scheduledTime24: '19:00',
      note: 'Hẹn trực tiếp',
    });
    assert.equal(createdExternal.data.appointments[0].source, 'external');
    assert.equal(createdExternal.data.appointments[0].status, 'confirmed');
    assert.ok(
      createdExternal.data.timeline.some((m) => m.title.includes('Nguyễn Minh Khoa')),
    );
  });

  service.reset();
});
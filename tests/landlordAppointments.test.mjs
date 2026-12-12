// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { MOCK_LANDLORD_APPOINTMENTS } = await import(
  '../src/features/landlord-appointments/services/mockData.ts'
);
const {
  filterDepositHolds,
  filterRentalRequests,
  filterViewingAppointments,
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

test('Filters work consistently across rental requests, deposit holds, and viewing appointments', () => {
  const openRequests = filterRentalRequests(
    MOCK_LANDLORD_APPOINTMENTS.rentalRequests,
    '',
    'all',
    false,
    false,
  );
  assert.equal(openRequests.length, 1);
  assert.equal(openRequests[0].roomCode, 'P.201');

  const allRequestsWithClosed = filterRentalRequests(
    MOCK_LANDLORD_APPOINTMENTS.rentalRequests,
    'Tuấn',
    'all',
    true,
    true,
  );
  assert.equal(allRequestsWithClosed.length, 1);
  assert.equal(allRequestsWithClosed[0].status, 'rejected');

  const activeHolds = filterDepositHolds(
    MOCK_LANDLORD_APPOINTMENTS.depositHolds,
    'Phương',
    'P.304',
    false,
  );
  assert.equal(activeHolds.length, 1);

  const pendingApts = filterViewingAppointments(
    MOCK_LANDLORD_APPOINTMENTS.appointments,
    '',
    'all',
    'pending',
    false,
    'all',
    false,
  );
  assert.equal(pendingApts.length, 2);

  const externalApts = filterViewingAppointments(
    MOCK_LANDLORD_APPOINTMENTS.appointments,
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
    scheduledDateIso: '2026-10-28',
    scheduledTime24: '16:30',
    note: 'Hẹn xem buổi chiều',
  });
  assert.deepEqual(valid, {});

  assert.ok(validateReason('Ngắn'));
  assert.equal(validateReason('Khách không phù hợp nội quy'), '');
});

test('Mock adapter flow covers request approval, deposit contract guard, appointment confirmation & completion', async () => {
  service.reset();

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
      scheduledDateIso: '2026-10-28',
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

import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const {
  validateExternalViewingAppointment,
  validateRescheduleViewingAppointment,
} = await import('../src/features/viewing-appointments/utils/validation.ts');
const {
  buildAppointmentsActivityTimeline,
  buildStandardViewingSlots,
  findActiveHoldContract,
  mapAppointmentItemToCard,
} = await import('../src/features/viewing-appointments/utils/pr3a1Mappers.ts');
const {
  buildReschedulePayload,
  filterViewingAppointments,
  getDepositHoldActionsState,
  matchesRoomFilter,
} = await import('../src/features/landlord-appointments/utils/helpers.ts');

const ROOM_ID = '550e8400-e29b-41d4-a716-446655440501';
const PROP_ID = '550e8400-e29b-41d4-a716-446655440502';
const APPT_ID_1 = '550e8400-e29b-41d4-a716-446655440511';
const APPT_ID_2 = '550e8400-e29b-41d4-a716-446655440512';
const CONTRACT_HOLD = '550e8400-e29b-41d4-a716-446655440521';
const CONTRACT_CANCELLED = '550e8400-e29b-41d4-a716-446655440522';
const CONTRACT_ACTIVE = '550e8400-e29b-41d4-a716-446655440523';

test('PR 3a-1 endpoints and viewing validators match backend contract', () => {
  assert.equal(
    ENDPOINTS.VIEWING_APPOINTMENTS.CREATE_EXTERNAL,
    '/landlord/viewing-appointments/external',
  );
  assert.equal(
    ENDPOINTS.VIEWING_APPOINTMENTS.RESCHEDULE(APPT_ID_1),
    `/viewing-appointments/${APPT_ID_1}/reschedule`,
  );
  assert.equal(
    ENDPOINTS.VIEWING_APPOINTMENTS.COMPLETE(APPT_ID_1),
    `/viewing-appointments/${APPT_ID_1}/complete`,
  );
  assert.equal(
    ENDPOINTS.CONTRACTS_DEPOSITS.DEPOSIT_REMINDER(CONTRACT_HOLD),
    `/contracts/${CONTRACT_HOLD}/deposit-reminder`,
  );

  const futureSlot = new Date(Date.now() + 48 * 3600_000).toISOString();
  assert.equal(
    validateExternalViewingAppointment({
      roomId: ROOM_ID,
      guestName: 'Nguyễn Khách',
      contactPhone: '0912345678',
      slotStartAt: futureSlot,
      note: 'Khách gọi hotline',
    }),
    null,
  );
  assert.ok(
    validateExternalViewingAppointment({
      roomId: 'bad',
      guestName: 'Nguyễn Khách',
      contactPhone: '0912345678',
      slotStartAt: futureSlot,
    }),
  );
  assert.ok(
    validateExternalViewingAppointment({
      roomId: ROOM_ID,
      guestName: 'A',
      contactPhone: '0912345678',
      slotStartAt: futureSlot,
    }),
  );
  assert.ok(
    validateExternalViewingAppointment({
      roomId: ROOM_ID,
      guestName: 'Khách A',
      contactPhone: '123',
      slotStartAt: futureSlot,
    }),
  );
  assert.ok(
    validateRescheduleViewingAppointment({
      slotStartAt: new Date(Date.now() - 60_000).toISOString(),
    }),
  );
  assert.equal(validateRescheduleViewingAppointment({ slotStartAt: futureSlot }), null);
});

test('buildStandardViewingSlots filters past slots and emits ISO+07:00', () => {
  // 2026-12-26 14:30 ICT (+07:00) == 2026-12-26T07:30:00.000Z
  const now = new Date('2026-12-26T07:30:00.000Z');
  const todaySlots = buildStandardViewingSlots('2026-12-26', now);
  assert.ok(todaySlots.length > 0);
  for (const slot of todaySlots) {
    assert.match(slot.startAtIso, /^2026-12-26T\d{2}:\d{2}:00\+07:00$/);
    assert.ok(Date.parse(slot.startAtIso) > now.getTime());
  }

  const tomorrowSlots = buildStandardViewingSlots('2026-12-27', now);
  assert.ok(tomorrowSlots.length > todaySlots.length);
  assert.equal(tomorrowSlots[0].startAtIso, '2026-12-27T08:30:00+07:00');
});

test('findActiveHoldContract prioritizes contractId and ignores terminal statuses', () => {
  const contracts = [
    { id: CONTRACT_CANCELLED, roomId: ROOM_ID, status: 'CANCELLED' },
    { id: CONTRACT_ACTIVE, roomId: ROOM_ID, status: 'ACTIVE' },
    { id: CONTRACT_HOLD, roomId: ROOM_ID, status: 'AWAITING_DEPOSIT' },
  ];
  assert.equal(findActiveHoldContract(contracts, { roomId: ROOM_ID })?.id, CONTRACT_HOLD);
  assert.equal(
    findActiveHoldContract(contracts, { contractId: CONTRACT_ACTIVE, roomId: ROOM_ID })?.id,
    CONTRACT_ACTIVE,
  );
  assert.equal(
    findActiveHoldContract(contracts, {
      contractId: '550e8400-e29b-41d4-a716-446655440999',
      roomId: ROOM_ID,
    }),
    null,
  );
  assert.equal(findActiveHoldContract(contracts, { roomId: 'other-room' }), null);
  assert.equal(
    findActiveHoldContract(
      [{ id: CONTRACT_CANCELLED, roomId: ROOM_ID, status: 'EXPIRED' }],
      { roomId: ROOM_ID },
    ),
    null,
  );
});

test('mapAppointmentItemToCard handles INTERNAL and EXTERNAL, timeline sorts newest-first', () => {
  const internalCard = mapAppointmentItemToCard({
    appointmentId: APPT_ID_1,
    roomId: ROOM_ID,
    tenantId: 't-1',
    source: 'INTERNAL',
    guestName: null,
    status: 'CONFIRMED',
    contactPhone: '0901234567',
    note: 'Sẽ đến đúng giờ',
    proposedSlots: [{ id: 's1', startAt: '2026-12-27T02:00:00.000Z' }],
    selectedSlot: { id: 's1', startAt: '2026-12-27T02:00:00.000Z' },
    room: { id: ROOM_ID, roomCode: 'P.101', property: { id: PROP_ID, name: 'Khu Xanh' } },
    tenant: { id: 't-1', fullName: 'Trần Người Thuê' },
    createdAt: '2026-12-26T01:00:00.000Z',
  });
  assert.equal(internalCard.guestName, 'Trần Người Thuê');
  assert.equal(internalCard.source, 'app');
  assert.equal(internalCard.roomCode, 'P.101');

  const externalCard = mapAppointmentItemToCard({
    appointmentId: APPT_ID_2,
    roomId: ROOM_ID,
    tenantId: null,
    source: 'EXTERNAL',
    guestName: 'Khách Hotline',
    status: 'COMPLETED',
    contactPhone: '0987654321',
    note: null,
    proposedSlots: [],
    selectedSlot: { id: 's2', startAt: '2026-12-26T09:00:00.000Z' },
    room: { id: ROOM_ID, roomCode: 'P.102', property: { id: PROP_ID, name: 'Khu Xanh' } },
    tenant: null,
    createdAt: '2026-12-26T03:00:00.000Z',
  });
  assert.equal(externalCard.guestName, 'Khách Hotline');
  assert.equal(externalCard.source, 'external');
  assert.equal(externalCard.status, 'completed');

  const timeline = buildAppointmentsActivityTimeline(
    [internalCard, externalCard],
    [
      {
        id: 'rr-1',
        roomId: ROOM_ID,
        status: 'APPROVED',
        createdAt: '2026-12-26T02:00:00.000Z',
        reviewedAt: '2026-12-26T04:00:00.000Z',
        room: { id: ROOM_ID, roomCode: 'P.101', property: { id: PROP_ID, name: 'Khu Xanh' } },
        tenant: { id: 't-1', fullName: 'Trần Người Thuê' },
      },
    ],
    [
      {
        id: CONTRACT_HOLD,
        status: 'AWAITING_DEPOSIT',
        acceptedAt: '2026-12-26T05:00:00.000Z',
        room: { id: ROOM_ID, roomCode: 'P.101', property: { id: PROP_ID, name: 'Khu Xanh' } },
        tenant: { id: 't-1', fullName: 'Trần Người Thuê', avatarUrl: null },
      },
    ],
  );
  assert.equal(timeline.length, 5);
  assert.ok(Date.parse(timeline[0].timestampIso) >= Date.parse(timeline[1].timestampIso));
  assert.equal(timeline[0].eventType, 'deposit_accepted');
});

test('multi-property roomId filtering, reschedule note omit, rejected filter, and deposit hold gating', () => {
  const roomA = '550e8400-e29b-41d4-a716-446655440601';
  const roomB = '550e8400-e29b-41d4-a716-446655440602';

  assert.equal(matchesRoomFilter('all', 'P.101', roomA), true);
  assert.equal(matchesRoomFilter(roomA, 'P.101', roomA), true);
  assert.equal(matchesRoomFilter(roomA, 'P.101', roomB), false);
  assert.equal(matchesRoomFilter('P.101', 'P.101', undefined), true);

  assert.deepEqual(buildReschedulePayload('2026-12-27T09:00:00+07:00', '   '), {
    slotStartAt: '2026-12-27T09:00:00+07:00',
  });
  assert.deepEqual(buildReschedulePayload('2026-12-27T09:00:00+07:00', '  Dời giờ  '), {
    slotStartAt: '2026-12-27T09:00:00+07:00',
    note: 'Dời giờ',
  });

  const rejectedItem = {
    id: APPT_ID_1,
    roomId: roomA,
    roomCode: 'P.101',
    floorLabel: 'Tầng 1',
    monthlyRent: 3000000,
    createdAgo: '26/12',
    guestName: 'Khách Bị Từ Chối',
    initials: 'KT',
    avatarTone: 'brand',
    verified: false,
    phone: '0901234567',
    guestRole: 'Người thuê RentMate',
    source: 'app',
    sourceLabel: 'Ứng dụng',
    scheduledTimeLabel: '27/12',
    scheduledDateIso: '2026-12-27',
    dayIndex: 1,
    status: 'rejected',
  };
  assert.equal(
    filterViewingAppointments([rejectedItem], '', 'all', 'all', false, 'all', false).length,
    0,
  );
  assert.equal(
    filterViewingAppointments([rejectedItem], '', 'all', 'cancelled', false, 'all', false).length,
    1,
  );
  assert.equal(
    filterViewingAppointments([rejectedItem], '', 'all', 'rejected', false, 'all', false).length,
    1,
  );

  assert.deepEqual(
    getDepositHoldActionsState({
      paymentStatus: 'awaiting_payment',
      contractStatus: 'DRAFT',
      hasHandoverRecord: false,
      pendingReceiptId: undefined,
    }),
    {
      canSendReminder: false,
      canReviewPendingReceipt: false,
      canCancelHold: true,
      canActivateContract: false,
      needsHandoverBeforeActivate: false,
    },
  );
  assert.deepEqual(
    getDepositHoldActionsState({
      paymentStatus: 'awaiting_payment',
      contractStatus: 'AWAITING_DEPOSIT',
      hasHandoverRecord: false,
      pendingReceiptId: 'r-1',
    }),
    {
      canSendReminder: true,
      canReviewPendingReceipt: true,
      canCancelHold: true,
      canActivateContract: false,
      needsHandoverBeforeActivate: false,
    },
  );
  assert.deepEqual(
    getDepositHoldActionsState({
      paymentStatus: 'paid',
      contractStatus: 'DEPOSIT_CONFIRMED',
      hasHandoverRecord: false,
      pendingReceiptId: undefined,
    }),
    {
      canSendReminder: false,
      canReviewPendingReceipt: false,
      canCancelHold: false,
      canActivateContract: false,
      needsHandoverBeforeActivate: true,
    },
  );
  assert.deepEqual(
    getDepositHoldActionsState({
      paymentStatus: 'paid',
      contractStatus: 'DEPOSIT_CONFIRMED',
      hasHandoverRecord: true,
      pendingReceiptId: undefined,
    }),
    {
      canSendReminder: false,
      canReviewPendingReceipt: false,
      canCancelHold: false,
      canActivateContract: true,
      needsHandoverBeforeActivate: false,
    },
  );
});

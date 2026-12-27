import type { ContractLifecycleStatus } from '@/features/contracts-deposits/types';

import type { ViewingAppointmentListItemDTO } from '../types';

export interface StandardViewingSlotOption {
  id: string;
  startAtIso: string;
  label: string;
  period: 'Sáng' | 'Chiều' | 'Tối';
  time24: string;
}

const STANDARD_SLOTS: ReadonlyArray<{
  time24: string;
  label: string;
  period: 'Sáng' | 'Chiều' | 'Tối';
}> = [
  { time24: '08:30', label: '08:30 – 09:00', period: 'Sáng' },
  { time24: '09:30', label: '09:30 – 10:00', period: 'Sáng' },
  { time24: '10:30', label: '10:30 – 11:00', period: 'Sáng' },
  { time24: '14:00', label: '14:00 – 14:30', period: 'Chiều' },
  { time24: '15:30', label: '15:30 – 16:00', period: 'Chiều' },
  { time24: '16:30', label: '16:30 – 17:00', period: 'Chiều' },
  { time24: '18:00', label: '18:00 – 18:30', period: 'Tối' },
  { time24: '19:00', label: '19:00 – 19:30', period: 'Tối' },
  { time24: '20:00', label: '20:00 – 20:30', period: 'Tối' },
];

export function buildStandardViewingSlots(
  dateIso: string,
  now: Date = new Date(),
): StandardViewingSlotOption[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return [];
  }
  const nowMs = now.getTime();
  return STANDARD_SLOTS.map((slot) => {
    const startAtIso = `${dateIso}T${slot.time24}:00+07:00`;
    return {
      id: `${dateIso}-${slot.time24.replace(':', '')}`,
      startAtIso,
      label: slot.label,
      period: slot.period,
      time24: slot.time24,
    };
  }).filter((slot) => {
    const ms = Date.parse(slot.startAtIso);
    return Number.isFinite(ms) && ms > nowMs;
  });
}

export const ACTIVE_HOLD_CONTRACT_STATUSES: readonly ContractLifecycleStatus[] = [
  'DRAFT',
  'PENDING_TENANT_CONFIRMATION',
  'AWAITING_DEPOSIT',
  'DEPOSIT_CONFIRMED',
] as const;

export function findActiveHoldContract<
  T extends { id: string; roomId: string; status: string },
>(
  contracts: readonly T[],
  opts: { contractId?: string | null; roomId?: string | null },
): T | null {
  const targetContractId = opts.contractId?.trim();
  if (targetContractId) {
    // Explicit contractId must never silently fall back to another contract for the same room.
    return contracts.find((item) => item.id === targetContractId) ?? null;
  }
  const targetRoomId = opts.roomId?.trim();
  if (!targetRoomId) return null;
  return (
    contracts.find(
      (item) =>
        item.roomId === targetRoomId &&
        (ACTIVE_HOLD_CONTRACT_STATUSES as readonly string[]).includes(item.status),
    ) ?? null
  );
}

export interface MappedAppointmentCard {
  appointmentId: string;
  roomId: string;
  roomCode: string;
  propertyName: string;
  guestName: string;
  contactPhone: string;
  source: 'app' | 'external';
  status: 'pending' | 'confirmed' | 'completed' | 'rejected' | 'cancelled';
  note: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  proposedSlots: Array<{ id: string; startAt: string }>;
  selectedSlot: { id: string; startAt: string } | null;
  createdAt: string;
  tenantId: string | null;
}

export function mapAppointmentStatusToUi(
  status: string,
): MappedAppointmentCard['status'] {
  switch (status) {
    case 'CONFIRMED':
      return 'confirmed';
    case 'COMPLETED':
      return 'completed';
    case 'REJECTED':
      return 'rejected';
    case 'CANCELLED':
      return 'cancelled';
    case 'PENDING':
    default:
      return 'pending';
  }
}

export function mapAppointmentItemToCard(
  dto: ViewingAppointmentListItemDTO,
): MappedAppointmentCard {
  const isExternal = dto.source === 'EXTERNAL' || dto.tenantId === null;
  return {
    appointmentId: dto.appointmentId,
    roomId: dto.roomId,
    roomCode: dto.room?.roomCode ?? dto.roomId.slice(0, 8),
    propertyName: dto.room?.property?.name ?? 'Khu trọ RentMate',
    guestName: isExternal
      ? (dto.guestName?.trim() || 'Khách vãng lai')
      : (dto.tenant?.fullName?.trim() || 'Người thuê RentMate'),
    contactPhone: dto.contactPhone ?? '',
    source: isExternal ? 'external' : 'app',
    status: mapAppointmentStatusToUi(dto.status),
    note: dto.note ?? null,
    rejectionReason: dto.rejectionReason ?? null,
    cancellationReason: dto.cancellationReason ?? null,
    proposedSlots: dto.proposedSlots ?? [],
    selectedSlot: dto.selectedSlot ?? null,
    createdAt: dto.createdAt,
    tenantId: dto.tenantId ?? null,
  };
}

export interface ActivityTimelineEntry {
  id: string;
  timestampIso: string;
  eventType:
    | 'appointment_created'
    | 'request_created'
    | 'request_reviewed'
    | 'deposit_accepted';
  title: string;
  description: string;
}

export function buildAppointmentsActivityTimeline(
  appointments: ReadonlyArray<{
    appointmentId: string;
    roomCode: string;
    guestName: string;
    status: string;
    source: 'app' | 'external';
    createdAt: string;
  }>,
  requests: ReadonlyArray<{
    id: string;
    status: string;
    createdAt: string;
    reviewedAt?: string | null;
    room?: { roomCode: string };
    tenant?: { fullName: string };
  }>,
  holdContracts: ReadonlyArray<{
    id: string;
    status: string;
    acceptedAt?: string | null;
    room?: { roomCode: string };
    tenant?: { fullName: string } | null;
  }>,
): ActivityTimelineEntry[] {
  const entries: ActivityTimelineEntry[] = [];

  for (const appt of appointments) {
    entries.push({
      id: `appt-${appt.appointmentId}`,
      timestampIso: appt.createdAt,
      eventType: 'appointment_created',
      title: `Lịch xem phòng ${appt.roomCode}`,
      description: `${appt.guestName} (${appt.source === 'external' ? 'Khách ngoài' : 'Ứng dụng'}) • Trạng thái: ${appt.status}`,
    });
  }

  for (const req of requests) {
    const roomLabel = req.room?.roomCode ?? 'phòng';
    const tenantLabel = req.tenant?.fullName ?? 'Người thuê';
    entries.push({
      id: `req-created-${req.id}`,
      timestampIso: req.createdAt,
      eventType: 'request_created',
      title: `Yêu cầu thuê ${roomLabel}`,
      description: `${tenantLabel} gửi yêu cầu thuê phòng.`,
    });
    if (req.reviewedAt) {
      entries.push({
        id: `req-reviewed-${req.id}`,
        timestampIso: req.reviewedAt,
        eventType: 'request_reviewed',
        title: `Xử lý yêu cầu ${roomLabel}`,
        description: `Trạng thái mới: ${req.status} (${tenantLabel}).`,
      });
    }
  }

  for (const hold of holdContracts) {
    if (hold.acceptedAt) {
      const roomLabel = hold.room?.roomCode ?? 'phòng';
      const tenantLabel = hold.tenant?.fullName ?? 'Người thuê';
      entries.push({
        id: `hold-accepted-${hold.id}`,
        timestampIso: hold.acceptedAt,
        eventType: 'deposit_accepted',
        title: `Chấp nhận điều khoản ${roomLabel}`,
        description: `${tenantLabel} đã chấp nhận điều khoản (${hold.status}).`,
      });
    }
  }

  return entries.sort(
    (a, b) => Date.parse(b.timestampIso) - Date.parse(a.timestampIso),
  );
}

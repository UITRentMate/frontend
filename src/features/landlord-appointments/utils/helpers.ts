import { formatCurrency } from '@/utils/formatCurrency';

import { WEEKDAY_LABELS } from '../constants';
import type {
  AppointmentFilterStatus,
  AppointmentSource,
  CreateExternalAppointmentInput,
  DepositHoldItem,
  ExternalAppointmentFormErrors,
  LandlordAppointmentsOverview,
  RentalRequestItem,
  RescheduleFormErrors,
  ViewingAppointmentItem,
  WeeklyScheduleMeta,
} from '../types';

export function padTwoDigits(count: number): string {
  return String(Math.max(0, count)).padStart(2, '0');
}

export function formatMoneyVnd(amount: number): string {
  return formatCurrency(amount);
}

export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'KH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase('vi');
}

const FILTER_UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface DepositHoldActionsState {
  canSendReminder: boolean;
  canReviewPendingReceipt: boolean;
  canCancelHold: boolean;
  canActivateContract: boolean;
  needsHandoverBeforeActivate: boolean;
}

export function getDepositHoldActionsState(
  hold: Pick<
    DepositHoldItem,
    'paymentStatus' | 'contractStatus' | 'hasHandoverRecord' | 'pendingReceiptId'
  >,
): DepositHoldActionsState {
  if (hold.contractStatus) {
    const isAwaitingDeposit = hold.contractStatus === 'AWAITING_DEPOSIT';
    const isDepositConfirmed = hold.contractStatus === 'DEPOSIT_CONFIRMED';
    const hasPendingReceipt = Boolean(hold.pendingReceiptId);
    const hasHandover = Boolean(hold.hasHandoverRecord);
    return {
      canSendReminder: isAwaitingDeposit,
      canReviewPendingReceipt: isAwaitingDeposit && hasPendingReceipt,
      canCancelHold:
        hold.contractStatus === 'DRAFT' ||
        hold.contractStatus === 'PENDING_TENANT_CONFIRMATION' ||
        isAwaitingDeposit,
      canActivateContract: isDepositConfirmed && hasHandover,
      needsHandoverBeforeActivate: isDepositConfirmed && !hasHandover,
    };
  }
  return {
    canSendReminder: hold.paymentStatus === 'awaiting_payment',
    canReviewPendingReceipt: hold.paymentStatus === 'awaiting_payment',
    canCancelHold: hold.paymentStatus === 'awaiting_payment',
    canActivateContract: hold.paymentStatus === 'paid',
    needsHandoverBeforeActivate: false,
  };
}

export function buildReschedulePayload(
  slotStartAt: string,
  note: string,
): { slotStartAt: string; note?: string } {
  const trimmedNote = note.trim();
  return trimmedNote ? { slotStartAt, note: trimmedNote } : { slotStartAt };
}

export function matchesRoomFilter(
  roomFilter: string,
  roomCode: string,
  roomId?: string,
): boolean {
  if (roomFilter === 'all') {
    return true;
  }
  if (roomId && roomId === roomFilter) {
    return true;
  }
  if (roomId && FILTER_UUID_REGEX.test(roomFilter)) {
    return false;
  }
  return roomCode === roomFilter;
}

function matchesSearchAndRoom(
  query: string,
  roomFilter: string,
  roomCode: string,
  personName: string,
  phone: string,
  roomId?: string,
): boolean {
  if (!matchesRoomFilter(roomFilter, roomCode, roomId)) {
    return false;
  }
  const normalized = normalizeSearch(query);
  if (!normalized) {
    return true;
  }
  return (
    personName.toLocaleLowerCase('vi').includes(normalized) ||
    phone.toLocaleLowerCase('vi').includes(normalized) ||
    roomCode.toLocaleLowerCase('vi').includes(normalized)
  );
}

export function filterRentalRequests(
  items: RentalRequestItem[],
  searchQuery: string,
  roomFilter: string,
  verifiedOnly: boolean,
  showClosedHistory: boolean,
): RentalRequestItem[] {
  return items.filter((item) => {
    const isClosed = item.status !== 'pending';
    if (!showClosedHistory && isClosed) return false;
    if (verifiedOnly && !item.verifiedCccd) return false;
    return matchesSearchAndRoom(
      searchQuery,
      roomFilter,
      item.roomCode,
      item.applicantName,
      item.phone,
      item.roomId,
    );
  });
}

export function filterDepositHolds(
  items: DepositHoldItem[],
  searchQuery: string,
  roomFilter: string,
  showClosedHistory: boolean,
): DepositHoldItem[] {
  return items.filter((item) => {
    const isClosed =
      item.paymentStatus === 'cancelled' || item.paymentStatus === 'contract_activated';
    if (!showClosedHistory && isClosed) return false;
    return matchesSearchAndRoom(
      searchQuery,
      roomFilter,
      item.roomCode,
      item.tenantName,
      item.phone,
      item.roomId,
    );
  });
}

export function filterViewingAppointments(
  items: ViewingAppointmentItem[],
  searchQuery: string,
  roomFilter: string,
  statusFilter: AppointmentFilterStatus,
  verifiedOnly: boolean,
  sourceFilter: AppointmentSource,
  showClosedHistory: boolean,
): ViewingAppointmentItem[] {
  return items.filter((item) => {
    if (statusFilter !== 'all') {
      if (statusFilter === 'cancelled') {
        if (item.status !== 'cancelled' && item.status !== 'rejected') return false;
      } else if (item.status !== statusFilter) {
        return false;
      }
    } else if (
      !showClosedHistory &&
      (item.status === 'completed' || item.status === 'cancelled' || item.status === 'rejected')
    ) {
      return false;
    }

    if (verifiedOnly && !item.verified) return false;
    if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;

    return matchesSearchAndRoom(
      searchQuery,
      roomFilter,
      item.roomCode,
      item.guestName,
      item.phone,
      item.roomId,
    );
  });
}

export function validateExternalAppointment(
  input: CreateExternalAppointmentInput,
): ExternalAppointmentFormErrors {
  const errors: ExternalAppointmentFormErrors = {};
  if (!input.guestName.trim()) {
    errors.guestName = 'Vui lòng nhập họ tên khách hẹn.';
  }
  const cleanPhone = input.phone.trim();
  if (!/^0\d{9}$/.test(cleanPhone)) {
    errors.phone = 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.';
  }
  if (!input.roomCode.trim() && !input.roomId?.trim()) {
    errors.roomCode = 'Vui lòng chọn phòng cần xem.';
  }
  if (!input.scheduledDateIso.trim()) {
    errors.scheduledDateIso = 'Vui lòng chọn ngày hẹn.';
  }
  if (!input.scheduledTime24.trim()) {
    errors.scheduledTime24 = 'Vui lòng chọn giờ hẹn.';
  }
  return errors;
}

export function validateRescheduleInput(
  scheduledDateIso: string,
  scheduledTime24: string,
): RescheduleFormErrors {
  const errors: RescheduleFormErrors = {};
  if (!scheduledDateIso.trim()) {
    errors.scheduledDateIso = 'Vui lòng chọn ngày hẹn mới.';
  }
  if (!scheduledTime24.trim()) {
    errors.scheduledTime24 = 'Vui lòng chọn giờ hẹn mới.';
  }
  return errors;
}

export function validateReason(reason: string): string {
  if (reason.trim().length < 5) {
    return 'Vui lòng nhập lý do tối thiểu 5 ký tự.';
  }
  return '';
}

export function getTodayDateIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDateLocal(dateIso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso.trim());
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function addDaysIso(baseDateIso: string, offsetDays: number): string {
  const baseDate = parseIsoDateLocal(baseDateIso) ?? new Date();
  const nextDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
  return getTodayDateIso(nextDate);
}

export function formatDateDdMmYyyy(dateIso: string): string {
  const parsed = parseIsoDateLocal(dateIso);
  if (!parsed) {
    return dateIso;
  }
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateDdMm(dateIso: string): string {
  const parsed = parseIsoDateLocal(dateIso);
  if (!parsed) {
    return dateIso;
  }
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function formatScheduledTimeLabel(
  dateIso: string,
  time24: string,
  referenceDateIso?: string,
): string {
  const todayIso =
    referenceDateIso && parseIsoDateLocal(referenceDateIso) ? referenceDateIso : getTodayDateIso();
  const tomorrowIso = addDaysIso(todayIso, 1);

  if (dateIso === todayIso) {
    return `Hôm nay, ${time24}`;
  }
  if (dateIso === tomorrowIso) {
    return `Ngày mai, ${time24}`;
  }
  return `${formatDateDdMmYyyy(dateIso)}, ${time24}`;
}

export function resolveDayIndex(dateIso: string): number {
  const parsed = parseIsoDateLocal(dateIso);
  if (!parsed) {
    const today = parseIsoDateLocal(getTodayDateIso()) ?? new Date();
    const todayJsDay = today.getDay();
    return todayJsDay === 0 ? 6 : todayJsDay - 1;
  }
  const jsDay = parsed.getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function buildWeeklyScheduleMeta(referenceDateIso?: string): WeeklyScheduleMeta {
  const refIso =
    referenceDateIso && parseIsoDateLocal(referenceDateIso) ? referenceDateIso : getTodayDateIso();
  const todayDayIndex = resolveDayIndex(refIso);
  const mondayIso = addDaysIso(refIso, -todayDayIndex);
  const sundayIso = addDaysIso(mondayIso, 6);
  const sameYear = mondayIso.slice(0, 4) === sundayIso.slice(0, 4);
  const weekRangeLabel = sameYear
    ? `${formatDateDdMm(mondayIso)} – ${formatDateDdMmYyyy(sundayIso)}`
    : `${formatDateDdMmYyyy(mondayIso)} – ${formatDateDdMmYyyy(sundayIso)}`;

  const columns = WEEKDAY_LABELS.map((day) => {
    const dateIso = addDaysIso(mondayIso, day.dayIndex);
    return {
      dayIndex: day.dayIndex,
      label: day.label,
      dateLabel: formatDateDdMm(dateIso),
      dateIso,
    };
  });

  return {
    weekRangeLabel,
    todayDayIndex,
    columns,
  };
}

export function shouldRetryLandlordAppointmentsQuery(failureCount: number, error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const statusCode = (error as { statusCode?: unknown }).statusCode;
    if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
      return false;
    }
  }
  return failureCount < 1;
}

export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function countOpenLandlordFunnelItems(overview: LandlordAppointmentsOverview): number {
  const pendingRequests = overview.rentalRequests.filter((item) => item.status === 'pending').length;
  const activeHolds = overview.depositHolds.filter(
    (item) => item.paymentStatus === 'awaiting_payment' || item.paymentStatus === 'paid',
  ).length;
  const openAppointments = overview.appointments.filter(
    (item) => item.status === 'pending' || item.status === 'confirmed',
  ).length;
  return pendingRequests + activeHolds + openAppointments;
}

export function formatTwelveHourTime(time24: string): string {
  const [rawHour, rawMinute] = time24.split(':');
  const hour = Number(rawHour);
  const minute = Number(rawMinute ?? '0');
  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return time24;
  }
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period} (${time24})`;
}

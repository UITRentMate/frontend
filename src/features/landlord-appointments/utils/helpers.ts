import { formatCurrency } from '@/utils/formatCurrency';

import type {
  AppointmentFilterStatus,
  AppointmentSource,
  CreateExternalAppointmentInput,
  DepositHoldItem,
  ExternalAppointmentFormErrors,
  RentalRequestItem,
  RescheduleFormErrors,
  ViewingAppointmentItem,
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

function matchesSearchAndRoom(
  query: string,
  roomFilter: string,
  roomCode: string,
  personName: string,
  phone: string,
): boolean {
  if (roomFilter !== 'all' && roomCode !== roomFilter) {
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
      if (item.status !== statusFilter) return false;
    } else if (!showClosedHistory && (item.status === 'completed' || item.status === 'cancelled')) {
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
  if (!input.roomCode.trim()) {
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

export function formatScheduledTimeLabel(dateIso: string, time24: string): string {
  if (dateIso === '2026-10-28') {
    return `Hôm nay, ${time24}`;
  }
  if (dateIso === '2026-10-29') {
    return `Ngày mai, ${time24}`;
  }
  const parts = dateIso.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}, ${time24}`;
  }
  return `${dateIso}, ${time24}`;
}

export function resolveDayIndex(dateIso: string): number {
  const parsed = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return 2;
  }
  const jsDay = parsed.getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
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

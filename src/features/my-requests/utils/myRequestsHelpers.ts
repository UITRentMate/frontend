import type { RentalRequestStatus } from '@/features/rental-requests/types';
import type { ViewingAppointmentStatus } from '@/features/viewing-appointments/types';

import type { MyRequestsTab, StatusBadgeMeta } from '../types';

export function resolveMyRequestsTab(
  searchParamTab: string | null,
  defaultTab: MyRequestsTab = 'viewings',
): MyRequestsTab {
  if (searchParamTab === 'rentals' || searchParamTab === 'rental-requests') {
    return 'rentals';
  }
  if (searchParamTab === 'viewings' || searchParamTab === 'viewing-appointments') {
    return 'viewings';
  }
  return defaultTab;
}

export function canCancelViewingAppointment(
  status: ViewingAppointmentStatus | string,
  selectedSlotStartAt?: string | null,
  now: Date = new Date(),
): boolean {
  if (status === 'PENDING') return true;
  if (status === 'CONFIRMED') {
    if (!selectedSlotStartAt) return true;
    const slotMs = Date.parse(selectedSlotStartAt);
    return !Number.isFinite(slotMs) || slotMs > now.getTime();
  }
  return false;
}

export function getViewingStatusMeta(
  status: ViewingAppointmentStatus | string,
): StatusBadgeMeta {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'Đã xác nhận',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'COMPLETED':
      return {
        label: 'Đã xem phòng',
        className: 'border-sky-200 bg-sky-50 text-sky-800',
      };
    case 'REJECTED':
      return {
        label: 'Bị từ chối',
        className: 'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'CANCELLED':
      return {
        label: 'Đã hủy',
        className: 'border-zinc-200 bg-zinc-100 text-zinc-700',
      };
    case 'PENDING':
    default:
      return {
        label: 'Chờ xác nhận',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
  }
}

export function getRentalStatusMeta(
  status: RentalRequestStatus | string,
): StatusBadgeMeta {
  switch (status) {
    case 'APPROVED':
      return {
        label: 'Đã duyệt',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'REJECTED':
      return {
        label: 'Bị từ chối',
        className: 'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'PENDING':
    default:
      return {
        label: 'Chờ chủ trọ duyệt',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
  }
}

export function formatVietnamDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

export function formatIsoDateVi(dateStr: string): string {
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return trimmed;
  }
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

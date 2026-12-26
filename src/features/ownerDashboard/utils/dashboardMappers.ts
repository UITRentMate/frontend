import { ROUTES } from '../../../routes/paths';
import { adminLockedRoomBadge, roomStatusMeta } from '../constants';
import type {
  DashboardPriorityTaskItem,
  FormattedVietnamTime,
  LandlordDashboardPendingReceipts,
  LandlordDashboardPriorityTasks,
  LandlordOccupancyStatus,
  PendingReceiptRow,
  RoomStatusBadgeInfo,
} from '../types';

const VIETNAM_TZ = 'Asia/Ho_Chi_Minh';
const VIETNAM_TIME_PARTS = new Intl.DateTimeFormat('en-GB', {
  timeZone: VIETNAM_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const VIETNAM_DATE_TIME = new Intl.DateTimeFormat('vi-VN', {
  timeZone: VIETNAM_TZ,
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const VIETNAM_INPUT_PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: VIETNAM_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const DATETIME_LOCAL_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function isValidHttpUrl(value: string | null | undefined): boolean {
  if (!value || typeof value !== 'string') {
    return false;
  }
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeTelHref(phone: string | null | undefined): string | null {
  if (!phone || typeof phone !== 'string') {
    return null;
  }
  const cleaned = phone.trim().replace(/[^+\d]/g, '');
  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length === 0) {
    return null;
  }
  return `tel:${cleaned}`;
}

export function normalizeOccupancyStatus(status: string): LandlordOccupancyStatus {
  if (status === 'VACANT' || status === 'HELD' || status === 'RENTED' || status === 'MAINTENANCE') {
    return status;
  }
  return 'VACANT';
}

export function mapRoomStatusBadge(status: string, adminLocked: boolean): RoomStatusBadgeInfo {
  const key = normalizeOccupancyStatus(status);
  const base = roomStatusMeta[key];
  if (adminLocked) {
    return {
      key,
      label: adminLockedRoomBadge.label,
      className: adminLockedRoomBadge.className,
      tileClassName: adminLockedRoomBadge.tileClassName,
    };
  }
  return {
    key,
    label: base.label,
    className: base.className,
    tileClassName: base.tileClassName,
  };
}

export function mapPriorityTasks(tasks: LandlordDashboardPriorityTasks): DashboardPriorityTaskItem[] {
  const items: DashboardPriorityTaskItem[] = [
    {
      id: 'pending-appointments',
      count: tasks.pendingViewingAppointmentsCount,
      label: 'lịch hẹn chờ xác nhận',
      tone: 'warning',
      actionLabel: 'Xem lịch hẹn',
      to: ROUTES.LANDLORD_APPOINTMENTS,
    },
    {
      id: 'rental-requests',
      count: tasks.pendingRentalRequestsCount,
      label: 'yêu cầu thuê chờ duyệt',
      tone: 'success',
      actionLabel: 'Duyệt yêu cầu',
      to: ROUTES.LANDLORD_APPOINTMENTS,
    },
    {
      id: 'open-repairs',
      count: tasks.openRepairTicketsCount,
      label: 'sự cố đang mở',
      subtitle:
        tasks.urgentRepairTicketsCount > 0
          ? `Trong đó ${tasks.urgentRepairTicketsCount} sự cố khẩn cấp`
          : undefined,
      tone: 'danger',
      actionLabel: 'Xử lý sự cố',
      to: ROUTES.LANDLORD_INCIDENTS,
    },
    {
      id: 'overdue-invoices',
      count: tasks.overdueInvoicesCount,
      label: 'hóa đơn quá hạn',
      tone: 'danger',
      actionLabel: 'Mở sổ công nợ',
      to: ROUTES.LANDLORD_DEBT_LEDGER,
    },
  ];
  return items.filter((item) => item.count > 0);
}

export function mergePendingReceipts(
  pendingReceipts: LandlordDashboardPendingReceipts,
): PendingReceiptRow[] {
  const depositRows: PendingReceiptRow[] = pendingReceipts.deposits.map((item) => ({
    kind: 'DEPOSIT',
    id: item.id,
    parentId: item.contractId,
    roomCode: item.roomCode,
    tenantName: item.tenantName,
    amount: item.amount,
    safeProofUrl: isValidHttpUrl(item.proofUrl) ? item.proofUrl.trim() : null,
    submittedAt: item.submittedAt,
  }));
  const proofRows: PendingReceiptRow[] = pendingReceipts.paymentProofs.map((item) => ({
    kind: 'PAYMENT_PROOF',
    id: item.id,
    parentId: item.invoiceId,
    roomCode: item.roomCode,
    tenantName: item.tenantName,
    amount: item.amountReported,
    safeProofUrl: isValidHttpUrl(item.proofUrl) ? item.proofUrl.trim() : null,
    submittedAt: item.submittedAt,
  }));
  return [...depositRows, ...proofRows].sort((a, b) => {
    const delta = Date.parse(b.submittedAt) - Date.parse(a.submittedAt);
    if (Number.isFinite(delta) && delta !== 0) {
      return delta;
    }
    return a.id.localeCompare(b.id);
  });
}

export function formatVietnamTime(iso: string): FormattedVietnamTime {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { time: '--:--', period: 'AM', full: '--:--' };
  }
  const parts = VIETNAM_TIME_PARTS.formatToParts(date);
  const rawHour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0');
  const hour24 = rawHour === 24 ? 0 : rawHour;
  const minute = parts.find((part) => part.type === 'minute')?.value ?? '00';
  const hour12 = String(hour24 % 12 || 12).padStart(2, '0');
  return {
    time: `${hour12}:${minute}`,
    period: hour24 < 12 ? 'AM' : 'PM',
    full: VIETNAM_DATE_TIME.format(date),
  };
}

export function toVietnamDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const parts = VIETNAM_INPUT_PARTS.formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value ?? '';
  const month = parts.find((part) => part.type === 'month')?.value ?? '';
  const day = parts.find((part) => part.type === 'day')?.value ?? '';
  const rawHour = parts.find((part) => part.type === 'hour')?.value ?? '00';
  const hour = rawHour === '24' ? '00' : rawHour;
  const minute = parts.find((part) => part.type === 'minute')?.value ?? '00';
  if (!year || !month || !day) {
    return '';
  }
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function toVietnamIsoString(datetimeLocal: string): string | null {
  const trimmed = datetimeLocal.trim();
  const match = DATETIME_LOCAL_PATTERN.exec(trimmed);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    return null;
  }
  const probe = new Date(Date.UTC(year, month - 1, day, hour, minute));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00+07:00`;
}

import type {
  InvoicePaymentAccessState,
  InvoicePaymentDetail,
  InvoicePaymentStatus,
} from '../types';

export function formatRawTransferAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '0';
  return String(Math.round(amount));
}

export function formatTransferContent(invoiceCode: string): string {
  const trimmed = invoiceCode.trim().toUpperCase();
  if (!trimmed) return 'RM-INVOICE';
  return trimmed.startsWith('RM-') ? trimmed : `RM-${trimmed}`;
}

export function buildSafeZaloUrl(
  zaloPhone: string | null | undefined,
  zaloUrl?: string | null
): string | null {
  if (typeof zaloUrl === 'string' && zaloUrl.trim()) {
    const candidate = zaloUrl.trim();
    if (/^https:\/\/zalo\.me\/\d{8,15}$/i.test(candidate)) {
      return candidate;
    }
  }

  if (typeof zaloPhone !== 'string' || !zaloPhone.trim()) {
    return null;
  }

  const stripped = zaloPhone.trim().replace(/[\s.()-]/g, '');
  const normalized = stripped.startsWith('+84') ? `0${stripped.slice(3)}` : stripped;
  if (!/^0\d{8,10}$/.test(normalized)) {
    return null;
  }

  return `https://zalo.me/${normalized}`;
}

export function formatRoomContractLabel(roomCode: string, contractCode: string): string {
  const safeRoom = roomCode.trim();
  const safeContract = contractCode.trim();
  if (safeRoom && safeContract) {
    return `${safeRoom} (HĐ: ${safeContract})`;
  }
  return safeRoom || safeContract || 'Đang cập nhật';
}

export function formatDueDateWithOverdue(
  dueDate: string,
  status: InvoicePaymentStatus,
  overdueDays: number
): string {
  const safeDue = dueDate.trim() || 'Đang cập nhật';
  if (status === 'OVERDUE' && Number.isFinite(overdueDays) && overdueDays > 0) {
    return `${safeDue} (Quá hạn ${Math.floor(overdueDays)} ngày)`;
  }
  return safeDue;
}

export function resolveInvoicePaymentAccessState(
  invoice: Pick<
    InvoicePaymentDetail,
    'viewerRole' | 'status' | 'remainingAmount' | 'pendingProofAmount'
  >
): InvoicePaymentAccessState {
  if (invoice.viewerRole !== 'PRIMARY_TENANT') {
    return 'CO_RESIDENT_RESTRICTION';
  }

  if (invoice.status === 'CANCELLED') {
    return 'CANCELLED';
  }

  if (
    invoice.status === 'PAID' ||
    !Number.isFinite(invoice.remainingAmount) ||
    invoice.remainingAmount <= 0
  ) {
    return 'ALREADY_PAID';
  }

  if (
    Number.isFinite(invoice.pendingProofAmount) &&
    invoice.pendingProofAmount >= invoice.remainingAmount
  ) {
    return 'PENDING_FULL_CONFIRMATION';
  }

  return 'PAYABLE';
}

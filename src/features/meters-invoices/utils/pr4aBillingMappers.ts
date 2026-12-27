import type {
  DebtSummaryDTO,
  PaymentProofStatus,
} from '@/features/invoice-payments-debts/types';

import type {
  InvoiceDetailDTO,
  InvoiceDTO,
  InvoiceStatus,
  InvoiceType,
} from '../types';

export type ContractViewerRole = 'LANDLORD' | 'PRIMARY_TENANT' | 'CO_RESIDENT' | 'NONE';

export interface InvoiceViewerInput {
  id: string;
  role: string;
}

export interface ContractForViewerRole {
  tenantId: string;
  landlordId?: string | null;
  residents?: ReadonlyArray<{ id: string; role: 'PRIMARY_TENANT' | 'CO_RESIDENT' }>;
}

export function resolveInvoiceViewerRole(
  user: InvoiceViewerInput | null | undefined,
  contract: ContractForViewerRole | null | undefined,
): ContractViewerRole {
  if (!user || !contract) return 'NONE';
  if (user.id === contract.tenantId) return 'PRIMARY_TENANT';
  if (contract.residents?.some((r) => r.id === user.id && r.role === 'CO_RESIDENT')) {
    return 'CO_RESIDENT';
  }
  if (user.role.toUpperCase() === 'LANDLORD') {
    if (contract.landlordId && contract.landlordId !== user.id) return 'NONE';
    return 'LANDLORD';
  }
  return 'NONE';
}

const INVOICE_STATUS_LABELS: Readonly<Record<InvoiceStatus, string>> = {
  DRAFT: 'Bản nháp',
  ISSUED: 'Chờ thanh toán',
  PARTIALLY_PAID: 'Đã trả một phần',
  PAID: 'Đã thanh toán',
  OVERDUE: 'Quá hạn',
  CANCELLED: 'Đã hủy',
};

const INVOICE_TYPE_LABELS: Readonly<Record<InvoiceType, string>> = {
  MONTHLY: 'Hàng tháng',
  ADJUSTMENT: 'Điều chỉnh',
  LIQUIDATION: 'Thanh lý',
};

const PAYMENT_PROOF_STATUS_LABELS: Readonly<Record<PaymentProofStatus, string>> = {
  PENDING: 'Chờ đối soát',
  CONFIRMED: 'Đã xác nhận',
  REJECTED: 'Đã từ chối',
};

const PAYABLE_STATUSES: ReadonlySet<InvoiceStatus> = new Set([
  'ISSUED',
  'PARTIALLY_PAID',
  'OVERDUE',
]);

const AMOUNT_INPUT_REGEX = /^[0-9]{1,12}(\.[0-9]{1,2})?$/;

export interface InvoiceBreakdown {
  baseAmount: number;
  oldDebt: number;
  lateFee: number;
  totalWithLateFee: number;
  paidAmount: number;
  remainingAmount: number;
}

export type DebtBadgeState = 'BAD_DEBT' | 'OVERDUE' | 'PARTIALLY_PAID' | 'ISSUED';

export function getInvoiceStatusLabelVi(status: InvoiceStatus): string {
  return INVOICE_STATUS_LABELS[status] ?? status;
}

export function getInvoiceTypeLabelVi(type: InvoiceType): string {
  return INVOICE_TYPE_LABELS[type] ?? type;
}

export function getPaymentProofStatusLabelVi(status: PaymentProofStatus): string {
  return PAYMENT_PROOF_STATUS_LABELS[status] ?? status;
}

export function computeInvoiceBreakdown(
  invoice: Pick<InvoiceDTO, 'baseAmount' | 'oldDebt' | 'lateFee' | 'paidAmount' | 'totalAmount'> & {
    status?: InvoiceStatus;
  },
): InvoiceBreakdown {
  const baseAmount = Number(invoice.baseAmount || 0);
  const oldDebt = Number(invoice.oldDebt || 0);
  const lateFee = Math.max(0, Number(invoice.lateFee || 0));
  const paidAmount = Math.max(0, Number(invoice.paidAmount || 0));
  const totalWithLateFee = Number((Number(invoice.totalAmount || 0) + lateFee).toFixed(2));
  const isClosed = invoice.status === 'CANCELLED' || invoice.status === 'PAID';
  const remainingAmount = isClosed
    ? 0
    : Math.max(0, Number((totalWithLateFee - paidAmount).toFixed(2)));

  return {
    baseAmount,
    oldDebt,
    lateFee,
    totalWithLateFee,
    paidAmount,
    remainingAmount,
  };
}

export function canSubmitInvoicePaymentProof(
  invoice: Pick<InvoiceDetailDTO, 'status' | 'remainingAmount'> & {
    paymentProofs: ReadonlyArray<{ status: PaymentProofStatus | string }>;
  },
  viewerRole: ContractViewerRole | 'NONE' | undefined,
): boolean {
  if (viewerRole !== 'PRIMARY_TENANT') return false;
  if (!PAYABLE_STATUSES.has(invoice.status)) return false;
  if (invoice.remainingAmount <= 0) return false;
  if (invoice.paymentProofs.some((proof) => proof.status === 'PENDING')) return false;
  return true;
}

export function validatePartialProofAmount(
  raw: string,
  remainingAmount: number,
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Vui lòng nhập số tiền đã chuyển.';
  }
  if (!AMOUNT_INPUT_REGEX.test(trimmed)) {
    return 'Số tiền phải là số dương với tối đa 2 chữ số thập phân.';
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0) {
    return 'Số tiền đã chuyển phải lớn hơn 0.';
  }
  const maxAllowed = Number(Math.max(0, remainingAmount).toFixed(2));
  if (value > maxAllowed) {
    return `Số tiền không được vượt quá số dư còn lại (${maxAllowed.toLocaleString('vi-VN')}đ).`;
  }
  return null;
}

export function formatBillingMonthVi(value: string | null | undefined): string {
  if (!value) return '—';
  const match = /^(\d{4})-(\d{2})/.exec(value.trim());
  if (!match) return value;
  return `${match[2]}/${match[1]}`;
}

export function getDebtBadgeState(
  debt: Pick<DebtSummaryDTO, 'status' | 'isBadDebtEligible' | 'overdueDays'>,
): DebtBadgeState {
  if (debt.isBadDebtEligible) return 'BAD_DEBT';
  if (debt.status === 'OVERDUE' || debt.overdueDays > 0) return 'OVERDUE';
  if (debt.status === 'PARTIALLY_PAID') return 'PARTIALLY_PAID';
  return 'ISSUED';
}

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

export function formatVnDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatVnDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

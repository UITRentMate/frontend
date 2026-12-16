import type {
  InvoiceDetail,
  InvoicePaymentActionState,
  InvoicePaymentProofItem,
  WaterViolationLevel,
} from '../types';

export function clampWaterViolationLevel(streak: number): WaterViolationLevel {
  if (!Number.isFinite(streak) || streak <= 0) return 0;
  const normalized = Math.floor(streak);
  if (normalized === 1) return 1;
  if (normalized === 2) return 2;
  return 3;
}

export function hasPendingFullPaymentProof(
  proofs: readonly InvoicePaymentProofItem[],
  remainingAmount: number
): boolean {
  if (!Number.isFinite(remainingAmount) || remainingAmount <= 0) return false;
  return proofs.some(
    (proof) =>
      proof.status === 'PENDING' &&
      Number.isFinite(proof.amountReported) &&
      proof.amountReported >= remainingAmount
  );
}

export function getInvoicePaymentActionState(
  invoice: Pick<InvoiceDetail, 'viewerRole' | 'status' | 'remainingAmount' | 'paymentProofs'>
): InvoicePaymentActionState {
  if (invoice.status === 'PAID' || invoice.remainingAmount <= 0) {
    return {
      canPay: false,
      buttonLabel: 'Thanh toán hóa đơn',
      disabledReason: 'Hóa đơn đã được chủ trọ xác nhận thanh toán đầy đủ.',
    };
  }

  if (invoice.status === 'CANCELLED') {
    return {
      canPay: false,
      buttonLabel: 'Thanh toán hóa đơn',
      disabledReason: 'Hóa đơn đã hủy, không phát sinh nghĩa vụ thanh toán.',
    };
  }

  if (invoice.viewerRole !== 'PRIMARY_TENANT') {
    return {
      canPay: false,
      buttonLabel: 'Thanh toán hóa đơn',
      disabledReason:
        'Bạn đang xem với vai trò Người ở cùng. Chỉ Chủ hợp đồng mới thực hiện giao dịch thanh toán.',
    };
  }

  if (hasPendingFullPaymentProof(invoice.paymentProofs, invoice.remainingAmount)) {
    return {
      canPay: false,
      buttonLabel: 'Thanh toán hóa đơn',
      disabledReason: 'Đang có giao dịch chờ chủ trọ đối soát cho toàn bộ số dư còn lại.',
    };
  }

  return {
    canPay: true,
    buttonLabel: 'Thanh toán hóa đơn',
    disabledReason: null,
  };
}

export function formatPaymentStatusBoxSummary(
  invoice: Pick<InvoiceDetail, 'status' | 'dueDate' | 'completedDate'>
): string {
  const safeDueDate = invoice.dueDate?.trim() || 'Đang cập nhật';

  if (invoice.status === 'OVERDUE') {
    return `Quá hạn (Hạn chót: ${safeDueDate})`;
  }
  if (invoice.status === 'PARTIALLY_PAID') {
    return `Đã thanh toán một phần (Hạn chót: ${safeDueDate})`;
  }
  if (invoice.status === 'ISSUED') {
    return `Chưa thanh toán (Hạn chót: ${safeDueDate})`;
  }
  if (invoice.status === 'PAID') {
    const doneDate = invoice.completedDate?.trim() || safeDueDate;
    return `Đã thanh toán đủ (Hoàn tất: ${doneDate})`;
  }
  return 'Đã hủy hóa đơn';
}

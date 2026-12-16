import { ENDPOINTS } from '@/api/endpoints';
import apiClient from '@/lib/apiClient';
import type { ApiResponse } from '@/types/api.types';

import { MOCK_PAYMENT_HISTORY_RECORDS } from '../services/mockData';
import { parseSubmittedAtParts } from '../utils/validation';
import type { PaymentHistoryRecord, PaymentHistoryStatus } from '../types';

const useMock =
  import.meta.env.DEV &&
  (import.meta.env.VITE_PAYMENT_HISTORY_MOCK === 'true' ||
    (import.meta.env.VITE_PAYMENT_HISTORY_MOCK !== 'false' &&
      (import.meta.env.VITE_INVOICE_PAYMENT_MOCK === 'true' ||
        import.meta.env.VITE_INVOICE_DETAIL_MOCK === 'true' ||
        import.meta.env.VITE_INVOICES_MOCK === 'true')));

interface RawInvoiceSummaryItem {
  id: string;
  invoiceCode: string;
  billingMonth: string;
  contractCode: string;
  roomCode?: string;
  roomShortLabel?: string;
  roomTitle?: string;
}

interface RawPaymentProofPayload {
  id: string;
  installmentLabel?: string;
  description?: string;
  amountReported: number;
  confirmedAmount?: number | null;
  status: PaymentHistoryStatus;
  submittedAt: string;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractInvoicesArray(payload: unknown): RawInvoiceSummaryItem[] {
  if (Array.isArray(payload)) {
    return payload.filter(isObjectRecord) as unknown as RawInvoiceSummaryItem[];
  }
  if (isObjectRecord(payload) && Array.isArray(payload.items)) {
    return payload.items.filter(isObjectRecord) as unknown as RawInvoiceSummaryItem[];
  }
  throw new Error('Không nhận được danh sách hóa đơn hợp lệ để tổng hợp lịch sử thanh toán.');
}

function extractProofsArray(payload: unknown): RawPaymentProofPayload[] {
  if (Array.isArray(payload)) {
    return payload.filter(isObjectRecord) as unknown as RawPaymentProofPayload[];
  }
  if (isObjectRecord(payload) && Array.isArray(payload.items)) {
    return payload.items.filter(isObjectRecord) as unknown as RawPaymentProofPayload[];
  }
  throw new Error('Không nhận được danh sách chứng từ thanh toán hợp lệ từ máy chủ.');
}

function deriveRoomCode(invoice: RawInvoiceSummaryItem): string {
  if (typeof invoice.roomCode === 'string' && invoice.roomCode.trim()) {
    return invoice.roomCode.trim();
  }
  if (typeof invoice.roomShortLabel === 'string' && invoice.roomShortLabel.trim()) {
    return invoice.roomShortLabel.replace(/^Phòng\s+/i, '').trim();
  }
  return invoice.roomTitle?.trim() || 'Đang cập nhật';
}

export const paymentHistoryApi = {
  async getPaymentHistory(): Promise<PaymentHistoryRecord[]> {
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return [...MOCK_PAYMENT_HISTORY_RECORDS];
    }

    const invoicesResponse = await apiClient.get<ApiResponse<unknown>>(ENDPOINTS.INVOICES.LIST, {
      params: { page: 1, limit: 50 },
    });
    if (
      invoicesResponse.data?.data === undefined ||
      invoicesResponse.data?.data === null
    ) {
      throw new Error('Không tìm thấy dữ liệu lịch sử thanh toán hợp lệ từ máy chủ.');
    }

    const invoices = extractInvoicesArray(invoicesResponse.data.data);
    if (invoices.length === 0) {
      return [];
    }

    const proofsPerInvoice = await Promise.all(
      invoices.map(async (invoice) => {
        const proofsRes = await apiClient.get<ApiResponse<unknown>>(
          ENDPOINTS.INVOICES.PAYMENT_PROOFS(invoice.id)
        );
        if (proofsRes.data?.data === undefined || proofsRes.data?.data === null) {
          throw new Error('Không nhận được dữ liệu chứng từ đối soát hợp lệ từ máy chủ.');
        }

        const proofs = extractProofsArray(proofsRes.data.data);
        const roomCode = deriveRoomCode(invoice);

        return proofs.map<PaymentHistoryRecord>((proof) => {
          const parts = parseSubmittedAtParts(String(proof.submittedAt || ''));
          const status: PaymentHistoryStatus =
            proof.status === 'CONFIRMED' || proof.status === 'REJECTED'
              ? proof.status
              : 'PENDING';

          return {
            id: String(proof.id),
            invoiceId: String(invoice.id),
            invoiceCode: String(invoice.invoiceCode),
            billingMonth: String(invoice.billingMonth),
            roomCode,
            contractCode: String(invoice.contractCode),
            submittedDate: parts.date,
            submittedTime: parts.time,
            submittedSortKey: parts.sortKey,
            reviewedAt: typeof proof.reviewedAt === 'string' ? proof.reviewedAt : null,
            amountReported: Number(proof.amountReported) || 0,
            confirmedAmount:
              typeof proof.confirmedAmount === 'number' ? proof.confirmedAmount : null,
            status,
            description:
              proof.installmentLabel?.trim() ||
              proof.description?.trim() ||
              (status === 'PENDING'
                ? 'Người thuê đã chuyển khoản ngoài & báo Zalo'
                : 'Thanh toán hóa đơn'),
            isExternalTransferNote: status === 'PENDING',
            rejectionReason:
              typeof proof.rejectionReason === 'string' ? proof.rejectionReason : null,
          };
        });
      })
    );

    return proofsPerInvoice
      .flat()
      .sort((a, b) => b.submittedSortKey.localeCompare(a.submittedSortKey));
  },
};

export default paymentHistoryApi;

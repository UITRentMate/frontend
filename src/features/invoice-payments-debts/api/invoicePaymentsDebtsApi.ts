import { ENDPOINTS } from '@/api/endpoints';
import { MULTIPART_UPLOAD_TIMEOUT_MS, apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  mapContractApiError,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  ConfirmPaymentProofPayload,
  ConfirmPaymentProofResponse,
  DebtsListQueryParams,
  DebtSummaryDTO,
  FlatPaymentProofsQueryParams,
  InvoicePaymentProofDTO,
  ListPaymentProofsResponse,
  PaginatedDebtsResponse,
  PaginatedPaymentProofsResponse,
  RejectPaymentProofPayload,
  RemindDebtResponse,
  SubmitPaymentProofPayload,
} from '../types';
import {
  buildDebtsListParams,
  validateConfirmPaymentProofPayload,
  validateRejectPaymentProofPayload,
  validateSubmitPaymentProofPayload,
} from '../utils/validation';

const PAYMENT_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_INVOICE_STATUS:
    'Trạng thái hóa đơn hiện tại không cho phép thực hiện thao tác thanh toán.',
  PENDING_PAYMENT_PROOF_EXISTS:
    'Hóa đơn đang có một chứng từ thanh toán chờ chủ trọ xác nhận.',
  INVALID_PAYMENT_PROOF_STATUS:
    'Chứng từ thanh toán không còn ở trạng thái chờ đối soát.',
  FILE_TOO_LARGE: 'Dung lượng ảnh chứng từ không được vượt quá 5MB.',
  CLOUDINARY_UPLOAD_FAILED: 'Tải ảnh chứng từ lên thất bại. Vui lòng thử lại.',
  VALIDATION_ERROR: 'Dữ liệu thanh toán hoặc công nợ không hợp lệ.',
};

export const invoicePaymentsDebtsApi = {
  async submitPaymentProof(
    invoiceId: string,
    payload: SubmitPaymentProofPayload,
  ): Promise<InvoicePaymentProofDTO> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    const err = validateSubmitPaymentProofPayload(payload);
    if (err) throw new Error(err);

    const formData = new FormData();
    formData.append('amountReported', payload.amountReported.trim());
    formData.append('proof', payload.proof);

    try {
      const response = await apiClient.post<InvoicePaymentProofDTO>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.PAYMENT_PROOFS(id),
        formData,
        {
          headers: { 'Content-Type': undefined },
          timeout: MULTIPART_UPLOAD_TIMEOUT_MS,
        },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể nộp chứng từ thanh toán.',
      );
    }
  },

  async listPaymentProofs(
    invoiceId: string,
    signal?: AbortSignal,
  ): Promise<ListPaymentProofsResponse> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    try {
      const response = await apiClient.get<ListPaymentProofsResponse>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.PAYMENT_PROOFS(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể tải lịch sử chứng từ thanh toán.',
      );
    }
  },

  async confirmPaymentProof(
    proofId: string,
    payload?: ConfirmPaymentProofPayload,
  ): Promise<ConfirmPaymentProofResponse> {
    const id = assertUuid(proofId, 'Mã chứng từ');
    const err = validateConfirmPaymentProofPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<ConfirmPaymentProofResponse>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.CONFIRM_PROOF(id),
        payload ?? {},
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể xác nhận chứng từ thanh toán.',
      );
    }
  },

  async rejectPaymentProof(
    proofId: string,
    payload: RejectPaymentProofPayload,
  ): Promise<InvoicePaymentProofDTO> {
    const id = assertUuid(proofId, 'Mã chứng từ');
    const err = validateRejectPaymentProofPayload(payload);
    if (err) throw new Error(err);
    try {
      const response = await apiClient.patch<InvoicePaymentProofDTO>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.REJECT_PROOF(id),
        { rejectionReason: payload.rejectionReason.trim() },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể từ chối chứng từ thanh toán.',
      );
    }
  },

  async listDebts(
    params?: DebtsListQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedDebtsResponse> {
    const query = buildDebtsListParams(params);
    try {
      const response = await apiClient.get<PaginatedDebtsResponse>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.DEBTS_LIST,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể tải danh sách công nợ.',
      );
    }
  },

  async listAllPaymentProofs(
    params?: FlatPaymentProofsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedPaymentProofsResponse> {
    const pageErr = validatePagination(params?.page, params?.pageSize);
    if (pageErr) {
      throw new Error(pageErr);
    }
    const query: FlatPaymentProofsQueryParams = {};
    if (params?.status) query.status = params.status;
    if (params?.invoiceId) query.invoiceId = assertUuid(params.invoiceId, 'Mã hóa đơn');
    if (params?.page !== undefined) query.page = params.page;
    if (params?.pageSize !== undefined) query.pageSize = params.pageSize;
    try {
      const response = await apiClient.get<PaginatedPaymentProofsResponse>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.FLAT_PAYMENT_PROOFS,
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể tải lịch sử chứng từ thanh toán.',
      );
    }
  },

  async remindDebt(invoiceId: string): Promise<RemindDebtResponse> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    try {
      const response = await apiClient.post<RemindDebtResponse>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.REMIND_DEBT(id),
      );
      return response.data;
    } catch (error) {
      const retryErr = error as {
        code?: string;
        retryAfterSeconds?: number;
      };
      if (
        retryErr?.code === 'RATE_LIMITED' &&
        typeof retryErr.retryAfterSeconds === 'number'
      ) {
        const minutes = Math.max(1, Math.ceil(retryErr.retryAfterSeconds / 60));
        const dynamicMessage = `Bạn vừa gửi nhắc thanh toán gần đây. Vui lòng thử lại sau ${minutes} phút.`;
        throw mapContractApiError(
          error,
          { ...PAYMENT_ERROR_MESSAGES, RATE_LIMITED: dynamicMessage },
          dynamicMessage,
        );
      }
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể gửi nhắc thanh toán hóa đơn.',
      );
    }
  },

  async getDebtDetail(
    invoiceId: string,
    signal?: AbortSignal,
  ): Promise<DebtSummaryDTO> {
    const id = assertUuid(invoiceId, 'Mã hóa đơn');
    try {
      const response = await apiClient.get<DebtSummaryDTO>(
        ENDPOINTS.INVOICE_PAYMENTS_DEBTS.DEBT_DETAIL(id),
        { signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        PAYMENT_ERROR_MESSAGES,
        'Không thể tải chi tiết công nợ.',
      );
    }
  },
};

export default invoicePaymentsDebtsApi;

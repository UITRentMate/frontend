import {
  validateImageUploadFile,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  ConfirmPaymentProofPayload,
  DebtsListQueryParams,
  RejectPaymentProofPayload,
} from '../types';

const AMOUNT_REPORTED_REGEX = /^[0-9]{1,12}(\.[0-9]{1,2})?$/;
const ZERO_AMOUNT_REGEX = /^0+(\.0+)?$/;
const MAX_CONFIRMED_AMOUNT = 999_999_999_999.99;

export function validateSubmitPaymentProofPayload(payload: {
  amountReported: string;
  proof: { type: string; size: number } | null | undefined;
}): string | null {
  const amount = payload.amountReported.trim();
  if (!AMOUNT_REPORTED_REGEX.test(amount) || ZERO_AMOUNT_REGEX.test(amount)) {
    return 'Số tiền thanh toán phải là số dương với tối đa 2 chữ số thập phân.';
  }
  return validateImageUploadFile(payload.proof, 'Ảnh chứng từ thanh toán');
}

export function validateConfirmPaymentProofPayload(
  payload?: ConfirmPaymentProofPayload,
): string | null {
  if (!payload || payload.confirmedAmount === undefined) return null;
  if (
    !Number.isFinite(payload.confirmedAmount) ||
    payload.confirmedAmount < 0.01 ||
    payload.confirmedAmount > MAX_CONFIRMED_AMOUNT ||
    !/^\d+(\.\d{1,2})?$/.test(String(payload.confirmedAmount))
  ) {
    return 'Số tiền xác nhận phải từ 0.01 đến 999,999,999,999.99 (tối đa 2 chữ số thập phân).';
  }
  return null;
}

export function validateRejectPaymentProofPayload(
  payload: RejectPaymentProofPayload,
): string | null {
  const reason = payload.rejectionReason.trim();
  if (reason.length < 5 || reason.length > 500) {
    return 'Lý do từ chối chứng từ phải từ 5 đến 500 ký tự.';
  }
  return null;
}

export function buildDebtsListParams(
  params: DebtsListQueryParams = {},
): DebtsListQueryParams {
  const err = validatePagination(params.page, params.pageSize);
  if (err) throw new Error(err);

  const query: DebtsListQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.page !== undefined) query.page = params.page;
  if (params.pageSize !== undefined) query.pageSize = params.pageSize;
  return query;
}

import {
  isValidHttpUrl,
  isValidIsoDate,
  validateImageUploadFile,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  AdminBadDebtsQueryParams,
  CreateTerminationNoticePayload,
  DisputeLiquidationPayload,
  LiquidationInputPayload,
} from '../types';

const MAX_REASON_LENGTH = 1000;
const MAX_BAD_DEBTS_PAGE_SIZE = 100;

export function validateTerminationNoticePayload(
  payload: CreateTerminationNoticePayload,
): string | null {
  if (!isValidIsoDate(payload.plannedMoveout)) {
    return 'Ngày dự kiến trả phòng phải đúng định dạng YYYY-MM-DD.';
  }
  if (payload.reason !== undefined) {
    const trimmed = payload.reason.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_REASON_LENGTH) {
      return `Lý do trả phòng phải từ 1 đến ${MAX_REASON_LENGTH} ký tự.`;
    }
  }
  return null;
}

export function validateLiquidationInput(
  payload: LiquidationInputPayload,
): string | null {
  if (!isValidIsoDate(payload.actualMoveout)) {
    return 'Ngày trả phòng thực tế phải đúng định dạng YYYY-MM-DD.';
  }
  if (!Number.isFinite(payload.finalElectricity) || payload.finalElectricity < 0 || payload.finalElectricity > 999_999_999) {
    return 'Chỉ số điện cuối kỳ phải từ 0 đến 999.999.999.';
  }
  if (!Number.isFinite(payload.finalWater) || payload.finalWater < 0 || payload.finalWater > 999_999_999) {
    return 'Chỉ số nước cuối kỳ phải từ 0 đến 999.999.999.';
  }
  if (!isValidHttpUrl(payload.finalElectricPhotoUrl)) {
    return 'URL ảnh công tơ điện cuối kỳ không hợp lệ.';
  }
  if (!isValidHttpUrl(payload.finalWaterPhotoUrl)) {
    return 'URL ảnh công tơ nước cuối kỳ không hợp lệ.';
  }
  if (
    payload.targetRoomStatus !== undefined &&
    payload.targetRoomStatus !== 'VACANT' &&
    payload.targetRoomStatus !== 'MAINTENANCE'
  ) {
    return 'Trạng thái phòng sau thanh lý chỉ chấp nhận Đang trống hoặc Bảo trì.';
  }
  if (payload.deductions) {
    if (payload.deductions.length > 50) {
      return 'Chỉ được thêm tối đa 50 khoản khấu trừ.';
    }
    for (const item of payload.deductions) {
      const desc = item.description.trim();
      if (desc.length < 3 || desc.length > 500) {
        return 'Mô tả khoản khấu trừ phải từ 3 đến 500 ký tự.';
      }
      if (!Number.isFinite(item.amount) || item.amount <= 0 || item.amount > 999_999_999_999.99) {
        return 'Số tiền khấu trừ phải lớn hơn 0 và không vượt quá 999.999.999.999,99 đ.';
      }
      if (!isValidHttpUrl(item.evidenceUrl)) {
        return 'URL bằng chứng khấu trừ không hợp lệ.';
      }
    }
  }
  return null;
}

export function validateDisputePayload(
  payload: DisputeLiquidationPayload,
): string | null {
  const reason = payload.disputeReason.trim();
  if (reason.length < 10 || reason.length > MAX_REASON_LENGTH) {
    return `Lý do tranh chấp phải từ 10 đến ${MAX_REASON_LENGTH} ký tự.`;
  }
  if (
    payload.disputeEvidenceUrl !== undefined &&
    !isValidHttpUrl(payload.disputeEvidenceUrl)
  ) {
    return 'URL bằng chứng tranh chấp không hợp lệ.';
  }
  return null;
}

export function validateUnilateralLiquidationPayload(payload: {
  unilateralReason: string;
  targetRoomStatus?: 'VACANT' | 'MAINTENANCE';
  inspectionPhoto: { type: string; size: number } | null | undefined;
}): string | null {
  const reason = payload.unilateralReason.trim();
  if (reason.length < 10 || reason.length > MAX_REASON_LENGTH) {
    return `Lý do đơn phương thanh lý phải từ 10 đến ${MAX_REASON_LENGTH} ký tự.`;
  }
  if (
    payload.targetRoomStatus !== undefined &&
    payload.targetRoomStatus !== 'VACANT' &&
    payload.targetRoomStatus !== 'MAINTENANCE'
  ) {
    return 'Trạng thái phòng sau thanh lý chỉ chấp nhận Đang trống hoặc Bảo trì.';
  }
  return validateImageUploadFile(payload.inspectionPhoto, 'Ảnh kiểm tra hiện trạng phòng');
}

export function buildAdminBadDebtsParams(
  params: AdminBadDebtsQueryParams = {},
): AdminBadDebtsQueryParams {
  const err = validatePagination(params.page, params.pageSize, MAX_BAD_DEBTS_PAGE_SIZE);
  if (err) throw new Error(err);

  const query: AdminBadDebtsQueryParams = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.pageSize !== undefined) query.pageSize = params.pageSize;
  return query;
}

import { isValidIsoDate } from '@/utils/contractValidators';

import type {
  CreateContractRenewalPayload,
  RespondContractRenewalPayload,
} from '../types';

const MAX_NOTE_LENGTH = 1000;
const MAX_PROPOSED_RENT = 999_999_999_999.99;

export function validateCreateRenewalPayload(
  payload: CreateContractRenewalPayload,
): string | null {
  if (!isValidIsoDate(payload.proposedEndDate)) {
    return 'Ngày kết thúc đề xuất phải đúng định dạng YYYY-MM-DD.';
  }
  if (
    payload.proposedRent !== undefined &&
    (!Number.isFinite(payload.proposedRent) ||
      payload.proposedRent < 0.01 ||
      payload.proposedRent > MAX_PROPOSED_RENT)
  ) {
    return 'Giá thuê đề xuất phải lớn hơn 0 và nằm trong phạm vi hợp lệ.';
  }
  if (payload.note !== undefined) {
    const trimmed = payload.note.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_NOTE_LENGTH) {
      return `Ghi chú gia hạn phải từ 1 đến ${MAX_NOTE_LENGTH} ký tự.`;
    }
  }
  return null;
}

export function validateRespondRenewalPayload(
  payload: RespondContractRenewalPayload,
): string | null {
  if (payload.decision !== 'ACCEPTED' && payload.decision !== 'REJECTED') {
    return 'Quyết định phản hồi chỉ chấp nhận ACCEPTED hoặc REJECTED.';
  }
  if (payload.responseNote !== undefined) {
    const trimmed = payload.responseNote.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_NOTE_LENGTH) {
      return `Ghi chú phản hồi phải từ 1 đến ${MAX_NOTE_LENGTH} ký tự.`;
    }
  }
  return null;
}

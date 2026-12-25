import {
  isValidIsoDateTimeWithOffset,
  isValidUuidV4,
  isValidVnPhone,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  CreateViewingAppointmentRequest,
  ViewingAppointmentsQueryParams,
} from '../types';

const MIN_SLOT_GAP_MS = 30 * 60 * 1000;
const MAX_NOTE_LENGTH = 500;
const MAX_REASON_LENGTH = 500;

export function validateCreateViewingAppointment(
  payload: CreateViewingAppointmentRequest,
): string | null {
  if (!isValidUuidV4(payload.roomId)) {
    return 'Mã phòng không đúng định dạng UUID v4.';
  }

  if (payload.proposedSlots.length < 1 || payload.proposedSlots.length > 3) {
    return 'Phải đề xuất từ 1 đến 3 khung giờ xem phòng.';
  }

  const timestamps: number[] = [];
  const now = Date.now();
  for (const slot of payload.proposedSlots) {
    if (!isValidIsoDateTimeWithOffset(slot)) {
      return 'Mỗi khung giờ đề xuất phải theo định dạng ISO 8601 có múi giờ.';
    }
    const ms = Date.parse(slot);
    if (ms <= now) {
      return 'Khung giờ xem phòng phải nằm trong tương lai.';
    }
    timestamps.push(ms);
  }

  timestamps.sort((a, b) => a - b);
  for (let i = 1; i < timestamps.length; i += 1) {
    if (timestamps[i] - timestamps[i - 1] < MIN_SLOT_GAP_MS) {
      return 'Các khung giờ đề xuất phải cách nhau tối thiểu 30 phút.';
    }
  }

  if (payload.contactPhone !== undefined && !isValidVnPhone(payload.contactPhone)) {
    return 'Số điện thoại liên hệ phải gồm 10 chữ số bắt đầu bằng 0.';
  }

  if (payload.note !== undefined && payload.note.length > MAX_NOTE_LENGTH) {
    return `Ghi chú không được vượt quá ${MAX_NOTE_LENGTH} ký tự.`;
  }

  return null;
}

export function validateViewingReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length === 0) {
    return 'Vui lòng nhập lý do.';
  }
  if (trimmed.length > MAX_REASON_LENGTH) {
    return `Lý do không được vượt quá ${MAX_REASON_LENGTH} ký tự.`;
  }
  return null;
}

export function buildViewingAppointmentsParams(
  params: ViewingAppointmentsQueryParams = {},
): ViewingAppointmentsQueryParams {
  const paginationError = validatePagination(params.page, params.pageSize);
  if (paginationError) {
    throw new Error(paginationError);
  }

  const query: ViewingAppointmentsQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.roomId) {
    if (!isValidUuidV4(params.roomId)) {
      throw new Error('Mã phòng không đúng định dạng UUID v4.');
    }
    query.roomId = params.roomId.trim();
  }
  if (params.fromDate) query.fromDate = params.fromDate;
  if (params.toDate) query.toDate = params.toDate;
  if (params.page !== undefined) query.page = params.page;
  if (params.pageSize !== undefined) query.pageSize = params.pageSize;
  return query;
}

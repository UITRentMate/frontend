import type {
  ContractConfirmationStatus,
  ContractConfirmationViewerRole,
} from '../types';

export const REVISION_NOTE_MIN_LENGTH = 5;
export const REVISION_NOTE_MAX_LENGTH = 1000;

export function canActOnContractConfirmation(
  viewerRole: ContractConfirmationViewerRole,
  status: ContractConfirmationStatus
): boolean {
  return viewerRole === 'PRIMARY_TENANT' && status === 'PENDING_TENANT_CONFIRMATION';
}

export function validateContractConfirmationCheck(isConfirmed: boolean): string | null {
  if (!isConfirmed) {
    return 'Vui lòng tích xác nhận bạn đã kiểm tra thông tin hợp đồng và chỉ số ban đầu.';
  }
  return null;
}

export function validateContractRevisionNote(note: string): string | null {
  const trimmed = note.trim();
  if (!trimmed) {
    return 'Vui lòng nhập nội dung thông tin chưa chính xác cần chủ trọ chỉnh sửa.';
  }
  if (trimmed.length < REVISION_NOTE_MIN_LENGTH) {
    return `Nội dung phản hồi cần tối thiểu ${REVISION_NOTE_MIN_LENGTH} ký tự để chủ trọ dễ dàng đối chiếu.`;
  }
  if (trimmed.length > REVISION_NOTE_MAX_LENGTH) {
    return `Nội dung phản hồi không được vượt quá ${REVISION_NOTE_MAX_LENGTH} ký tự.`;
  }
  return null;
}

export function formatOccupantCountLabel(count: number): string {
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 1;
  const padded = safeCount < 10 ? `0${safeCount}` : String(safeCount);
  return `${padded} người`;
}

export function formatConfirmationMeterReading(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Chưa ghi nhận';
  if (!Number.isFinite(value) || value < 0) return '0';
  return new Intl.NumberFormat('vi-VN').format(value);
}

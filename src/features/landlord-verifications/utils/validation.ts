export const ALLOWED_VERIFICATION_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_VERIFICATION_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
export const MIN_REJECTION_REASON_LENGTH = 10;
export const MAX_REJECTION_REASON_LENGTH = 1000;

export function validateVerificationFile(
  file: { type: string; size: number } | null | undefined,
  label: string,
): string | null {
  if (!file) {
    return `Vui lòng tải lên ${label}.`;
  }
  if (
    !ALLOWED_VERIFICATION_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_VERIFICATION_IMAGE_TYPES)[number],
    )
  ) {
    return `${label} chỉ hỗ trợ định dạng JPEG, PNG hoặc WebP.`;
  }
  if (file.size <= 0) {
    return `${label} không hợp lệ hoặc bị rỗng.`;
  }
  if (file.size > MAX_VERIFICATION_IMAGE_BYTES) {
    return `${label} vượt quá giới hạn tối đa 5MB.`;
  }
  return null;
}

export function validateRejectReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length < MIN_REJECTION_REASON_LENGTH) {
    return `Lý do từ chối phải có ít nhất ${MIN_REJECTION_REASON_LENGTH} ký tự.`;
  }
  if (trimmed.length > MAX_REJECTION_REASON_LENGTH) {
    return `Lý do từ chối không được vượt quá ${MAX_REJECTION_REASON_LENGTH} ký tự.`;
  }
  return null;
}

export function validateKycConsent(accepted: boolean): string | null {
  if (!accepted) {
    return 'Vui lòng đồng ý với Chính sách bảo mật trước khi gửi hồ sơ xác minh';
  }
  return null;
}

import type { BatchUploadResponse } from '../types';

export const ALLOWED_MEDIA_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_MEDIA_FILE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_ROOM_IMAGES_PER_REQUEST = 10;

export function validateMediaImageFile(
  file: { type: string; size: number } | null | undefined,
  label: string,
): string | null {
  if (!file) {
    return `Vui lòng chọn ${label}.`;
  }
  if (
    !ALLOWED_MEDIA_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_MEDIA_MIME_TYPES)[number],
    )
  ) {
    return `${label} chỉ hỗ trợ định dạng JPEG, PNG hoặc WebP.`;
  }
  if (file.size <= 0) {
    return `${label} không hợp lệ hoặc bị rỗng.`;
  }
  if (file.size > MAX_MEDIA_FILE_BYTES) {
    return `${label} vượt quá giới hạn tối đa 5MB.`;
  }
  return null;
}

export function validateRoomImageBatch(
  files: ReadonlyArray<{ type: string; size: number; name?: string }>,
): string | null {
  if (!files || files.length === 0) {
    return 'Vui lòng chọn ít nhất 1 ảnh phòng trọ để tải lên.';
  }
  if (files.length > MAX_ROOM_IMAGES_PER_REQUEST) {
    return `Mỗi lần tải lên tối đa ${MAX_ROOM_IMAGES_PER_REQUEST} ảnh phòng trọ.`;
  }
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const label = file.name ? `Ảnh "${file.name}"` : `Ảnh thứ ${i + 1}`;
    const err = validateMediaImageFile(file, label);
    if (err) return err;
  }
  return null;
}

export function isBatchUploadResponse(
  payload: unknown,
): payload is BatchUploadResponse {
  if (typeof payload !== 'object' || payload === null) return false;
  const candidate = payload as Record<string, unknown>;
  return (
    typeof candidate.success === 'boolean' &&
    typeof candidate.summary === 'object' &&
    candidate.summary !== null &&
    Array.isArray(candidate.uploaded) &&
    Array.isArray(candidate.failed)
  );
}

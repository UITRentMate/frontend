import type { ApiError } from '@/types';

const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const UUID_V4_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
const ROOMMATE_GROUP_CODE_REGEX = /^[A-Z0-9]{8}$/;

const MAX_PAGE_SIZE = 50;
export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MiB
export const ALLOWED_UPLOAD_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function isValidUuidV4(value: string): boolean {
  return UUID_V4_REGEX.test(value.trim());
}

export function assertUuid(id: string, label: string): string {
  const trimmed = id.trim();
  if (!isValidUuid(trimmed)) {
    throw new Error(`${label} không đúng định dạng UUID.`);
  }
  return trimmed;
}

export function assertUuidV4(id: string, label: string): string {
  const trimmed = id.trim();
  if (!isValidUuidV4(trimmed)) {
    throw new Error(`${label} không đúng định dạng UUID v4.`);
  }
  return trimmed;
}

export function normalizeUuidId(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidRoommateGroupCode(code: string): boolean {
  return ROOMMATE_GROUP_CODE_REGEX.test(code.trim().toUpperCase());
}

export function normalizeRoommateGroupCode(code: string): string {
  return code.trim().toUpperCase();
}

export function validatePagination(
  page?: number,
  pageSize?: number,
  maxPageSize = MAX_PAGE_SIZE,
): string | null {
  if (page !== undefined && (!Number.isInteger(page) || page < 1 || page > 10000)) {
    return 'page phải là số nguyên từ 1 đến 10000.';
  }
  if (
    pageSize !== undefined &&
    (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > maxPageSize)
  ) {
    return `pageSize phải là số nguyên từ 1 đến ${maxPageSize}.`;
  }
  return null;
}

export function validateImageUploadFile(
  file: { type: string; size: number } | null | undefined,
  label: string,
): string | null {
  if (!file) {
    return `Vui lòng chọn ${label}.`;
  }
  if (
    !ALLOWED_UPLOAD_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_UPLOAD_IMAGE_TYPES)[number],
    )
  ) {
    return `${label} chỉ hỗ trợ định dạng JPEG, PNG hoặc WebP.`;
  }
  if (file.size <= 0) {
    return `${label} không hợp lệ hoặc bị rỗng.`;
  }
  if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
    return `${label} vượt quá giới hạn tối đa 5MB.`;
  }
  return null;
}

export function readHeaderValue(
  headers: unknown,
  headerName: string,
): string | undefined {
  if (!headers || typeof headers !== 'object') return undefined;
  const target = headerName.toLowerCase();
  const maybeHeaders = headers as { get?: (name: string) => unknown } & Record<string, unknown>;
  if (typeof maybeHeaders.get === 'function') {
    const val = maybeHeaders.get(headerName) ?? maybeHeaders.get(target);
    if (typeof val === 'string') return val;
    if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  }
  for (const [key, value] of Object.entries(maybeHeaders)) {
    if (key.toLowerCase() === target) {
      if (typeof value === 'string') return value;
      if (typeof value === 'number' && Number.isFinite(value)) return String(value);
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
    }
  }
  return undefined;
}

export function parseRetryAfterSeconds(headers: unknown): number | undefined {
  const raw = readHeaderValue(headers, 'retry-after');
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
  }
  const targetMs = Date.parse(trimmed);
  if (Number.isNaN(targetMs)) return undefined;
  return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
}

export function mapContractApiError(
  error: unknown,
  codeMessages: Readonly<Record<string, string>>,
  fallback: string,
): Error {
  const apiErr = error as Partial<ApiError> & { retryAfterSeconds?: number };
  const code = apiErr?.code;
  let message = fallback;
  if (code && codeMessages[code]) {
    message = codeMessages[code];
  } else if (apiErr?.message) {
    message = apiErr.message;
  }
  const mapped = new Error(message) as Error & Partial<ApiError> & { retryAfterSeconds?: number };
  if (typeof apiErr?.statusCode === 'number') mapped.statusCode = apiErr.statusCode;
  if (typeof apiErr?.code === 'string') mapped.code = apiErr.code;
  if (typeof apiErr?.traceId === 'string') mapped.traceId = apiErr.traceId;
  if (apiErr?.errors) mapped.errors = apiErr.errors;
  if (typeof apiErr?.retryAfterSeconds === 'number') {
    mapped.retryAfterSeconds = apiErr.retryAfterSeconds;
  }
  return mapped;
}

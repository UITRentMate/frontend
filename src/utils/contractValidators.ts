import type { ApiError } from '@/types';

const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const UUID_V4_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME_WITH_TZ_REGEX =
  /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(\.\d{1,9})?([Zz]|([+-])([01]\d|2[0-3]):([0-5]\d))$/;
const VN_PHONE_REGEX = /^0\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BILLING_MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const ROOMMATE_GROUP_CODE_REGEX = /^[A-Z0-9]{8}$/;

const MAX_PAGE_SIZE = 50;
export const MULTIPART_UPLOAD_TIMEOUT_MS = 60_000;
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

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidIsoDate(value: string): boolean {
  const trimmed = value.trim();
  if (!ISO_DATE_REGEX.test(trimmed)) return false;
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === trimmed;
}

export function isValidIsoDateTimeWithOffset(value: string): boolean {
  const trimmed = value.trim();
  const match = ISO_DATETIME_WITH_TZ_REGEX.exec(trimmed);
  if (!match) return false;
  if (!isValidIsoDate(match[1])) return false;
  return !Number.isNaN(Date.parse(trimmed));
}

export function isValidVnPhone(value: string): boolean {
  return VN_PHONE_REGEX.test(value.trim());
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length <= 255 && EMAIL_REGEX.test(trimmed);
}

export function isValidBillingMonth(value: string): boolean {
  return BILLING_MONTH_REGEX.test(value.trim());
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

export function validateImageUploadBatch(
  files: ReadonlyArray<{ type: string; size: number; name?: string }>,
  minCount: number,
  maxCount: number,
  label: string,
): string | null {
  if (files.length < minCount) {
    return `Vui lòng đính kèm ít nhất ${minCount} ${label}.`;
  }
  if (files.length > maxCount) {
    return `Chỉ được đính kèm tối đa ${maxCount} ${label}.`;
  }
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const itemLabel = file.name ? `${label} "${file.name}"` : `${label} thứ ${i + 1}`;
    const err = validateImageUploadFile(file, itemLabel);
    if (err) return err;
  }
  return null;
}

/**
 * Safely parse filename from Content-Disposition header (blocks path traversal & control chars).
 */
export function extractSafeDownloadFilename(
  contentDisposition: string | undefined,
  fallback: string,
): string {
  if (!contentDisposition) return fallback;
  const match =
    /filename\*=UTF-8''([^;]+)|filename="([^"]+)"|filename=([^;]+)/i.exec(
      contentDisposition,
    );
  const raw = match?.[1] ?? match?.[2] ?? match?.[3];
  if (!raw) return fallback;

  let decoded = raw.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    return fallback;
  }

  const base = decoded
    .replace(/[/\\]/g, '_')
    .replace(/\.\.+/g, '.')
    .replace(/[\r\n\0"<>:|?*]/g, '')
    .replace(/^[._]+/, '')
    .trim()
    .slice(0, 120);

  return base.length > 0 && base !== '.' ? base : fallback;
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

export function isApiNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const maybeErr = error as {
    statusCode?: unknown;
    response?: { status?: unknown };
  };
  return maybeErr.statusCode === 404 || maybeErr.response?.status === 404;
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

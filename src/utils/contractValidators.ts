import type { ApiError } from '@/types';

const UUID_V4_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATETIME_WITH_TZ_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,6})?)?(Z|[+-]\d{2}:\d{2})$/;

const MAX_PAGE_SIZE = 50;

export function isValidUuidV4(value: string): boolean {
  return UUID_V4_REGEX.test(value.trim());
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
  if (!ISO_DATETIME_WITH_TZ_REGEX.test(trimmed)) return false;
  return !Number.isNaN(Date.parse(trimmed));
}

export function validatePagination(
  page?: number,
  pageSize?: number,
  maxPageSize = MAX_PAGE_SIZE,
): string | null {
  if (page !== undefined && (!Number.isInteger(page) || page < 1)) {
    return 'page phải là số nguyên dương lớn hơn hoặc bằng 1.';
  }
  if (
    pageSize !== undefined &&
    (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > maxPageSize)
  ) {
    return `pageSize phải là số nguyên từ 1 đến ${maxPageSize}.`;
  }
  return null;
}

export function assertUuidV4(id: string, label: string): string {
  const trimmed = id.trim();
  if (!isValidUuidV4(trimmed)) {
    throw new Error(`${label} không đúng định dạng UUID v4.`);
  }
  return trimmed;
}

export function mapContractApiError(
  error: unknown,
  codeMessages: Readonly<Record<string, string>>,
  fallback: string,
): Error {
  const apiErr = error as Partial<ApiError>;
  const code = apiErr?.code;
  if (code && codeMessages[code]) {
    return new Error(codeMessages[code]);
  }
  if (apiErr?.message) {
    return new Error(apiErr.message);
  }
  return new Error(fallback);
}

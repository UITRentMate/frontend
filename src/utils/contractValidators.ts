import type { ApiError } from '@/types';

const UUID_V4_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;

const MAX_PAGE_SIZE = 50;

export function isValidUuidV4(value: string): boolean {
  return UUID_V4_REGEX.test(value.trim());
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validatePagination(
  page?: number,
  pageSize?: number,
): string | null {
  if (page !== undefined && (!Number.isInteger(page) || page < 1)) {
    return 'page phải là số nguyên dương lớn hơn hoặc bằng 1.';
  }
  if (
    pageSize !== undefined &&
    (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE)
  ) {
    return `pageSize phải là số nguyên từ 1 đến ${MAX_PAGE_SIZE}.`;
  }
  return null;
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

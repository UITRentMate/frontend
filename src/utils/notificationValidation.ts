import type { ApiError } from '@/types/api.types';

/**
 * Type guard verifying whether a value is a non-negative safe integer.
 */
export function isValidNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/**
 * Ensures an unread notifications count from the API is a non-negative integer.
 */
export function assertValidUnreadCount(value: unknown, message: string): number {
  if (!isValidNonNegativeInt(value)) {
    throw new Error(message);
  }
  return value;
}

/**
 * Extracts an HTTP status code from normalized ApiError or raw Axios-like error objects.
 */
export function getErrorStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const candidate = error as Partial<ApiError> & { response?: { status?: number } };
  if (typeof candidate.statusCode === 'number') return candidate.statusCode;
  if (typeof candidate.response?.status === 'number') return candidate.response.status;
  return undefined;
}

/**
 * Determines whether a failed notifications query should retry (never retries 4xx client errors).
 */
export function shouldRetryNotificationsQuery(failureCount: number, error: Error): boolean {
  const statusCode = getErrorStatusCode(error);
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return failureCount < 1;
}

export const FALLBACK_AUTHORITY_SCOPE =
  'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng';

export function extractCoResidentErrorStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const candidate = error as { statusCode?: unknown };
  if (typeof candidate.statusCode === 'number' && Number.isFinite(candidate.statusCode)) {
    return candidate.statusCode;
  }
  return null;
}

export function isCoResidentAccessDeniedError(error: unknown): boolean {
  return extractCoResidentErrorStatus(error) === 403;
}

export function isCoResidentNotFoundError(error: unknown): boolean {
  return extractCoResidentErrorStatus(error) === 404;
}

export function resolveAuthorityScopeLabel(note: string | null | undefined): string {
  const cleaned = (note || '')
    .replace(/\s*\(BR-\d+\)\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || FALLBACK_AUTHORITY_SCOPE;
}

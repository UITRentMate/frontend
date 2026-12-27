import type { AmenityScope } from '../types';

const AMENITY_SCOPE_SET = new Set<string>(['PROPERTY', 'ROOM', 'BOTH']);

export function validateAmenityScope(scope?: string): AmenityScope | undefined {
  if (scope === undefined) return undefined;
  const trimmed = scope.trim();
  if (!trimmed) return undefined;
  if (!AMENITY_SCOPE_SET.has(trimmed)) {
    throw new Error('Phạm vi tiện ích (scope) chỉ chấp nhận PROPERTY, ROOM hoặc BOTH.');
  }
  return trimmed as AmenityScope;
}

export function buildAmenitiesParams(
  scope?: AmenityScope,
): { scope: AmenityScope } | undefined {
  const validScope = validateAmenityScope(scope);
  return validScope ? { scope: validScope } : undefined;
}

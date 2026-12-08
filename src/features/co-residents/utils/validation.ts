export function padTwoDigits(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '00';
  }
  const normalized = Math.floor(value);
  return normalized < 10 ? `0${normalized}` : String(normalized);
}

export function resolveTotalOccupants(currentOccupants: number, coResidentCount: number): number {
  const safeCoResidents =
    Number.isFinite(coResidentCount) && coResidentCount > 0 ? Math.floor(coResidentCount) : 0;
  const minimumRegistered = 1 + safeCoResidents;
  if (!Number.isFinite(currentOccupants) || currentOccupants < minimumRegistered) {
    return minimumRegistered;
  }
  return Math.floor(currentOccupants);
}

export function formatOccupancyLimitLabel(
  currentOccupants: number,
  maxOccupants: number,
  coResidentCount: number
): string {
  const resolvedCurrent = resolveTotalOccupants(currentOccupants, coResidentCount);
  const resolvedMax =
    Number.isFinite(maxOccupants) && maxOccupants >= resolvedCurrent
      ? Math.floor(maxOccupants)
      : resolvedCurrent;
  return `${padTwoDigits(resolvedCurrent)} / ${padTwoDigits(resolvedMax)} người tối đa`;
}

export function formatOccupancyBreakdownLabel(coResidentCount: number): string {
  const safeCoResidents =
    Number.isFinite(coResidentCount) && coResidentCount > 0 ? Math.floor(coResidentCount) : 0;
  return `01 Chủ hợp đồng • ${padTwoDigits(safeCoResidents)} Người ở cùng`;
}

export function formatCoResidentCountBadge(count: number): string {
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  return `${padTwoDigits(safeCount)} người ở cùng`;
}

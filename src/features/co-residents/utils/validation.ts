export function padTwoDigits(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return '00';
  }
  const normalized = Math.floor(value);
  return normalized < 10 ? `0${normalized}` : String(normalized);
}

export function resolveTotalOccupants(currentOccupants: number, coResidentCount: number): number {
  const safeCoResidents = Number.isFinite(coResidentCount) && coResidentCount > 0
    ? Math.floor(coResidentCount)
    : 0;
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

export function formatMemberInitials(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'TV';

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const selectedParts = parts.length <= 3 ? parts : [parts[0], parts[parts.length - 2], parts[parts.length - 1]];
  return selectedParts
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function maskContactPhone(phone: string | null | undefined): string {
  const trimmed = phone?.trim() || '';
  if (!trimmed) return 'Chưa cập nhật';
  if (trimmed.includes('*')) return trimmed;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7) return trimmed;

  const prefix = digits.slice(0, 3);
  const suffix = digits.slice(-3);
  return `${prefix}***${suffix}`;
}

export function parseCoResidentDMYDate(dateStr: string): Date | null {
  const trimmed = dateStr.trim();
  if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) return null;

  const [dayStr, monthStr, yearStr] = trimmed.split('/');
  const day = Number(dayStr);
  const month = Number(monthStr) - 1;
  const year = Number(yearStr);

  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return null;

  const parsed = new Date(year, month, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

export function formatJoinedDateLabel(dateStr: string | null | undefined): string {
  const trimmed = dateStr?.trim() || '';
  if (!trimmed) return 'Đang cập nhật';
  const parsed = parseCoResidentDMYDate(trimmed);
  if (!parsed) return 'Đang cập nhật';

  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const yyyy = String(parsed.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

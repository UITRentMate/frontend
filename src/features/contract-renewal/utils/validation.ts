import type { ContractRenewalContext } from '../types';

export const RENEWAL_NOTE_MAX_LENGTH = 1000;
export const RENEWAL_MIN_EXTENSION_MONTHS = 1;
export const RENEWAL_MAX_EXTENSION_MONTHS = 36;

export function parseRenewalDMYDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) return null;

  const [dayStr, monthStr, yearStr] = trimmed.split('/');
  const day = Number(dayStr);
  const month = Number(monthStr) - 1;
  const year = Number(yearStr);

  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
    return null;
  }

  const parsed = new Date(Date.UTC(year, month, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function formatRenewalDateToDMY(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = date.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function getDaysInMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

export function addMonthsToDMYDate(baseDateStr: string, monthsToAdd: number): string | null {
  const baseDate = parseRenewalDMYDate(baseDateStr);
  if (!baseDate || !Number.isInteger(monthsToAdd) || monthsToAdd <= 0) {
    return null;
  }

  const totalMonths = baseDate.getUTCFullYear() * 12 + baseDate.getUTCMonth() + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  const maxDayInTarget = getDaysInMonth(targetYear, targetMonth);
  const isBaseLastDayOfMonth =
    baseDate.getUTCDate() === getDaysInMonth(baseDate.getUTCFullYear(), baseDate.getUTCMonth());
  const targetDay = isBaseLastDayOfMonth
    ? maxDayInTarget
    : Math.min(baseDate.getUTCDate(), maxDayInTarget);

  const result = new Date(Date.UTC(targetYear, targetMonth, targetDay));
  return formatRenewalDateToDMY(result);
}

export function validateProposedRenewalEndDate(
  proposedEndDateStr: string,
  currentEndDateStr: string
): string | null {
  if (!proposedEndDateStr.trim()) {
    return 'Vui lòng chọn hoặc nhập ngày kết thúc mong muốn.';
  }

  const proposedDate = parseRenewalDMYDate(proposedEndDateStr);
  if (!proposedDate) {
    return 'Ngày kết thúc không hợp lệ (định dạng chuẩn: DD/MM/YYYY).';
  }

  const currentEndDate = parseRenewalDMYDate(currentEndDateStr);
  if (!currentEndDate) {
    return 'Không xác định được ngày kết thúc hợp đồng hiện tại để đối chiếu.';
  }

  if (proposedDate.getTime() <= currentEndDate.getTime()) {
    return `Ngày kết thúc mới phải sau ngày kết thúc hiện tại (${currentEndDateStr}).`;
  }

  const minAllowedStr = addMonthsToDMYDate(currentEndDateStr, RENEWAL_MIN_EXTENSION_MONTHS);
  const minAllowedDate = minAllowedStr ? parseRenewalDMYDate(minAllowedStr) : null;
  if (minAllowedDate && proposedDate.getTime() < minAllowedDate.getTime()) {
    return `Thời gian gia hạn tối thiểu là ${RENEWAL_MIN_EXTENSION_MONTHS} tháng (từ ${minAllowedStr} trở đi).`;
  }

  const maxAllowedStr = addMonthsToDMYDate(currentEndDateStr, RENEWAL_MAX_EXTENSION_MONTHS);
  const maxAllowedDate = maxAllowedStr ? parseRenewalDMYDate(maxAllowedStr) : null;
  if (maxAllowedDate && proposedDate.getTime() > maxAllowedDate.getTime()) {
    return `Thời gian gia hạn tối đa cho mỗi lần đề nghị là ${RENEWAL_MAX_EXTENSION_MONTHS} tháng.`;
  }

  return null;
}

export function calculateEstimatedRenewalDuration(
  currentEndDateStr: string,
  proposedEndDateStr: string
): string | null {
  if (validateProposedRenewalEndDate(proposedEndDateStr, currentEndDateStr) !== null) {
    return null;
  }

  const currentDate = parseRenewalDMYDate(currentEndDateStr);
  const proposedDate = parseRenewalDMYDate(proposedEndDateStr);
  if (!currentDate || !proposedDate) return null;

  const formattedProposed = formatRenewalDateToDMY(proposedDate);
  const rawMonthDiff =
    (proposedDate.getUTCFullYear() - currentDate.getUTCFullYear()) * 12 +
    (proposedDate.getUTCMonth() - currentDate.getUTCMonth());

  if (rawMonthDiff > 0) {
    const exactCandidate = addMonthsToDMYDate(currentEndDateStr, rawMonthDiff);
    if (exactCandidate === formattedProposed) {
      return `${rawMonthDiff} tháng (đến ${formattedProposed})`;
    }
  }

  let wholeMonths = Math.max(0, rawMonthDiff);
  let anchorStr = wholeMonths > 0 ? addMonthsToDMYDate(currentEndDateStr, wholeMonths) : currentEndDateStr;
  let anchorDate = anchorStr ? parseRenewalDMYDate(anchorStr) : currentDate;

  if (anchorDate && anchorDate.getTime() > proposedDate.getTime() && wholeMonths > 0) {
    wholeMonths -= 1;
    anchorStr = wholeMonths > 0 ? addMonthsToDMYDate(currentEndDateStr, wholeMonths) : currentEndDateStr;
    anchorDate = anchorStr ? parseRenewalDMYDate(anchorStr) : currentDate;
  }

  const remainingDays = anchorDate
    ? Math.round((proposedDate.getTime() - anchorDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  if (wholeMonths === 0) {
    return `${remainingDays} ngày (đến ${formattedProposed})`;
  }
  if (remainingDays <= 0) {
    return `${wholeMonths} tháng (đến ${formattedProposed})`;
  }
  return `${wholeMonths} tháng ${remainingDays} ngày (đến ${formattedProposed})`;
}

export function validateRenewalNote(note: string): string | null {
  if (note.length > RENEWAL_NOTE_MAX_LENGTH || note.trim().length > RENEWAL_NOTE_MAX_LENGTH) {
    return `Lời nhắn gửi chủ trọ không được vượt quá ${RENEWAL_NOTE_MAX_LENGTH} ký tự.`;
  }
  return null;
}

export function getRenewalIneligibleReason(contract: ContractRenewalContext): string | null {
  if (contract.viewerRole === 'LANDLORD') {
    return 'Bạn đang xem hợp đồng với vai trò Chủ trọ (Chỉ xem). Chỉ chủ hợp đồng chính mới có quyền gửi yêu cầu gia hạn.';
  }
  if (contract.viewerRole !== 'PRIMARY_TENANT') {
    return 'Bạn đang xem hợp đồng với vai trò Người ở cùng (Chỉ xem). Chỉ chủ hợp đồng chính mới có quyền gửi yêu cầu gia hạn.';
  }
  if (contract.status !== 'ACTIVE') {
    return 'Chỉ hợp đồng đang hiệu lực mới có thể gửi yêu cầu gia hạn.';
  }
  if (contract.pendingMoveout) {
    return 'Hợp đồng đang có thông báo trả phòng nên không thể gửi yêu cầu gia hạn mới.';
  }
  if (contract.hasOverdueInvoices) {
    return 'Vui lòng hoàn tất thanh toán các hóa đơn chưa thanh toán trước khi gửi yêu cầu gia hạn.';
  }
  if (
    contract.daysRemaining !== null &&
    Number.isFinite(contract.daysRemaining) &&
    contract.daysRemaining < 0
  ) {
    return 'Hợp đồng đã quá ngày kết thúc ghi nhận nên không thể gửi yêu cầu gia hạn.';
  }
  if (
    contract.daysRemaining !== null &&
    Number.isFinite(contract.daysRemaining) &&
    contract.daysRemaining > contract.renewalWindowDays
  ) {
    return `Hợp đồng hiện còn ${contract.daysRemaining} ngày hiệu lực. Tính năng gửi đề nghị mở khi hợp đồng còn từ ${contract.renewalWindowDays} ngày trở xuống.`;
  }
  return null;
}

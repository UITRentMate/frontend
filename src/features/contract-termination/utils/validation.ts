import type { ContractTerminationContext } from '../types';

export const TERMINATION_NOTE_MAX_LENGTH = 500;
export const TERMINATION_MAX_ADVANCE_DAYS = 730;

export function parseTerminationDMYDate(dateStr: string): Date | null {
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

  const parsed = new Date(year, month, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

export function formatTerminationDateToDMY(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function addDaysToDMY(baseDate: Date, daysToAdd: number): string {
  const safeDays = Number.isFinite(daysToAdd) && daysToAdd > 0 ? Math.floor(daysToAdd) : 0;
  const target = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + safeDays
  );
  target.setHours(0, 0, 0, 0);
  return formatTerminationDateToDMY(target);
}

export function validatePlannedMoveoutDate(
  plannedMoveoutStr: string,
  referenceNow: Date = new Date()
): string | null {
  if (!plannedMoveoutStr.trim()) {
    return 'Vui lòng nhập ngày dự kiến trả phòng.';
  }

  const plannedDate = parseTerminationDMYDate(plannedMoveoutStr);
  if (!plannedDate) {
    return 'Ngày dự kiến trả phòng không hợp lệ (định dạng chuẩn: DD/MM/YYYY).';
  }

  const today = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate()
  );
  today.setHours(0, 0, 0, 0);

  if (plannedDate.getTime() < today.getTime()) {
    return 'Ngày dự kiến trả phòng không thể là ngày trong quá khứ.';
  }

  const maxAllowedDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + TERMINATION_MAX_ADVANCE_DAYS
  );
  maxAllowedDate.setHours(0, 0, 0, 0);
  if (plannedDate.getTime() > maxAllowedDate.getTime()) {
    return 'Ngày dự kiến trả phòng không được vượt quá 24 tháng tính từ hiện tại.';
  }

  return null;
}

export function isShortNoticeMoveout(
  plannedMoveoutStr: string,
  minimumNoticeDays = 30,
  referenceNow: Date = new Date()
): boolean {
  if (validatePlannedMoveoutDate(plannedMoveoutStr, referenceNow) !== null) {
    return false;
  }

  const plannedDate = parseTerminationDMYDate(plannedMoveoutStr);
  if (!plannedDate) return false;

  const safeNoticeDays =
    Number.isFinite(minimumNoticeDays) && minimumNoticeDays > 0
      ? Math.floor(minimumNoticeDays)
      : 30;
  const earliestStandard = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate() + safeNoticeDays
  );
  earliestStandard.setHours(0, 0, 0, 0);

  return plannedDate.getTime() < earliestStandard.getTime();
}

export function validateTerminationNote(note: string): string | null {
  if (note.length > TERMINATION_NOTE_MAX_LENGTH || note.trim().length > TERMINATION_NOTE_MAX_LENGTH) {
    return `Lời nhắn gửi chủ trọ không được vượt quá ${TERMINATION_NOTE_MAX_LENGTH} ký tự.`;
  }
  return null;
}

export function getTerminationIneligibleReason(
  contract: ContractTerminationContext
): string | null {
  if (contract.viewerRole === 'LANDLORD') {
    return 'Bạn đang xem hợp đồng với vai trò Chủ trọ (Chỉ xem). Chỉ chủ hợp đồng chính mới có quyền gửi yêu cầu trả phòng.';
  }
  if (contract.viewerRole !== 'PRIMARY_TENANT') {
    return 'Bạn đang xem hợp đồng với vai trò Người ở cùng (Chỉ xem). Chỉ chủ hợp đồng chính mới có quyền gửi yêu cầu trả phòng.';
  }
  if (contract.status !== 'ACTIVE' && contract.status !== 'EXPIRED') {
    return 'Chỉ hợp đồng đang hiệu lực hoặc vừa hết hạn chờ bàn giao mới có thể gửi thông báo trả phòng.';
  }
  return null;
}

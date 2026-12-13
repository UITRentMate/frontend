import type { RepairEvidence, RepairTicketDetail } from '../types';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
});
const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh',
});

export function formatRepairDate(value: string | null, withTime = false): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return undefined;
  const day = dateFormatter.format(date);
  return withTime ? `${day} • ${timeFormatter.format(date)}` : day;
}

export function getRepairDescription(
  ticket: Pick<RepairTicketDetail, 'categoryLabel' | 'description'>
) {
  const rawDescription = typeof ticket.description === 'string' ? ticket.description : '';
  const category = /^Hạng mục: ([^\r\n]+)\r?\n\r?\n/.exec(rawDescription);
  return {
    category: ticket.categoryLabel || category?.[1],
    description: category ? rawDescription.slice(category[0].length) : rawDescription,
  };
}

export function getRepairImageUrl(source: string): string | undefined {
  if (!source.trim()) return undefined;
  try {
    const url = new URL(source, window.location.origin);
    if (url.username || url.password) return undefined;
    if (url.protocol === 'https:' || (url.origin === window.location.origin && url.protocol === 'http:')) {
      return url.href;
    }
  } catch {
    return undefined;
  }
}

export function getRepairFilename(file: RepairEvidence, index: number) {
  if (file.fileName) return file.fileName;
  const safeUrl = getRepairImageUrl(file.fileUrl);
  const filename = safeUrl ? new URL(safeUrl).pathname.split('/').pop() : undefined;
  return filename || `Ảnh ${index + 1}`;
}

export const REPAIR_REJECTION_MIN = 10;
export const REPAIR_REJECTION_MAX = 1000;

export function validateRepairRejection(value: string): string | undefined {
  const length = value.trim().length;
  if (length < REPAIR_REJECTION_MIN || length > REPAIR_REJECTION_MAX) {
    return `Lý do phải có từ ${REPAIR_REJECTION_MIN} đến ${REPAIR_REJECTION_MAX} ký tự.`;
  }
}

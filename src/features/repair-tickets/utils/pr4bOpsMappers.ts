import type { ManagedComplaintStatus } from '@/features/complaints-management/types';

import type {
  RepairCostBearer,
  RepairTicketPriority,
  RepairTicketStatus,
} from '../types';

const REPAIR_STATUS_LABELS: Readonly<Record<RepairTicketStatus, string>> = {
  OPEN: 'Chờ tiếp nhận',
  IN_PROGRESS: 'Đang xử lý',
  AWAITING_CONFIRMATION: 'Chờ nghiệm thu',
  CLOSED: 'Đã đóng',
};

const REPAIR_PRIORITY_LABELS: Readonly<Record<RepairTicketPriority, string>> = {
  LOW: 'Thấp',
  MEDIUM: 'Trung bình',
  HIGH: 'Cao',
  URGENT: 'Khẩn cấp',
};

const COMPLAINT_STATUS_LABELS: Readonly<Record<ManagedComplaintStatus, string>> = {
  SUBMITTED: 'Đã gửi',
  INVESTIGATING: 'Đang xác minh',
  NEED_MORE_INFO: 'Cần bổ sung bằng chứng',
  RESOLVED: 'Đã giải quyết',
  REJECTED: 'Đã từ chối',
};

const COMPLAINT_REASON_LABELS: Readonly<Record<string, string>> = {
  UNRESOLVED_REPAIR_72H: 'Sự cố quá 72 giờ chưa xử lý',
  LIQUIDATION_DISPUTE: 'Tranh chấp thanh lý hợp đồng',
  FRAUD: 'Nghi ngờ lừa đảo',
  ILLEGAL_PRICE_CHANGE: 'Tăng giá trái thỏa thuận',
  PROPERTY_MISREPRESENTATION: 'Tin đăng sai thực tế',
  OTHER: 'Khác',
};

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_REPAIR_COST = 999_999_999_999.99;
const DECIMAL_2_REGEX = /^\d+(?:\.\d{1,2})?$/;
const DATETIME_LOCAL_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ROOM_PATH_UUID_REGEX = /\/rooms\/([0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?=$|[/?#])/i;
const SCHEDULED_PAST_GRACE_MS = 5 * 60 * 1000;

export interface ImageFileLike {
  type: string;
  size: number;
}

export interface CreateComplaintFormInput {
  originTicketId?: string;
  contractId?: string;
  targetRoomId?: string;
  targetUserId?: string;
  reason: string;
  subject: string;
  description: string;
  evidence?: ImageFileLike | null;
}

export function getRepairStatusLabelVi(status: RepairTicketStatus): string {
  return REPAIR_STATUS_LABELS[status] ?? status;
}

export function getRepairPriorityLabelVi(priority: RepairTicketPriority): string {
  return REPAIR_PRIORITY_LABELS[priority] ?? priority;
}

export function getComplaintStatusLabelVi(status: ManagedComplaintStatus): string {
  return COMPLAINT_STATUS_LABELS[status] ?? status;
}

export function getComplaintReasonLabelVi(reason: string): string {
  return COMPLAINT_REASON_LABELS[reason] ?? reason;
}

export function validateSingleImageFile(file: ImageFileLike, label = 'Ảnh đính kèm'): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return `${label} chỉ hỗ trợ định dạng JPEG, PNG hoặc WebP.`;
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return `${label} phải có dung lượng từ 1 byte đến tối đa 5 MiB.`;
  }
  return null;
}

export function toIsoWithIctOffset(datetimeLocalValue: string): string | null {
  const trimmed = datetimeLocalValue.trim();
  const match = DATETIME_LOCAL_REGEX.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (hour > 23 || minute > 59 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return null;
  }
  const iso = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00+07:00`;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? iso : null;
}

export function validateRepairAcceptForm(
  resolutionPlan: string,
  scheduledAtLocal: string,
  nowMs: number = Date.now(),
): string | null {
  const plan = resolutionPlan.trim();
  if (plan.length < 5 || plan.length > 1000) {
    return 'Phương án xử lý phải từ 5 đến 1000 ký tự.';
  }
  const iso = toIsoWithIctOffset(scheduledAtLocal);
  if (!iso) {
    return 'Vui lòng chọn thời gian dự kiến sửa chữa hợp lệ.';
  }
  if (Date.parse(iso) < nowMs - SCHEDULED_PAST_GRACE_MS) {
    return 'Thời gian dự kiến sửa chữa không được ở quá khứ quá 5 phút.';
  }
  return null;
}

export function validateRepairCompleteForm(
  repairCostRaw: string,
  costBearer: RepairCostBearer | '',
  files: ReadonlyArray<ImageFileLike>,
): string | null {
  if (files.length < 1 || files.length > 5) {
    return 'Bắt buộc đính kèm từ 1 đến 5 ảnh sau khi hoàn tất sửa chữa.';
  }
  for (const file of files) {
    const fileErr = validateSingleImageFile(file, 'Ảnh hoàn tất sửa chữa');
    if (fileErr) return fileErr;
  }

  const trimmedCost = repairCostRaw.trim();
  const hasCost = trimmedCost.length > 0;
  const hasBearer = costBearer === 'LANDLORD' || costBearer === 'TENANT';

  if (hasCost && !hasBearer) {
    return 'Vui lòng chọn bên chịu chi phí khi nhập chi phí sửa chữa.';
  }
  if (hasBearer && !hasCost) {
    return 'Vui lòng nhập chi phí sửa chữa khi đã chọn bên chịu chi phí.';
  }
  if (hasCost) {
    if (!DECIMAL_2_REGEX.test(trimmedCost)) {
      return 'Chi phí sửa chữa phải là số không âm với tối đa 2 chữ số thập phân.';
    }
    const numeric = Number(trimmedCost);
    if (!Number.isFinite(numeric) || numeric < 0 || numeric > MAX_REPAIR_COST) {
      return 'Chi phí sửa chữa phải từ 0 đến tối đa 999.999.999.999,99đ.';
    }
  }
  return null;
}

export function validateRepairRejectForm(
  reason: string,
  files: ReadonlyArray<ImageFileLike>,
): string | null {
  const trimmed = reason.trim();
  if (trimmed.length < 10 || trimmed.length > 1000) {
    return 'Lý do chưa đạt nghiệm thu phải từ 10 đến 1000 ký tự.';
  }
  if (files.length > 3) {
    return 'Chỉ được đính kèm tối đa 3 ảnh bằng chứng khi mở lại phiếu sự cố.';
  }
  for (const file of files) {
    const fileErr = validateSingleImageFile(file, 'Ảnh bằng chứng mở lại');
    if (fileErr) return fileErr;
  }
  return null;
}

export function parseRoomIdFromInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (UUID_REGEX.test(trimmed)) return trimmed.toLowerCase();
  const match = ROOM_PATH_UUID_REGEX.exec(trimmed);
  return match ? match[1].toLowerCase() : null;
}

export function validateCreateComplaintForm(input: CreateComplaintFormInput): string | null {
  const originTicketId = input.originTicketId?.trim() || '';
  const contractId = input.contractId?.trim() || '';
  const targetRoomId = input.targetRoomId?.trim() || '';
  const targetUserId = input.targetUserId?.trim() || '';

  if (!originTicketId && !contractId && !targetRoomId && !targetUserId) {
    return 'Cần chọn ít nhất một đối tượng khiếu nại (sự cố, hợp đồng hoặc phòng trọ).';
  }
  if (originTicketId && contractId) {
    return 'Không được chọn đồng thời phiếu sự cố và hợp đồng trong cùng một khiếu nại.';
  }
  if (originTicketId && !UUID_REGEX.test(originTicketId)) {
    return 'Mã phiếu sự cố không hợp lệ.';
  }
  if (contractId && !UUID_REGEX.test(contractId)) {
    return 'Mã hợp đồng không hợp lệ.';
  }
  if (targetRoomId && !UUID_REGEX.test(targetRoomId)) {
    return 'Mã phòng trọ không hợp lệ.';
  }
  const subject = input.subject.trim();
  if (subject.length < 5 || subject.length > 150) {
    return 'Tiêu đề khiếu nại phải từ 5 đến 150 ký tự.';
  }
  const description = input.description.trim();
  if (description.length < 10 || description.length > 2000) {
    return 'Nội dung mô tả khiếu nại phải từ 10 đến 2000 ký tự.';
  }
  if (input.evidence) {
    return validateSingleImageFile(input.evidence, 'Ảnh bằng chứng khiếu nại');
  }
  return null;
}

export function normalizeVietnameseKeyword(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim();
}

export function filterRepairTicketsByKeyword<
  T extends { title: string; room: { roomCode: string } | null; property: { name: string } },
>(items: readonly T[], keyword: string): T[] {
  const normalized = normalizeVietnameseKeyword(keyword);
  if (!normalized) return [...items];
  return items.filter((item) => {
    const haystack = normalizeVietnameseKeyword(
      `${item.title} ${item.room?.roomCode ?? ''} ${item.property.name}`,
    );
    return haystack.includes(normalized);
  });
}

export function formatIctDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatVndAmount(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return '—';
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

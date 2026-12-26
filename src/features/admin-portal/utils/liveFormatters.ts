export function formatAdminDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '—';
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  });
}

export function formatAdminDateOnly(value: string | null | undefined): string {
  if (!value) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return formatAdminDateTime(value);
}

export function formatAdminVnd(amount: number): string {
  return `${Number(amount || 0).toLocaleString('vi-VN')} đ`;
}

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getAdminRoleLabel(role: string): string {
  switch (role) {
    case 'LANDLORD':
      return 'Chủ trọ';
    case 'ADMIN':
      return 'Quản trị viên';
    default:
      return 'Người thuê';
  }
}

export function getAdminAccountStatusLabel(status: string): string {
  switch (status) {
    case 'LOCKED':
      return 'Đã khóa';
    case 'INACTIVE':
      return 'Ngừng hoạt động';
    default:
      return 'Hoạt động';
  }
}

export function getAdminKycStatusLabel(status: string): string {
  switch (status) {
    case 'APPROVED':
      return 'Đã duyệt';
    case 'REJECTED':
      return 'Đã từ chối';
    default:
      return 'Chờ duyệt';
  }
}

export function getAdminOccupancyLabel(status: string): string {
  switch (status) {
    case 'RENTED':
      return 'Đang thuê';
    case 'HELD':
      return 'Đang giữ chỗ';
    case 'MAINTENANCE':
      return 'Bảo trì';
    default:
      return 'Còn trống';
  }
}

export function getAdminVisibilityLabel(status: string): string {
  return status === 'HIDDEN' ? 'Đang ẩn' : 'Đang hiển thị';
}

export function getAdminComplaintStatusLabel(status: string): string {
  switch (status) {
    case 'INVESTIGATING':
      return 'Đang thụ lý';
    case 'NEED_MORE_INFO':
      return 'Cần bổ sung';
    case 'RESOLVED':
      return 'Đã giải quyết';
    case 'REJECTED':
      return 'Đã từ chối';
    default:
      return 'Mới gửi';
  }
}

export function getAdminComplaintReasonLabel(reason: string): string {
  switch (reason) {
    case 'UNRESOLVED_REPAIR_72H':
      return 'Sự cố >72h chưa xử lý';
    case 'LIQUIDATION_DISPUTE':
      return 'Tranh chấp thanh lý/cọc';
    case 'FRAUD':
      return 'Nghi vấn gian lận';
    case 'ILLEGAL_PRICE_CHANGE':
      return 'Tự ý đổi giá';
    case 'PROPERTY_MISREPRESENTATION':
      return 'Tin đăng sai sự thật';
    default:
      return 'Khác';
  }
}

export function extractAdminErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

export function formatJsonPretty(value: unknown): string {
  if (value === null || value === undefined) return 'Không có dữ liệu';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function validateAuditDateRange(
  fromDate: string,
  toDate: string,
): string | null {
  const from = fromDate.trim();
  const to = toDate.trim();
  if (from && to && from > to) {
    return 'Ngày bắt đầu không được lớn hơn ngày kết thúc.';
  }
  return null;
}

export const DANGER_BADGE_CLASS =
  'border border-danger-border! bg-danger-soft! text-danger!';
export const NEUTRAL_BADGE_CLASS =
  'border border-border-subtle! bg-canvas! text-text-secondary!';
export const DANGER_BUTTON_CLASS =
  'bg-danger! border-danger! text-white! hover:opacity-90!';

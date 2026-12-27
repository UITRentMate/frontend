import { MIN_USER_ACTION_REASON_LENGTH } from '../constants';
import type {
  AdminUserAccountStatus,
  AdminUserActionInput,
  AdminUserRecord,
  AdminUserRole,
  AdminUserRoleFilter,
  AdminUserStatusFilter,
  AdminUserSummaryStats,
} from '../types';

export function isUserLocked(status: AdminUserAccountStatus): boolean {
  return status !== 'active';
}

export function getUserRoleLabel(role: AdminUserRole): string {
  return role === 'landlord' ? 'Chủ trọ' : 'Người thuê';
}

export function getUserSummaryStats(users: AdminUserRecord[]): AdminUserSummaryStats {
  const totalUsers = users.length;
  const tenantUsers = users.filter((item) => item.role === 'tenant').length;
  const landlordUsers = users.filter((item) => item.role === 'landlord').length;
  const activeUsers = users.filter((item) => item.status === 'active').length;
  const tempLockedUsers = users.filter(
    (item) => item.status === 'temp_locked_review' || item.status === 'temp_locked_7d',
  ).length;
  const permanentlyLockedUsers = users.filter(
    (item) => item.status === 'permanently_locked',
  ).length;
  const lockedUsers = tempLockedUsers + permanentlyLockedUsers;

  const activePercent = totalUsers > 0 ? Number(((activeUsers / totalUsers) * 100).toFixed(1)) : 0;
  const lockedPercent = totalUsers > 0 ? Number(((lockedUsers / totalUsers) * 100).toFixed(1)) : 0;

  const reportedUsers = users.filter((item) => item.isReported).length;

  return {
    totalUsers,
    reportedUsers,
    tenantUsers,
    landlordUsers,
    activeUsers,
    activePercent,
    lockedUsers,
    lockedPercent,
    tempLockedUsers,
    permanentlyLockedUsers,
  };
}

export function filterAdminUsers(
  users: AdminUserRecord[],
  roleFilter: AdminUserRoleFilter,
  statusFilter: AdminUserStatusFilter,
  searchQuery: string,
): AdminUserRecord[] {
  const query = searchQuery.trim().toLocaleLowerCase('vi');

  return users.filter((item) => {
    if (roleFilter !== 'all' && item.role !== roleFilter) {
      return false;
    }

    if (statusFilter === 'active' && item.status !== 'active') {
      return false;
    }
    if (
      statusFilter === 'temp_locked' &&
      item.status !== 'temp_locked_review' &&
      item.status !== 'temp_locked_7d'
    ) {
      return false;
    }
    if (statusFilter === 'permanently_locked' && item.status !== 'permanently_locked') {
      return false;
    }
    if (statusFilter === 'reported' && !item.isReported) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      item.accountCode,
      item.fullName,
      item.email,
      item.phone,
      item.phone.replace(/\s+/g, ''),
    ]
      .join(' ')
      .toLocaleLowerCase('vi');

    return haystack.includes(query);
  });
}

export function paginateAdminUsers(
  users: AdminUserRecord[],
  currentPage: number,
  pageSize: number,
): {
  items: AdminUserRecord[];
  safePage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(users.length / safeSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startOffset = (safePage - 1) * safeSize;
  const items = users.slice(startOffset, startOffset + safeSize);

  return {
    items,
    safePage,
    totalPages,
    startIndex: users.length === 0 ? 0 : startOffset + 1,
    endIndex: Math.min(users.length, startOffset + items.length),
  };
}

export function validateUserActionInput(input: AdminUserActionInput): string | null {
  const trimmedReason = input.reason.trim();
  if (input.mode === 'lock' && !input.lockType) {
    return 'Vui lòng chọn hình thức khóa tài khoản.';
  }
  if (input.mode === 'unlock') {
    if (trimmedReason.length > 1000) {
      return 'Ghi chú mở khóa không được vượt quá 1000 ký tự.';
    }
    return null;
  }
  if (trimmedReason.length < MIN_USER_ACTION_REASON_LENGTH) {
    return `Vui lòng nhập nội dung / lý do tối thiểu ${MIN_USER_ACTION_REASON_LENGTH} ký tự.`;
  }
  if (trimmedReason.length > 1000) {
    return 'Nội dung / lý do không được vượt quá 1000 ký tự.';
  }
  return null;
}

function escapeCsvCell(value: string): string {
  const sanitized = /^\s*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${sanitized.replaceAll('"', '""')}"`;
}

export function buildAdminUsersCsv(users: AdminUserRecord[]): string {
  const header = [
    'Mã tài khoản',
    'Họ và tên',
    'Email',
    'Số điện thoại',
    'Vai trò',
    'Ngày đăng ký',
    'Trạng thái',
    'Số báo cáo',
  ];

  const statusLabels: Record<AdminUserAccountStatus, string> = {
    active: 'Đang hoạt động',
    temp_locked_review: 'Tạm khóa (Chờ duyệt)',
    temp_locked_7d: 'Tạm khóa (7 ngày)',
    permanently_locked: 'Khóa vĩnh viễn',
  };

  const rows = users.map((user) => [
    user.accountCode,
    user.fullName,
    user.email,
    user.phone,
    getUserRoleLabel(user.role),
    user.registeredAtLabel,
    statusLabels[user.status],
    String(user.reportCount),
  ]);

  return `\uFEFF${[header, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n')}`;
}

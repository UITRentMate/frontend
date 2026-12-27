import { MIN_LISTING_MODERATION_REASON_LENGTH } from '../constants';
import type {
  AdminListingFilterState,
  AdminListingModerationInput,
  AdminListingRecord,
  AdminListingReportReviewInput,
  AdminListingStatus,
  AdminListingSummaryStats,
} from '../types';

export function formatMonthlyPriceVnd(amountVnd: number): string {
  return `${Math.round(amountVnd).toLocaleString('vi-VN')} đ`;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\s+/g, '');
  if (digits.length <= 7) {
    return phone;
  }
  return `${digits.slice(0, 4)} ••• ${digits.slice(-3)}`;
}

export function getListingSummaryStats(
  listings: AdminListingRecord[],
): AdminListingSummaryStats {
  const totalListings = listings.length;
  const activeListings = listings.filter((item) => item.status === 'active').length;
  const hiddenByLandlord = listings.filter(
    (item) => item.status === 'hidden_by_landlord',
  ).length;
  const hiddenByAdmin = listings.filter(
    (item) => item.status === 'hidden_by_admin',
  ).length;
  const reportedListings = listings.filter(
    (item) => item.pendingReportsCount > 0,
  ).length;
  const pendingReportsTotal = listings.reduce(
    (sum, item) => sum + item.pendingReportsCount,
    0,
  );
  const activePercent =
    totalListings > 0 ? Math.round((activeListings / totalListings) * 100) : 0;

  return {
    totalListings,
    activeListings,
    activePercent,
    hiddenByLandlord,
    hiddenByAdmin,
    reportedListings,
    pendingReportsTotal,
  };
}

export function getListingFilterOptions(listings: AdminListingRecord[]): {
  areas: string[];
  landlords: string[];
} {
  const areaSet = new Set<string>();
  const landlordSet = new Set<string>();

  for (const item of listings) {
    areaSet.add(item.area);
    landlordSet.add(item.landlord.fullName);
  }

  return {
    areas: Array.from(areaSet).sort((a, b) => a.localeCompare(b, 'vi')),
    landlords: Array.from(landlordSet).sort((a, b) => a.localeCompare(b, 'vi')),
  };
}

export function filterAdminListings(
  listings: AdminListingRecord[],
  filters: AdminListingFilterState,
): AdminListingRecord[] {
  const query = filters.search.trim().toLocaleLowerCase('vi');

  return listings.filter((item) => {
    if (filters.status === 'reported') {
      if (item.pendingReportsCount <= 0) {
        return false;
      }
    } else if (filters.status !== 'all' && item.status !== filters.status) {
      return false;
    }

    if (filters.area !== 'all' && item.area !== filters.area) {
      return false;
    }

    if (
      filters.landlordName !== 'all' &&
      item.landlord.fullName !== filters.landlordName
    ) {
      return false;
    }

    if (filters.reportFilter === 'has_reports' && item.totalReportsCount <= 0) {
      return false;
    }

    if (filters.reportFilter === 'no_reports' && item.totalReportsCount > 0) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      item.code,
      item.title,
      item.area,
      item.address,
      item.landlord.fullName,
      item.landlord.partnerCode,
    ]
      .join(' ')
      .toLocaleLowerCase('vi');

    return haystack.includes(query);
  });
}

export function paginateAdminListings(
  listings: AdminListingRecord[],
  currentPage: number,
  pageSize: number,
): {
  items: AdminListingRecord[];
  safePage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(listings.length / safeSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startOffset = (safePage - 1) * safeSize;
  const items = listings.slice(startOffset, startOffset + safeSize);

  return {
    items,
    safePage,
    totalPages,
    startIndex: listings.length === 0 ? 0 : startOffset + 1,
    endIndex: Math.min(listings.length, startOffset + items.length),
  };
}

export function validateListingModerationInput(
  input: AdminListingModerationInput,
): string | null {
  const trimmed = input.reason.trim();
  if (input.mode === 'restore') {
    if (trimmed.length > 1000) {
      return 'Ghi chú mở khóa phòng không được vượt quá 1000 ký tự.';
    }
    return null;
  }
  if (trimmed.length < MIN_LISTING_MODERATION_REASON_LENGTH) {
    return `Vui lòng nhập lý do khóa phòng tối thiểu ${MIN_LISTING_MODERATION_REASON_LENGTH} ký tự.`;
  }
  if (trimmed.length > 1000) {
    return 'Lý do khóa phòng không được vượt quá 1000 ký tự.';
  }
  return null;
}

export function validateListingReportReviewInput(
  input: AdminListingReportReviewInput,
): string | null {
  if (input.reviewNote.trim().length < 5) {
    return 'Vui lòng nhập ghi chú rà soát tối thiểu 5 ký tự.';
  }
  return null;
}

function escapeCsvCell(value: string): string {
  const sanitized = /^\s*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${sanitized.replaceAll('"', '""')}"`;
}

export function buildAdminListingsCsv(listings: AdminListingRecord[]): string {
  const header = [
    'Mã tin',
    'Tiêu đề',
    'Chủ trọ',
    'Khu vực',
    'Giá thuê/tháng',
    'Ngày đăng',
    'Trạng thái',
    'Số báo cáo chờ xử lý',
  ];

  const statusLabels: Record<AdminListingStatus, string> = {
    active: 'Đang hiển thị',
    hidden_by_landlord: 'Đã ẩn bởi chủ trọ',
    hidden_by_admin: 'Đã ẩn bởi Admin',
  };

  const rows = listings.map((item) => [
    item.code,
    item.title,
    item.landlord.fullName,
    item.area,
    formatMonthlyPriceVnd(item.monthlyPriceVnd),
    item.postedDateLabel,
    statusLabels[item.status],
    String(item.pendingReportsCount),
  ]);

  return `\uFEFF${[header, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n')}`;
}

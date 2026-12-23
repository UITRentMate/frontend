import { MAX_INTERNAL_NOTE_LENGTH, MIN_REJECTION_REASON_LENGTH } from '../constants';
import type {
  AdminKycApplication,
  AdminKycChecklistState,
  AdminKycFilterTab,
  AdminRegionId,
  AdminRegionOccupancy,
  RejectKycInput,
} from '../types';

export function shouldRetryAdminQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }
  const statusCode =
    typeof error === 'object' && error !== null
      ? ((error as { statusCode?: number; response?: { status?: number } }).statusCode ??
        (error as { response?: { status?: number } }).response?.status)
      : undefined;

  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return true;
}

export function formatNumberVi(value: number): string {
  return Math.round(value).toLocaleString('vi-VN');
}

export function formatVndCurrency(amountVnd: number): string {
  return `${Math.round(amountVnd).toLocaleString('vi-VN')} VNĐ`;
}

export function maskNationalId(idNumber: string): string {
  const digits = idNumber.replace(/\s+/g, '');
  if (digits.length <= 4) {
    return digits;
  }
  return `${digits.slice(0, 3)}•••••${digits.slice(-4)}`;
}

export function getKycTabCounts(
  applications: AdminKycApplication[],
): Record<AdminKycFilterTab, number> {
  return {
    pending: applications.filter(
      (item) => item.status === 'pending' || item.status === 'needs_supplement',
    ).length,
    approved: applications.filter((item) => item.status === 'approved').length,
    rejected: applications.filter((item) => item.status === 'rejected').length,
    all: applications.length,
  };
}

export function filterKycApplications(
  applications: AdminKycApplication[],
  activeTab: AdminKycFilterTab,
  regionFilter: AdminRegionId,
  searchQuery: string,
): AdminKycApplication[] {
  const query = searchQuery.trim().toLocaleLowerCase('vi');

  return applications.filter((item) => {
    if (activeTab === 'pending') {
      if (item.status !== 'pending' && item.status !== 'needs_supplement') {
        return false;
      }
    } else if (activeTab !== 'all' && item.status !== activeTab) {
      return false;
    }

    if (regionFilter !== 'all' && item.regionId !== regionFilter) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      item.kycCode,
      item.referenceCode,
      item.fullName,
      item.phoneMasked,
      item.propertyName,
      item.regionLabel,
      item.address,
    ]
      .join(' ')
      .toLocaleLowerCase('vi');

    return haystack.includes(query);
  });
}

export function filterRegionOccupancy(
  regions: AdminRegionOccupancy[],
  regionFilter: AdminRegionId,
): AdminRegionOccupancy[] {
  if (regionFilter === 'all') {
    return regions;
  }
  return regions.filter((item) => item.regionId === regionFilter);
}

export function isChecklistComplete(checklist: AdminKycChecklistState): boolean {
  return (
    checklist.idCardAuthentic &&
    checklist.identityMatchesAccount &&
    checklist.ownershipValid
  );
}

export function validateApproveKycChecklist(checklist: AdminKycChecklistState): string | null {
  if (!isChecklistComplete(checklist)) {
    return 'Vui lòng tích đủ 03 tiêu chí trong Checklist thẩm định bắt buộc trước khi phê duyệt.';
  }
  return null;
}

export function validateRejectKycInput(input: RejectKycInput): string | null {
  const trimmedReason = input.reason.trim();
  if (trimmedReason.length < MIN_REJECTION_REASON_LENGTH) {
    return `Vui lòng nhập lý do từ chối hoặc yêu cầu bổ sung tối thiểu ${MIN_REJECTION_REASON_LENGTH} ký tự.`;
  }
  if (input.internalNote.length > MAX_INTERNAL_NOTE_LENGTH) {
    return `Ghi chú nội bộ tối đa ${MAX_INTERNAL_NOTE_LENGTH} ký tự.`;
  }
  return null;
}

export function clampZoomPercent(nextZoom: number): number {
  return Math.min(180, Math.max(70, nextZoom));
}

export function getNextRotationDeg(currentDeg: number): number {
  return (currentDeg + 90) % 360;
}

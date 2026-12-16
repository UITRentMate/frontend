import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Info, X } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';

import { COMPLAINTS_PAGE_SIZE, COMPLAINT_STATUS_FILTER_OPTIONS } from '../constants';
import { useComplaints } from '../hooks';
import { normalizeComplaintSearch } from '../utils/validation';
import { ComplaintCard } from './ComplaintCard';
import { ComplaintsAuthorityNotice } from './ComplaintsAuthorityNotice';
import { ComplaintsBreadcrumbHeader } from './ComplaintsBreadcrumbHeader';
import { ComplaintsEmptyState } from './ComplaintsEmptyState';
import { ComplaintsFilterBar } from './ComplaintsFilterBar';
import { ComplaintsInfoNoticeBanner } from './ComplaintsInfoNoticeBanner';
import { ComplaintsListSkeleton } from './ComplaintsListSkeleton';
import { ComplaintsPagination } from './ComplaintsPagination';
import type {
  ComplaintFilterStatus,
  ComplaintListItem,
  ComplaintsFeatureProps,
} from '../types';

export const ComplaintsFeature: React.FC<ComplaintsFeatureProps> = ({
  onViewComplaintDetail,
  onNavigateToIncident,
}) => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintFilterStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    const nextSearch = normalizeComplaintSearch(searchInput);
    if (nextSearch === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(nextSearch);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useComplaints({
    page: currentPage,
    limit: COMPLAINTS_PAGE_SIZE,
    status: statusFilter,
    search: debouncedSearch,
  });

  const hasActiveFilters = Boolean(searchInput.trim()) || statusFilter !== 'ALL';
  const hasAppliedFilters = Boolean(debouncedSearch) || statusFilter !== 'ALL';
  const safeLimit =
    data && Number.isFinite(data.limit) && data.limit >= 1
      ? Math.floor(data.limit)
      : COMPLAINTS_PAGE_SIZE;

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (!data) return;
    const totalPages = Math.max(1, Math.ceil(data.total / safeLimit));
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setCurrentPage(nextPage);
    scrollToTop();
  };

  const handleNavigateToIncidents = () => {
    navigate(ROUTES.INCIDENTS);
  };

  const handleNavigateToLinkedIncident = (incidentCode: string) => {
    if (onNavigateToIncident) {
      onNavigateToIncident(incidentCode);
      return;
    }
    const cleanCode = normalizeComplaintSearch(incidentCode);
    navigate(
      cleanCode
        ? `${ROUTES.INCIDENTS}?search=${encodeURIComponent(cleanCode)}`
        : ROUTES.INCIDENTS
    );
  };

  const handleViewDetail = (complaint: ComplaintListItem) => {
    if (onViewComplaintDetail) {
      onViewComplaintDetail(complaint);
      return;
    }
    const rawTarget = complaint.id || complaint.complaintCode || '';
    const targetId = rawTarget
      .replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '')
      .trim()
      .slice(0, 100)
      .trim();
    if (!targetId || targetId === '.' || targetId === '..') {
      setActionNotice(
        `Không tìm thấy mã định danh hợp lệ cho khiếu nại ${complaint.complaintCode}.`
      );
      scrollToTop();
      return;
    }
    navigate(ROUTES.COMPLAINT_DETAIL_BY_ID.replace(':id', encodeURIComponent(targetId)));
  };

  if (isAuthLoading || (isLoading && !data)) {
    return <ComplaintsListSkeleton />;
  }

  if (!isAuthenticated || !user?.id) {
    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div
          aria-hidden="true"
          className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center"
        >
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không xác định được phiên người dùng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Vui lòng đăng nhập lại để tiếp tục theo dõi danh sách khiếu nại của bạn.
        </p>
        <div className="pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => navigate(ROUTES.LOGIN)}
          >
            Đăng nhập lại
          </Button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div
          aria-hidden="true"
          className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center"
        >
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không thể tải danh sách khiếu nại
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Đã xảy ra sự cố kết nối khi tải danh sách khiếu nại của bạn. Vui lòng thử lại.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
            className="w-full sm:w-auto"
          >
            Thử tải lại
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNavigateToIncidents}
            className="w-full sm:w-auto"
          >
            Xem sự cố của tôi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-5">
      <ComplaintsBreadcrumbHeader />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới danh sách khiếu nại mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 bg-settled-soft border border-settled-border rounded-md text-xs sm:text-sm text-brand-700 font-medium flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Info className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Đóng thông báo"
            className="text-brand-600 hover:opacity-80 p-1 rounded-xs shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <ComplaintsInfoNoticeBanner
        activeComplaint={data.activeHighlightComplaint}
        onNavigateToIncidents={handleNavigateToIncidents}
        onViewComplaint={handleViewDetail}
      />

      <ComplaintsFilterBar
        searchQuery={searchInput}
        statusFilter={statusFilter}
        statusOptions={COMPLAINT_STATUS_FILTER_OPTIONS}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchInput}
        onStatusChange={(nextStatus) => {
          setStatusFilter(nextStatus);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
      />

      {data.items.length === 0 ? (
        <ComplaintsEmptyState
          hasActiveFilters={hasAppliedFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <section
          aria-label="Danh sách khiếu nại của tôi"
          aria-busy={isFetching}
          className={`flex flex-col gap-3.5 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {data.items.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              onViewDetail={handleViewDetail}
              onNavigateToIncident={handleNavigateToLinkedIncident}
            />
          ))}
        </section>
      )}

      {data.total > safeLimit && (
        <ComplaintsPagination
          page={data.page}
          limit={safeLimit}
          total={data.total}
          onPageChange={handlePageChange}
        />
      )}

      <ComplaintsAuthorityNotice />
    </div>
  );
};

export default ComplaintsFeature;

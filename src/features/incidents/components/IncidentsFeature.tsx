import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Info, X } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';

import { INCIDENTS_PAGE_SIZE, INCIDENT_STATUS_TABS } from '../constants';
import { useIncidents } from '../hooks';
import { canInspectIncident, normalizeIncidentSearch } from '../utils/validation';
import { IncidentCard } from './IncidentCard';
import { IncidentPendingBanner } from './IncidentPendingBanner';
import { IncidentsBreadcrumbHeader } from './IncidentsBreadcrumbHeader';
import { IncidentsEmptyState } from './IncidentsEmptyState';
import { IncidentsFilterBar } from './IncidentsFilterBar';
import { IncidentsListSkeleton } from './IncidentsListSkeleton';
import { IncidentsPagination } from './IncidentsPagination';
import { IncidentsSlaNotice } from './IncidentsSlaNotice';
import type {
  IncidentFilterStatus,
  IncidentListItem,
  IncidentsFeatureProps,
} from '../types';

export const IncidentsFeature: React.FC<IncidentsFeatureProps> = ({
  onReportIncident,
  onViewIncidentDetail,
  onInspectIncident,
}) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuerySearch = normalizeIncidentSearch(searchParams.get('search') || '');

  const [searchInput, setSearchInput] = useState(initialQuerySearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuerySearch);
  const [statusFilter, setStatusFilter] = useState<IncidentFilterStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const paramSearch = normalizeIncidentSearch(searchParams.get('search') || '');
    if (paramSearch && paramSearch !== debouncedSearch) {
      setSearchInput(paramSearch);
      setDebouncedSearch(paramSearch);
      setCurrentPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    const nextSearch = normalizeIncidentSearch(searchInput);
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
  } = useIncidents({
    page: currentPage,
    limit: INCIDENTS_PAGE_SIZE,
    status: statusFilter,
    search: debouncedSearch,
  });

  const hasActiveFilters = Boolean(searchInput.trim()) || statusFilter !== 'ALL';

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
    if (searchParams.has('search')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('search');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const safeLimit = data && data.limit > 0 ? data.limit : INCIDENTS_PAGE_SIZE;

  const handlePageChange = (nextPage: number) => {
    if (!data) return;
    const totalPages = Math.max(1, Math.ceil(data.total / safeLimit));
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setCurrentPage(nextPage);
    scrollToTop();
  };

  const handleReportIncident = () => {
    setErrorMessage(null);
    if (onReportIncident) {
      onReportIncident();
      return;
    }
    navigate(ROUTES.INCIDENT_REPORT);
    scrollToTop();
  };

  const handleViewDetail = (incident: IncidentListItem) => {
    setErrorMessage(null);
    if (onViewIncidentDetail) {
      onViewIncidentDetail(incident);
      return;
    }
    setActionNotice(
      `Tính năng xem chi tiết sự cố ${incident.incidentCode} (${incident.roomShortLabel}) đang được hoàn thiện.`
    );
    scrollToTop();
  };

  const handleInspectIncident = (incident: IncidentListItem) => {
    if (!canInspectIncident(incident)) {
      setActionNotice(null);
      setErrorMessage(
        `Chỉ Chủ hợp đồng chính mới có quyền xác nhận nghiệm thu cho sự cố ${incident.incidentCode}.`
      );
      scrollToTop();
      return;
    }

    setErrorMessage(null);
    if (onInspectIncident) {
      onInspectIncident(incident);
      return;
    }
    setActionNotice(
      `Tính năng nghiệm thu và kiểm tra kết quả cho sự cố ${incident.incidentCode} (${incident.roomShortLabel}) đang được hoàn thiện.`
    );
    scrollToTop();
  };

  if (isLoading && !data) {
    return <IncidentsListSkeleton />;
  }

  if (!data) {
    return (
      <div className="w-full flex flex-col gap-5">
        <IncidentsBreadcrumbHeader onReportIncident={handleReportIncident} />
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
          <h2 className="text-base sm:text-lg font-bold font-heading text-text-primary">
            Không thể tải danh sách sự cố
          </h2>
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
            Đã xảy ra sự cố kết nối khi tải thông tin sự cố tại phòng thuê của bạn. Vui lòng thử lại.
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
              onClick={() => navigate(ROUTES.CONTRACTS)}
              className="w-full sm:w-auto"
            >
              Xem hợp đồng của tôi
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-5">
      <IncidentsBreadcrumbHeader onReportIncident={handleReportIncident} />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới danh sách sự cố mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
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

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-danger-soft border border-danger-border rounded-md text-xs sm:text-sm text-danger font-medium flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Đóng thông báo lỗi"
            className="text-danger hover:opacity-80 p-1 rounded-xs shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {data.priorityPendingInspection && (
        <IncidentPendingBanner
          incident={data.priorityPendingInspection}
          onInspectIncident={handleInspectIncident}
          onViewDetail={handleViewDetail}
        />
      )}

      <IncidentsFilterBar
        searchQuery={searchInput}
        statusFilter={statusFilter}
        statusTabs={INCIDENT_STATUS_TABS}
        statusCounts={data.statusCounts}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchInput}
        onStatusChange={(nextStatus) => {
          setStatusFilter(nextStatus);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
      />

      {data.items.length === 0 ? (
        <IncidentsEmptyState
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          onReportIncident={handleReportIncident}
        />
      ) : (
        <section
          aria-label="Danh sách sự cố của tôi"
          aria-busy={isFetching}
          className={`flex flex-col gap-3.5 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          {data.items.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              onViewDetail={handleViewDetail}
              onInspectIncident={handleInspectIncident}
            />
          ))}
        </section>
      )}

      {data.total > safeLimit && (
        <IncidentsPagination
          page={data.page}
          limit={safeLimit}
          total={data.total}
          onPageChange={handlePageChange}
        />
      )}

      <IncidentsSlaNotice />
    </div>
  );
};

export default IncidentsFeature;

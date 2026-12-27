import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useContracts } from '../hooks';
import { CONTRACTS_PAGE_SIZE, CONTRACT_STATUS_FILTER_OPTIONS } from '../constants';
import { normalizeContractSearch, requiresContractTenantReview } from '../utils/validation';
import { ContractsBreadcrumbHeader } from './ContractsBreadcrumbHeader';
import { ContractsFilterBar } from './ContractsFilterBar';
import { ContractCard } from './ContractCard';
import { ContractsEmptyState } from './ContractsEmptyState';
import { ContractsPagination } from './ContractsPagination';
import { ContractsLegalNotice } from './ContractsLegalNotice';
import type { ContractFilterStatus, ContractListItem } from '../types';

export const ContractsFeature: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractFilterStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const nextSearch = normalizeContractSearch(searchInput);
    if (nextSearch === debouncedSearch) return;
    // Update keyword and reset page in the same (batched) render so no intermediate
    // request with (page 1 + old keyword) is sent.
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
  } = useContracts({
    page: currentPage,
    limit: CONTRACTS_PAGE_SIZE,
    status: statusFilter,
    search: debouncedSearch,
  });

  const hasActiveFilters = Boolean(searchInput.trim()) || statusFilter !== 'ALL';

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
  };

  const handleStatusChange = (nextStatus: ContractFilterStatus) => {
    setStatusFilter(nextStatus);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (!data) return;
    const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    setCurrentPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectContract = (contract: ContractListItem) => {
    const encodedId = encodeURIComponent(contract.id);
    const targetPath = requiresContractTenantReview(contract)
      ? ROUTES.CONTRACT_CONFIRMATION_BY_ID.replace(':id', encodedId)
      : ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodedId);
    navigate(targetPath);
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải danh sách hợp đồng..." fullScreen />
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
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không thể tải danh sách hợp đồng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Đã xảy ra sự cố kết nối khi tải thông tin hợp đồng thuê phòng của bạn. Vui lòng thử lại.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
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
            onClick={() => navigate(ROUTES.PROFILE)}
            className="w-full sm:w-auto"
          >
            Quay lại trang cá nhân
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ContractsBreadcrumbHeader />
        {user?.role === 'tenant' && (
          <Link
            to={ROUTES.RESIDENT_INVITATIONS}
            className="inline-flex h-9 items-center rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-semibold text-brand-600 hover:bg-indigo-100 whitespace-nowrap"
          >
            Hộp thư lời mời ở cùng
          </Link>
        )}
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới danh sách hợp đồng mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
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

      <ContractsFilterBar
        searchQuery={searchInput}
        statusFilter={statusFilter}
        statusOptions={CONTRACT_STATUS_FILTER_OPTIONS}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onResetFilters={handleResetFilters}
      />

      {data.items.length === 0 ? (
        <ContractsEmptyState
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <section
          aria-label="Danh sách hợp đồng của tôi"
          aria-busy={isFetching}
          className={`overflow-hidden rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-200 transition-opacity ${
            isFetching ? 'opacity-60' : ''
          }`}
        >
          <div
            aria-hidden="true"
            className="hidden lg:grid lg:grid-cols-[minmax(0,1.8fr)_minmax(190px,1fr)_minmax(130px,0.75fr)_minmax(230px,1fr)] lg:gap-4 bg-zinc-50/80 px-5 py-2.5 text-xs font-medium text-text-muted"
          >
            <span>Phòng &amp; khu trọ</span>
            <span>Thời hạn thuê</span>
            <span className="text-right">Giá thuê / tháng</span>
            <span className="text-right">Trạng thái</span>
          </div>
          {data.items.map((contract) => (
            <ContractCard
              key={contract.id}
              contract={contract}
              onSelectContract={handleSelectContract}
            />
          ))}
        </section>
      )}

      {data.total > 0 && (
        <ContractsPagination
          page={data.page}
          limit={data.limit}
          total={data.total}
          onPageChange={handlePageChange}
        />
      )}

      <ContractsLegalNotice />
    </div>
  );
};

export default ContractsFeature;

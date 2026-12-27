import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Gavel,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';

import { Button, EmptyState, UserAvatar } from '@/components/ui';

import {
  ADMIN_LISTING_PAGE_SIZE_OPTIONS,
  ADMIN_LISTING_REPORT_FILTER_OPTIONS,
  ADMIN_LISTING_STATUS_META,
  ADMIN_LISTING_STATUS_TABS,
} from '../constants';
import type {
  AdminListingReportFilter,
  AdminListingsViewProps,
} from '../types';
import { formatNumberVi } from '../utils/helpers';
import { formatMonthlyPriceVnd } from '../utils/listingHelpers';

export function AdminListingsView({
  listings,
  paginatedListings,
  stats,
  areaOptions,
  landlordOptions,
  filters,
  currentPage,
  totalPages,
  pageSize,
  isRefreshing,
  onChangeFilters,
  onResetFilters,
  onChangePage,
  onChangePageSize,
  onRefresh,
  onExportCsv,
  onSelectListing,
}: AdminListingsViewProps) {
  const startIndex = listings.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(listings.length, startIndex + paginatedListings.length - 1);

  const getStatusTabCount = (id: typeof filters.status): number => {
    if (id === 'active') return stats.activeListings;
    if (id === 'hidden_by_landlord') return stats.hiddenByLandlord;
    if (id === 'hidden_by_admin') return stats.hiddenByAdmin;
    if (id === 'reported') return stats.reportedListings;
    return stats.totalListings;
  };

  const hasActiveFacet =
    filters.area !== 'all' ||
    filters.landlordName !== 'all' ||
    filters.reportFilter !== 'all' ||
    filters.search.trim().length > 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-text-primary">
            Quản lý tin đăng
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Theo dõi trạng thái hiển thị và xử lý báo cáo vi phạm đối với tin đăng phòng trọ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportCsv}
            disabled={listings.length === 0}
            className="gap-1.5 bg-white"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất CSV
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>
      </header>

      {/* 4 Minimal KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Thống kê tin đăng">
        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Tổng tin đăng</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold tabular-nums text-text-primary">
            {formatNumberVi(stats.totalListings)}
          </p>
          <p className="mt-2 text-xs text-text-muted">Toàn hệ thống RentMate</p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Đang hiển thị</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-success-soft text-secondary-600">
              <Eye className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
              {formatNumberVi(stats.activeListings)}
            </span>
            <span className="rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[11px] font-semibold tabular-nums text-secondary-700">
              {stats.activePercent}%
            </span>
          </div>
          <p className="mt-2 text-xs text-text-muted">Công khai tìm kiếm sinh viên</p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Đã ẩn bởi chủ trọ</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-text-secondary">
              <EyeOff className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold tabular-nums text-text-primary">
            {formatNumberVi(stats.hiddenByLandlord)}
          </p>
          <p className="mt-2 text-xs text-text-muted">Đã đủ khách hoặc tạm tu sửa</p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-text-muted">Đã ẩn bởi Admin</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <Gavel className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-heading text-3xl font-bold tabular-nums text-danger">
            {formatNumberVi(stats.hiddenByAdmin)}
          </p>
          <p className="mt-2 text-xs text-warning-text">
            {stats.reportedListings > 0
              ? `${stats.reportedListings} tin có báo cáo chờ duyệt`
              : 'Không có báo cáo chờ duyệt'}
          </p>
        </article>
      </section>

      {/* Status Filter Tabs */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Lọc theo trạng thái tin đăng"
      >
        {ADMIN_LISTING_STATUS_TABS.map((tab) => {
          const isActive = filters.status === tab.id;
          const count = getStatusTabCount(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeFilters({ status: tab.id })}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
                  : 'border-border-subtle bg-white text-text-secondary hover:border-brand-300 hover:text-brand-600'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : tab.id === 'reported' && count > 0
                      ? 'bg-warning-soft text-warning-text'
                      : 'bg-canvas text-text-primary'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Facet Filters Card */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-xs">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <label htmlFor="admin-listing-search" className="sr-only">
              Tìm kiếm tin đăng
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                id="admin-listing-search"
                type="search"
                value={filters.search}
                onChange={(event) => onChangeFilters({ search: event.target.value })}
                placeholder="Tìm mã tin, tên phòng hoặc chủ trọ..."
                className="w-full rounded-xl border border-border-subtle bg-canvas/50 py-2 pl-9 pr-3 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          <select
            value={filters.area}
            onChange={(event) => onChangeFilters({ area: event.target.value })}
            aria-label="Lọc theo khu vực"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            <option value="all">Tất cả khu vực</option>
            {areaOptions.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>

          <select
            value={filters.landlordName}
            onChange={(event) => onChangeFilters({ landlordName: event.target.value })}
            aria-label="Lọc theo chủ trọ"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            <option value="all">Tất cả chủ trọ</option>
            {landlordOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={filters.reportFilter}
            onChange={(event) =>
              onChangeFilters({
                reportFilter: event.target.value as AdminListingReportFilter,
              })
            }
            aria-label="Lọc theo tình trạng báo cáo"
            className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            {ADMIN_LISTING_REPORT_FILTER_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {(hasActiveFacet || filters.status !== 'all') && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-text-muted">Đang lọc:</span>
              {filters.search.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ search: '' })}
                  className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                >
                  Từ khóa: &ldquo;{filters.search.trim()}&rdquo;
                  <X className="h-3 w-3" />
                </button>
              )}
              {filters.area !== 'all' && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ area: 'all' })}
                  className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                >
                  {filters.area}
                  <X className="h-3 w-3" />
                </button>
              )}
              {filters.landlordName !== 'all' && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ landlordName: 'all' })}
                  className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                >
                  {filters.landlordName}
                  <X className="h-3 w-3" />
                </button>
              )}
              {filters.reportFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => onChangeFilters({ reportFilter: 'all' })}
                  className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700"
                >
                  {filters.reportFilter === 'has_reports'
                    ? 'Có báo cáo vi phạm'
                    : 'Chưa có báo cáo'}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-text-secondary transition-colors hover:bg-canvas hover:text-brand-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Đặt lại bộ lọc
            </button>
          </div>
        )}
      </section>

      {/* Listings Table */}
      <section className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-soft-sm">
        {paginatedListings.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="Không tìm thấy tin đăng phù hợp"
              description="Thử thay đổi bộ lọc trạng thái, khu vực hoặc từ khóa để xem kết quả khác."
              actionLabel="Đặt lại bộ lọc"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-canvas/55 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th scope="col" className="px-5 py-3.5">Tin đăng</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Chủ trọ</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Khu vực</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Giá thuê/tháng</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Ngày đăng</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Trạng thái</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Báo cáo</th>
                  <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedListings.map((listing) => {
                  const statusMeta = ADMIN_LISTING_STATUS_META[listing.status];
                  const thumb = listing.images[0]?.url;

                  return (
                    <tr
                      key={listing.id}
                      className="transition-colors hover:bg-canvas/45"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={listing.title}
                              className="h-12 w-14 shrink-0 rounded-xl border border-border-subtle object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-12 w-14 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-canvas text-text-muted">
                              <Building2 className="h-4 w-4" />
                            </span>
                          )}
                          <div className="min-w-0 max-w-[260px]">
                            <button
                              type="button"
                              onClick={() => onSelectListing(listing.id)}
                              className="line-clamp-1 text-left font-heading text-xs font-semibold text-text-primary transition-colors hover:text-brand-600 sm:text-sm"
                            >
                              {listing.title}
                            </button>
                            <p className="mt-0.5 font-mono text-[11px] text-text-muted">
                              Mã: {listing.code}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={listing.landlord.fullName}
                            sizeClassName="h-7 w-7 text-[10px] shrink-0"
                          />
                          <span className="font-medium text-text-primary">
                            {listing.landlord.fullName}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-text-secondary whitespace-nowrap">
                        {listing.area}
                      </td>

                      <td className="px-4 py-3.5 font-bold tabular-nums text-brand-600 whitespace-nowrap">
                        {formatMonthlyPriceVnd(listing.monthlyPriceVnd)}
                      </td>

                      <td className="px-4 py-3.5 tabular-nums text-text-secondary whitespace-nowrap">
                        {listing.postedDateLabel}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {listing.pendingReportsCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-warning-border bg-warning-soft px-2.5 py-0.5 text-[11px] font-semibold text-warning-text">
                            <AlertTriangle className="h-3 w-3" />
                            {listing.pendingReportsCount} báo cáo
                          </span>
                        ) : (
                          <span className="text-[11px] text-text-muted">Chưa có báo cáo</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant={listing.pendingReportsCount > 0 ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => onSelectListing(listing.id)}
                          className="whitespace-nowrap px-3 py-1.5 text-[11px]"
                        >
                          Xem chi tiết
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {listings.length > 0 && (
          <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">
              Hiển thị{' '}
              <strong className="font-semibold text-text-primary">
                {startIndex} – {endIndex}
              </strong>{' '}
              trên tổng số{' '}
              <strong className="font-semibold text-text-primary">{listings.length}</strong>{' '}
              tin đăng
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-text-muted">
                <span>Số dòng:</span>
                <select
                  value={pageSize}
                  onChange={(event) => onChangePageSize(Number(event.target.value))}
                  aria-label="Số tin đăng mỗi trang"
                  className="rounded-lg border border-border-subtle bg-white px-2 py-1 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                >
                  {ADMIN_LISTING_PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size} / trang
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1.5" aria-label="Phân trang tin đăng">
                <button
                  type="button"
                  onClick={() => onChangePage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label="Trang trước"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => onChangePage(page)}
                    aria-current={page === currentPage ? 'page' : undefined}
                    className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                      page === currentPage
                        ? 'bg-brand-500 text-white'
                        : 'border border-border-subtle bg-white text-text-secondary hover:bg-canvas'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => onChangePage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  aria-label="Trang sau"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}

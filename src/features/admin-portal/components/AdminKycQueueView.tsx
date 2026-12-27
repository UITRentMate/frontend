import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCheck2,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';

import { Button, EmptyState, UserAvatar } from '@/components/ui';

import {
  ADMIN_KYC_FILTER_TABS,
  ADMIN_KYC_STATUS_META,
  ADMIN_REGION_OPTIONS,
} from '../constants';
import type { AdminKycQueueViewProps, AdminRegionId } from '../types';

const DOC_TAG_CLASS = {
  brand: 'border-brand-200 bg-brand-50 text-brand-700',
  eco: 'border-success-border bg-success-soft text-secondary-700',
  neutral: 'border-border-subtle bg-slate-50 text-text-secondary',
  danger: 'border-danger-border bg-danger-soft text-danger',
} as const;

export function AdminKycQueueView({
  overview,
  applications,
  activeTab,
  regionFilter,
  searchQuery,
  tabCounts,
  isRefreshing,
  onChangeTab,
  onChangeRegion,
  onChangeSearch,
  onResetFilters,
  onRefresh,
  onSelectApplication,
}: AdminKycQueueViewProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Header + Minimal Metrics (Image #2) */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Quản lý Duyệt Chủ trọ
            </h1>
            <span className="rounded-full border border-warning-border bg-warning-soft px-3 py-0.5 text-xs font-semibold text-warning-text">
              {tabCounts.pending} hồ sơ chờ duyệt
            </span>
            <span className="rounded-full border border-border-subtle bg-white px-2.5 py-0.5 text-xs font-semibold text-text-secondary">
              SLA 24h
            </span>
          </div>
          <p className="mt-1 text-sm text-text-muted">
            Hàng đợi đối soát CCCD và giấy tờ quyền sở hữu nhà trọ cho sinh viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-white px-4 py-2.5 shadow-soft-xs">
            <Clock3 className="h-4 w-4 text-brand-500" />
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-wide text-text-muted">
                Tốc độ xử lý TB
              </p>
              <p className="text-sm font-bold text-text-primary">
                {overview.kpis.avgProcessingMinutes} phút / hồ sơ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-white px-4 py-2.5 shadow-soft-xs">
            <ShieldCheck className="h-4 w-4 text-secondary-500" />
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-wide text-text-muted">
                Tỷ lệ thông qua
              </p>
              <p className="text-sm font-bold text-secondary-700">
                {overview.kpis.approvalRatePercent}%
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Queue Card */}
      <section className="rounded-2xl border border-border-subtle bg-white shadow-soft-sm">
        {/* Tabs + Search + Region Filter */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
            role="tablist"
            aria-label="Lọc trạng thái hồ sơ KYC"
          >
            {ADMIN_KYC_FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive ? tab.activeClass : tab.idleClass
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-canvas text-text-primary'
                    }`}
                  >
                    {tabCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => onChangeSearch(event.target.value)}
                placeholder="Tìm tên, SĐT, mã #KYC..."
                className="w-full rounded-xl border border-border-subtle bg-canvas/40 py-2 pl-9 pr-3 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <select
              aria-label="Lọc hồ sơ theo khu vực"
              value={regionFilter}
              onChange={(event) => onChangeRegion(event.target.value as AdminRegionId)}
              className="rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            >
              {ADMIN_REGION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              isLoading={isRefreshing}
              onClick={onRefresh}
              className="gap-1.5 text-text-secondary hover:text-brand-600"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Làm mới
            </Button>
          </div>
        </div>

        {/* Table */}
        {applications.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<FileCheck2 className="h-8 w-8 text-brand-500" />}
              title="Không có hồ sơ phù hợp"
              description="Thử chuyển tab trạng thái khác hoặc xóa từ khóa tìm kiếm để xem toàn bộ hàng đợi."
              actionLabel="Đặt lại bộ lọc"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-canvas/50 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="px-5 py-3.5">Ứng viên / Chủ hộ</th>
                  <th className="px-4 py-3.5">Cụm nhà trọ đăng ký</th>
                  <th className="px-4 py-3.5">Hồ sơ tải lên</th>
                  <th className="px-4 py-3.5">Thời gian nộp</th>
                  <th className="px-4 py-3.5">Trạng thái</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.map((item) => {
                  const statusMeta = ADMIN_KYC_STATUS_META[item.status];
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-canvas/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={item.fullName} sizeClassName="h-9 w-9 text-xs" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-text-primary">{item.fullName}</span>
                              {item.trustScore >= 4.5 && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-brand-500" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-text-muted">
                              {item.phoneMasked} • {item.kycCode}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-semibold text-text-primary">{item.propertyName}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-text-muted">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {item.regionLabel} • {item.roomCount} phòng
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {item.documentTags.map((tag) => (
                            <span
                              key={tag.label}
                              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${DOC_TAG_CLASS[tag.tone]}`}
                            >
                              {tag.tone === 'danger' && <AlertTriangle className="h-3 w-3" />}
                              {tag.label}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-text-primary">
                          {item.submittedAtLabel}
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-medium ${
                            item.isOverdue ? 'text-danger' : 'text-text-muted'
                          }`}
                        >
                          {item.slaLabel}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Button
                          type="button"
                          variant={item.status === 'pending' ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => onSelectApplication(item.id)}
                          className="gap-1.5 whitespace-nowrap rounded-xl"
                        >
                          Xem hồ sơ
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-canvas/40 px-5 py-3 text-xs text-text-muted">
          <span>
            Hiển thị <strong className="text-text-primary">{applications.length}</strong> trên tổng
            số <strong className="text-text-primary">{tabCounts.all}</strong> hồ sơ KYC
          </span>
          <span>Đồng bộ: {overview.lastSyncedLabel}</span>
        </div>
      </section>
    </div>
  );
}

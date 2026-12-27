import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';

import { Button } from '@/components/ui';

import { ADMIN_DATE_RANGE_OPTIONS, ADMIN_REGION_OPTIONS } from '../constants';
import type { AdminDashboardViewProps, AdminDateRangeId, AdminRegionId } from '../types';
import { formatNumberVi } from '../utils/helpers';
import { AdminAuditLogModal } from './AdminAuditLogModal';
import { AdminDonutChart } from './AdminDonutChart';
import { AdminTrendChart } from './AdminTrendChart';

const AUDIT_STATUS_CLASS = {
  success: 'border-success-border bg-success-soft text-secondary-700',
  warning: 'border-warning-border bg-warning-soft text-warning-text',
  danger: 'border-danger-border bg-danger-soft text-danger',
} as const;

const ACTOR_BADGE_CLASS = {
  SA: 'bg-brand-50 text-brand-700 border-brand-200',
  MOD: 'bg-info-soft text-sky-700 border-info-border',
  BOT: 'bg-slate-100 text-text-secondary border-slate-200',
} as const;

export function AdminDashboardView({
  overview,
  regionFilter,
  dateRange,
  isRefreshing,
  filteredRegions,
  pendingKycCount,
  onChangeRegion,
  onChangeDateRange,
  onRefresh,
  onOpenKycQueue,
}: AdminDashboardViewProps) {
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  const selectedRegion = filteredRegions.length === 1 ? filteredRegions[0] : null;
  const activeTrendPoints = (overview.trendsByRange[dateRange] ?? []).map((point) => {
    if (!selectedRegion) {
      return point;
    }
    return {
      ...point,
      tenants: Math.round(point.tenants * selectedRegion.trendFactor),
      verifiedLandlords: Math.round(point.verifiedLandlords * selectedRegion.trendFactor),
    };
  });

  const { kpis } = overview;
  const recentLogs = overview.auditLogs.slice(0, 4);

  return (
    <div className="flex flex-col gap-5">
      {/* Minimalist Top Header */}
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Tổng quan Vận hành
          </h1>
          <p className="mt-0.5 text-sm text-text-muted">
            Theo dõi tăng trưởng, mật độ phòng trọ và hàng đợi thẩm định KYC chủ trọ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative inline-flex items-center">
            <MapPin className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-text-muted" />
            <select
              aria-label="Lọc theo khu vực"
              value={regionFilter}
              onChange={(event) => onChangeRegion(event.target.value as AdminRegionId)}
              className="rounded-xl border border-border-subtle bg-white py-2 pl-8 pr-3 text-xs font-semibold text-text-primary shadow-soft-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            >
              {ADMIN_REGION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="relative inline-flex items-center">
            <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-text-muted" />
            <select
              aria-label="Lọc khoảng thời gian"
              value={dateRange}
              onChange={(event) => onChangeDateRange(event.target.value as AdminDateRangeId)}
              className="rounded-xl border border-border-subtle bg-white py-2 pl-8 pr-3 text-xs font-semibold text-text-primary shadow-soft-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            >
              {ADMIN_DATE_RANGE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isRefreshing}
            onClick={onRefresh}
            className="gap-1.5 rounded-xl border-border-subtle text-text-secondary hover:text-brand-600"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Làm mới
          </Button>
        </div>
      </header>

      {/* Action Alerts Row (Image #1) */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning-border bg-warning-soft/80 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-warning-text shadow-soft-xs">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-text-primary">
                {pendingKycCount} hồ sơ KYC chủ trọ chờ xét duyệt
              </p>
              <p className="text-xs text-text-muted">Hạn cam kết đối soát SLA 24h</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenKycQueue}
            className="gap-1 text-xs font-semibold text-warning-text hover:bg-white/70"
          >
            Xem xét ({pendingKycCount})
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger-border bg-danger-soft/80 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-danger shadow-soft-xs">
              <AlertCircle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-text-primary">
                {kpis.urgentDisputesCount} khiếu nại cọc tiền cần theo dõi
              </p>
              <p className="text-xs text-text-muted">Khu KTX ĐHQG &amp; Cụm Bách Khoa</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsAuditModalOpen(true)}
            className="gap-1 text-xs font-bold text-danger hover:bg-white/70"
          >
            Xem nhật ký
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* 4 Minimalist KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Tổng người dùng
            </span>
            <span className="rounded-full bg-secondary-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-secondary-700">
              +{kpis.userGrowthPercent}%
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
            {formatNumberVi(kpis.totalUsers)}
          </p>
          <p className="mt-1.5 text-xs text-text-muted">
            {(kpis.tenantUsers / 1000).toFixed(1)}k Khách thuê •{' '}
            {(kpis.landlordUsers / 1000).toFixed(1)}k Chủ trọ
          </p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Phòng quản lý
            </span>
            <span className="text-xs font-bold text-secondary-700">
              {kpis.occupancyRate}% lấp đầy
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
            {formatNumberVi(kpis.totalRooms)}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-secondary-500"
              style={{ width: `${Math.min(100, kpis.occupancyRate)}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-text-muted">
            {formatNumberVi(kpis.propertyClusters)} cụm phòng trên hệ thống
          </p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Luồng giao dịch
            </span>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-brand-700">
              Tháng 10
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
            {formatNumberVi(kpis.monthlyTransactions)}
          </p>
          <p className="mt-1.5 text-xs text-text-muted">
            {formatNumberVi(kpis.newContractsCount)} hợp đồng mới ký tháng này
          </p>
        </article>

        <article className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Vụ việc an toàn
            </span>
            <span className="rounded-full bg-danger-soft px-2 py-0.5 text-[11px] font-semibold tabular-nums text-danger">
              {kpis.urgentCasesCount} ưu tiên cao
            </span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text-primary">
            {formatNumberVi(kpis.safetyCasesCount)}
          </p>
          <p className="mt-1.5 text-xs text-text-muted">
            {kpis.resolutionRatePercent}% tỷ lệ hòa giải thành công
          </p>
        </article>
      </section>

      {/* Growth Chart + Regional Occupancy */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-bold text-text-primary">
                Xu hướng tăng trưởng
              </h2>
              <p className="text-xs text-text-muted">
                Số liệu đăng ký người thuê và chủ trọ xác thực{' '}
                {selectedRegion ? `tại ${selectedRegion.regionLabel}` : '(toàn hệ thống)'}
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-text-secondary">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
                Khách thuê
              </span>
              <span className="inline-flex items-center gap-1.5 text-text-secondary">
                <span className="h-2.5 w-2.5 rounded-full bg-secondary-500" />
                Chủ trọ xác thực
              </span>
            </div>
          </div>

          <AdminTrendChart key={dateRange} points={activeTrendPoints} />
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div>
            <h2 className="font-heading text-base font-bold text-text-primary">
              Tỷ lệ lấp đầy khu vực
            </h2>
            <p className="text-xs text-text-muted">
              Mật độ lấp đầy tại {filteredRegions.length} cụm đại học trọng điểm
            </p>

            <ul className="mt-5 flex flex-col gap-4">
              {filteredRegions.map((region) => {
                const isHigh = region.occupancyPercent >= 90;
                return (
                  <li key={region.regionId} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-text-primary">
                        {region.regionLabel}{' '}
                        <span className="font-normal text-text-muted">
                          ({region.universityCluster})
                        </span>
                      </span>
                      <span
                        className={`font-bold ${
                          isHigh ? 'text-secondary-700' : 'text-brand-600'
                        }`}
                      >
                        {region.occupancyPercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isHigh ? 'bg-secondary-500' : 'bg-brand-500'
                        }`}
                        style={{ width: `${region.occupancyPercent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-text-muted">Chỉ tiêu toàn khu vực: &gt;85%</span>
            <span className="inline-flex items-center gap-1 font-bold text-secondary-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đạt chuẩn
            </span>
          </div>
        </section>
      </div>

      {/* Safety Breakdown Donut + Recent Audit Logs */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.65fr]">
        <section className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-text-primary">
                Phân bổ Sự cố &amp; Khiếu nại
              </h2>
              <span className="text-xs font-medium text-text-muted">Tháng 10</span>
            </div>
            <p className="mt-0.5 text-xs text-text-muted">
              Phân loại {kpis.safetyCasesCount} vụ việc can thiệp vận hành
            </p>
            <div className="mt-4">
              <AdminDonutChart
                items={overview.safetyBreakdown}
                totalCount={kpis.safetyCasesCount}
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-text-muted">
              Tỷ lệ giải quyết: <strong className="text-text-primary">{kpis.resolutionRatePercent}%</strong>
            </span>
            <button
              type="button"
              onClick={() => setIsAuditModalOpen(true)}
              className="font-semibold text-brand-600 hover:underline"
            >
              Xem nhật ký →
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-bold text-text-primary">
                Nhật ký Hoạt động Gần nhất
              </h2>
              <p className="text-xs text-text-muted">
                Luồng can thiệp và phê duyệt trực tiếp của ban quản trị
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAuditModalOpen(true)}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Xem tất cả nhật ký →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="py-2.5 pr-3">Thời gian</th>
                  <th className="py-2.5 pr-3">Tác nhân</th>
                  <th className="py-2.5 pr-3">Hành động</th>
                  <th className="py-2.5 pr-3">Đối tượng</th>
                  <th className="py-2.5 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="transition-colors hover:bg-canvas/50">
                    <td className="whitespace-nowrap py-3.5 pr-3 text-text-muted">
                      {log.timeLabel}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pr-3">
                      <span className="inline-flex items-center gap-2 font-semibold text-text-primary">
                        <span
                          className={`inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${ACTOR_BADGE_CLASS[log.actorCode]}`}
                        >
                          {log.actorCode}
                        </span>
                        {log.actorName}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-text-primary">{log.actionTitle}</p>
                      <p className="text-[11px] text-text-muted">{log.actionDetail}</p>
                    </td>
                    <td className="py-3.5 pr-3 font-medium text-text-secondary">
                      {log.targetLabel}
                    </td>
                    <td className="whitespace-nowrap py-3.5 text-right">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${AUDIT_STATUS_CLASS[log.status]}`}
                      >
                        {log.statusLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <AdminAuditLogModal
        isOpen={isAuditModalOpen}
        logs={overview.auditLogs}
        onClose={() => setIsAuditModalOpen(false)}
      />
    </div>
  );
}

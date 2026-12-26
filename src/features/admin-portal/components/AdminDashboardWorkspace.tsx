import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  FileWarning,
  Home,
  RefreshCw,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';

import { Button, EmptyState, Loading } from '@/components/ui';
import {
  useAdminDashboardOverview,
  useAdminDashboardTrends,
} from '@/features/admin-api/hooks/useAdminApi';
import type { DashboardTrendPeriod } from '@/features/admin-api/types';
import { ROUTES } from '@/routes/paths';

import { AdminStatusBanner } from './AdminLiveShared';

const PERIOD_OPTIONS: ReadonlyArray<{ value: DashboardTrendPeriod; label: string }> = [
  { value: 'LAST_7_DAYS', label: '7 ngày qua' },
  { value: 'LAST_30_DAYS', label: '30 ngày qua' },
  { value: 'LAST_6_MONTHS', label: '6 tháng qua' },
];

export function AdminDashboardWorkspace() {
  const [period, setPeriod] = useState<DashboardTrendPeriod>('LAST_30_DAYS');
  const [locationInput, setLocationInput] = useState('');
  const [appliedLocation, setAppliedLocation] = useState<string | undefined>(undefined);

  const overviewQuery = useAdminDashboardOverview(
    appliedLocation ? { locationKeyword: appliedLocation } : undefined,
  );
  const trendsQuery = useAdminDashboardTrends({
    period,
    ...(appliedLocation ? { locationKeyword: appliedLocation } : {}),
  });

  const data = overviewQuery.data;
  const trends = trendsQuery.data;

  const handleApplyLocation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = locationInput.trim();
    setAppliedLocation(trimmed.length > 0 ? trimmed : undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            {data
              ? `Số liệu thời gian thực từ RentMate (${data.appliedFilters.from} → ${data.appliedFilters.to})`
              : 'Số liệu thời gian thực từ RentMate'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleApplyLocation} className="flex items-center gap-2">
            <input
              type="text"
              maxLength={100}
              value={locationInput}
              onChange={(event) => setLocationInput(event.target.value)}
              placeholder="Lọc khu vực (vd: Thủ Đức)"
              className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
            />
            <Button type="submit" variant="outline" size="sm">
              Lọc
            </Button>
          </form>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={overviewQuery.isFetching || trendsQuery.isFetching}
            onClick={() => {
              void overviewQuery.refetch();
              void trendsQuery.refetch();
            }}
          >
            <RefreshCw
              className={`mr-1.5 h-3.5 w-3.5 ${
                overviewQuery.isFetching || trendsQuery.isFetching ? 'animate-spin' : ''
              }`}
            />
            Làm mới
          </Button>
        </div>
      </div>

      {overviewQuery.isLoading && !data ? (
        <Loading message="Đang tải số liệu tổng quan quản trị..." />
      ) : overviewQuery.isError && !data ? (
        <div className="space-y-3">
          <AdminStatusBanner
            tone="error"
            message={
              overviewQuery.error instanceof Error
                ? overviewQuery.error.message
                : 'Không thể tải dữ liệu quản trị.'
            }
          />
          <EmptyState
            title="Không thể tải dữ liệu quản trị"
            description="Hãy điều chỉnh bộ lọc khu vực hoặc kiểm tra kết nối máy chủ và thử lại."
            actionLabel="Thử lại"
            onAction={() => {
              void overviewQuery.refetch();
              void trendsQuery.refetch();
            }}
          />
        </div>
      ) : data ? (
        <>
          {overviewQuery.isError && (
            <AdminStatusBanner
              tone="error"
              message={
                overviewQuery.error instanceof Error
                  ? overviewQuery.error.message
                  : 'Không thể làm mới số liệu tổng quan.'
              }
            />
          )}

          {/* Action alerts */}
          {(data.workflowMetrics.pendingLandlordVerifications > 0 ||
            data.safetyMetrics.pendingComplaints > 0) && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.workflowMetrics.pendingLandlordVerifications > 0 && (
                <Link
                  to={ROUTES.ADMIN_LANDLORD_KYC}
                  className="flex items-center justify-between rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-xs font-semibold text-warning-text transition hover:brightness-95"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    {data.workflowMetrics.pendingLandlordVerifications} hồ sơ chủ trọ chờ xét duyệt
                  </span>
                  <span className="underline">Xử lý ngay</span>
                </Link>
              )}
              {data.safetyMetrics.pendingComplaints > 0 && (
                <Link
                  to={ROUTES.ADMIN_COMPLAINTS}
                  className="flex items-center justify-between rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-semibold text-danger transition hover:brightness-95"
                >
                  <span className="flex items-center gap-2">
                    <FileWarning className="h-4 w-4 shrink-0" />
                    {data.safetyMetrics.pendingComplaints} khiếu nại đang chờ xử lý
                  </span>
                  <span className="underline">Xem hàng đợi</span>
                </Link>
              )}
            </div>
          )}

          {/* Primary KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-semibold">Tổng người dùng</span>
                <Users className="h-4 w-4 text-brand-500" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-text-primary">
                {data.userMetrics.totalUsers}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                +{data.userMetrics.newUsersInPeriod} mới • {data.userMetrics.lockedUsers} đang khóa
              </p>
            </div>

            <div className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-semibold">Tổng phòng & Tỷ lệ lấp đầy</span>
                <Home className="h-4 w-4 text-secondary-500" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-text-primary">
                {data.propertyMetrics.occupancyRate}%
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {data.propertyMetrics.rentedRooms}/{data.propertyMetrics.totalRooms} phòng •{' '}
                {data.propertyMetrics.adminLockedRooms} bị khóa
              </p>
            </div>

            <div className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-semibold">Chủ trọ & Hợp đồng mới</span>
                <Building2 className="h-4 w-4 text-brand-500" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-text-primary">
                {data.userMetrics.approvedLandlords}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {data.workflowMetrics.newActiveContracts} HĐ kích hoạt •{' '}
                {data.workflowMetrics.confirmedDepositCount} cọc đã duyệt
              </p>
            </div>

            <div className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
              <div className="flex items-center justify-between text-text-muted">
                <span className="text-xs font-semibold">Sự cố & Nợ xấu</span>
                <Wrench className="h-4 w-4 text-warning-text" />
              </div>
              <p className="mt-2 font-heading text-2xl font-bold tabular-nums text-text-primary">
                {data.safetyMetrics.openRepairTickets}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                Phiếu sự cố mở • {data.safetyMetrics.badDebtUsers} tài khoản nợ xấu
              </p>
            </div>
          </div>

          {/* Trends Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-text-primary">
              Xu hướng vận hành & Mật độ khu trọ
            </h2>
            <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-white p-1">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPeriod(opt.value)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    period === opt.value
                      ? 'bg-brand-500 text-white'
                      : 'text-text-secondary hover:bg-canvas'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {trendsQuery.isError && (
            <AdminStatusBanner
              tone="error"
              message={
                trendsQuery.error instanceof Error
                  ? trendsQuery.error.message
                  : 'Không thể tải biểu đồ xu hướng.'
              }
            />
          )}

          {trendsQuery.isLoading && !trends ? (
            <Loading message="Đang tải xu hướng vận hành..." />
          ) : trends ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <section className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs space-y-3">
                <h3 className="text-sm font-bold text-text-primary">
                  Tăng trưởng người dùng & Hợp đồng
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border-subtle text-text-muted">
                      <tr>
                        <th scope="col" className="py-2 pr-3 font-semibold">Mốc thời gian</th>
                        <th scope="col" className="py-2 pr-3 font-semibold">Người dùng mới</th>
                        <th scope="col" className="py-2 pr-3 font-semibold">HĐ kích hoạt</th>
                        <th scope="col" className="py-2 font-semibold">KN / Sự cố</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle/60">
                      {trends.userGrowth.map((point, index) => {
                        const contractPoint = trends.contractActivations[index];
                        const safetyPoint = trends.complaintAndRepairTrends[index];
                        return (
                          <tr key={point.label}>
                            <td className="py-2 pr-3 font-mono text-text-secondary">{point.label}</td>
                            <td className="py-2 pr-3 font-semibold tabular-nums text-text-primary">
                              {point.count}
                            </td>
                            <td className="py-2 pr-3 font-semibold tabular-nums text-brand-600">
                              {contractPoint?.count ?? 0}
                            </td>
                            <td className="py-2 tabular-nums text-text-secondary">
                              {safetyPoint?.complaintsCount ?? 0} / {safetyPoint?.repairTicketsCount ?? 0}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-text-primary">
                    Tỷ lệ lấp đầy theo khu trọ
                  </h3>
                  <span className="text-xs text-text-muted">
                    {trends.totalMatchedProperties} khu trọ
                  </span>
                </div>
                {trends.occupancyByArea.length === 0 ? (
                  <p className="py-8 text-center text-xs text-text-muted">
                    Không có khu trọ phù hợp với bộ lọc khu vực.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {trends.occupancyByArea.map((area) => (
                      <div
                        key={area.propertyId}
                        className="space-y-1.5 rounded-xl border border-border-subtle/70 bg-canvas/40 p-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-semibold text-text-primary">
                            {area.propertyName}
                          </span>
                          <span className="shrink-0 font-bold tabular-nums text-brand-600">
                            {area.occupancyRate}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-border-subtle">
                          <div
                            className="h-full rounded-full bg-brand-500 transition-all"
                            style={{ width: `${Math.min(100, Math.max(0, area.occupancyRate))}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-text-muted">
                          Thuê: {area.rentedRooms} • Trống: {area.vacantRooms} • Giữ chỗ: {area.heldRooms} • Bảo trì: {area.maintenanceRooms}
                          {area.adminLockedRooms > 0 ? ` • Khóa: ${area.adminLockedRooms}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

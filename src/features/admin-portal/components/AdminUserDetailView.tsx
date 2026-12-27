import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  History,
  IdCard,
  Lock,
  RefreshCw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';

import { Button, UserAvatar } from '@/components/ui';

import { ADMIN_USER_STATUS_META } from '../constants';
import type {
  AdminUserActivityActorTone,
  AdminUserActivityDotTone,
  AdminUserDetailViewProps,
} from '../types';
import { maskNationalId } from '../utils/helpers';
import { getUserRoleLabel, isUserLocked } from '../utils/userHelpers';

const ACTOR_BADGE_CLASS: Record<AdminUserActivityActorTone, string> = {
  auto: 'border-danger-border bg-danger-soft text-danger',
  admin: 'border-brand-200 bg-brand-50 text-brand-700',
  tenant: 'border-info-border bg-info-soft text-sky-700',
  payment: 'border-success-border bg-success-soft text-secondary-700',
};

const DOT_CLASS: Record<AdminUserActivityDotTone, string> = {
  danger: 'bg-danger',
  warning: 'bg-warning',
  success: 'bg-secondary-500',
  info: 'bg-brand-500',
};

export function AdminUserDetailView({
  user,
  isRefreshing,
  onBackToList,
  onRefresh,
  onOpenAction,
  onViewDocuments,
  onOpenReport,
  onOpenRoommateProfile,
}: AdminUserDetailViewProps) {
  const [maskId, setMaskId] = useState(true);

  const statusMeta = ADMIN_USER_STATUS_META[user.status];
  const locked = isUserLocked(user.status);
  const isLandlord = user.role === 'landlord';
  const displayedNationalId = maskId ? maskNationalId(user.nationalId) : user.nationalId;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Breadcrumb Bar */}
      <nav
        aria-label="Đường dẫn trang"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={onBackToList}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3.5 py-1.5 font-semibold text-brand-600 shadow-soft-xs transition-colors hover:border-brand-300 hover:bg-brand-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách
          </button>
          <span className="hidden text-text-muted sm:inline">
            Vận hành / Quản lý tài khoản /{' '}
            <strong className="font-semibold text-text-primary">
              Chi tiết: {user.fullName}
            </strong>
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="gap-1.5 bg-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </nav>

      {/* Identity Header Card */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <UserAvatar name={user.fullName} sizeClassName="h-14 w-14 text-lg shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-xl font-bold text-text-primary">
                {user.fullName}
              </h1>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  isLandlord
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-border-subtle bg-slate-50 text-text-secondary'
                }`}
              >
                {getUserRoleLabel(user.role)}
              </span>
              {user.tenantProfile?.isContractOwner && (
                <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                  Chủ hợp đồng
                </span>
              )}
              {user.isReported && user.reportCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-danger-border bg-danger-soft px-2.5 py-0.5 text-[11px] font-bold text-danger">
                  <AlertTriangle className="h-3 w-3" />
                  Bị báo cáo ({user.reportCount})
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.label}
              </span>
              {user.tenantProfile?.activeComplaintNote && (
                <span className="rounded-full border border-warning-border bg-warning-soft px-2.5 py-0.5 text-[11px] font-semibold text-warning-text">
                  {user.tenantProfile.activeComplaintNote}
                </span>
              )}
            </div>

            <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-text-muted">
              <span>
                Mã TK:{' '}
                <strong className="font-mono font-semibold text-text-secondary">
                  {user.accountCode}
                </strong>
              </span>
              <span aria-hidden="true">•</span>
              <span>Ngày đăng ký: {user.registeredAtLabel}</span>
              <span aria-hidden="true">•</span>
              <span>Đăng nhập gần nhất: {user.lastLoginLabel}</span>
            </p>

            {user.lockReason && locked && (
              <p className="mt-2.5 inline-flex items-start gap-2 rounded-xl border border-warning-border bg-warning-soft px-3 py-1.5 text-[11px] font-medium text-warning-text">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{user.lockReason}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenAction('warn')}
            className="gap-1.5 whitespace-nowrap bg-white"
          >
            <Bell className="h-3.5 w-3.5" />
            Gửi cảnh cáo
          </Button>
          {locked ? (
            <Button
              type="button"
              variant="eco"
              size="sm"
              onClick={() => onOpenAction('unlock')}
              className="gap-1.5 whitespace-nowrap"
            >
              <Unlock className="h-3.5 w-3.5" />
              Mở khóa tài khoản
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenAction('lock')}
              className="gap-1.5 whitespace-nowrap border-danger-border bg-danger-soft text-danger hover:bg-red-100/80"
            >
              <Lock className="h-3.5 w-3.5" />
              Khóa tài khoản
            </Button>
          )}
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Personal & Identity Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <IdCard className="h-4 w-4 text-brand-500" />
                Thông tin cá nhân & Định danh
              </h2>
              <span
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  user.isIdentityVerified
                    ? 'border-success-border bg-success-soft text-secondary-700'
                    : 'border-warning-border bg-warning-soft text-warning-text'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {user.isIdentityVerified ? 'Đã xác thực' : 'Chưa xác thực'}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-medium text-text-muted">Họ và tên</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">{user.fullName}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-text-muted">Số điện thoại</dt>
                <dd className="mt-0.5 font-semibold tabular-nums text-text-primary">
                  {user.phone}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-medium text-text-muted">Email liên hệ</dt>
                <dd className="mt-0.5 break-all font-semibold text-text-primary">
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-text-muted">Ngày sinh / Giới tính</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">
                  {user.dateOfBirth} • {user.gender}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-text-muted">Số CCCD (Bảo mật)</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-text-primary">
                  <span>{displayedNationalId}</span>
                  <button
                    type="button"
                    onClick={() => setMaskId((prev) => !prev)}
                    aria-label={maskId ? 'Hiện đầy đủ số CCCD' : 'Ẩn số CCCD'}
                    className="rounded p-0.5 text-text-muted transition-colors hover:bg-canvas hover:text-brand-600"
                  >
                    {maskId ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-medium text-text-muted">Địa chỉ thường trú</dt>
                <dd className="mt-0.5 font-medium text-text-secondary">
                  {user.permanentAddress}
                </dd>
              </div>
            </dl>

            {/* Legal / Student Inset Box */}
            {isLandlord && user.landlordLegal && (
              <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/55 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-text-primary">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  <span>Hồ sơ pháp lý Chủ trọ</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {user.landlordLegal.summaryText}
                </p>
                <button
                  type="button"
                  onClick={onViewDocuments}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition-colors hover:text-brand-700"
                >
                  Xem tài liệu gốc
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {!isLandlord && user.tenantProfile && (
              <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/55 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-text-primary">
                  <GraduationCap className="h-4 w-4 text-brand-600" />
                  <span>Hồ sơ Sinh viên & Ở ghép</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {user.tenantProfile.university} • {user.tenantProfile.faculty}. Trạng thái ở
                  ghép: <strong className="text-text-primary">{user.tenantProfile.roommateStatus}</strong>
                  {user.tenantProfile.residenceDeclared ? ' (Đã khai báo tạm trú).' : '.'}
                </p>
                <button
                  type="button"
                  onClick={onOpenRoommateProfile}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition-colors hover:text-brand-700"
                >
                  Xem hồ sơ ở ghép
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Read-only Summary Metrics Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <Building2 className="h-4 w-4 text-brand-500" />
                {isLandlord ? 'Tài sản & Hoạt động cho thuê' : 'Hoạt động Thuê trọ & Tín nhiệm'}
              </h2>
              <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                Chỉ đọc
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {user.metrics.map((metric) => {
                const toneClass =
                  metric.tone === 'warning'
                    ? 'border-warning-border bg-warning-soft/70 text-warning-text'
                    : metric.tone === 'success'
                      ? 'border-success-border bg-success-soft/70 text-secondary-700'
                      : 'border-border-subtle bg-canvas/60 text-text-primary';

                return (
                  <div
                    key={metric.id}
                    className={`flex flex-col justify-between rounded-xl border p-3 ${toneClass}`}
                  >
                    <span className="text-[11px] font-medium leading-snug text-text-secondary">
                      {metric.label}
                    </span>
                    <div className="mt-2">
                      <p className="font-heading text-lg font-bold leading-tight tabular-nums">
                        {metric.value}
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium opacity-85">
                        {metric.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* Related Reports & Complaints */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Báo cáo & Khiếu nại liên quan ({user.reports.length})
              </h2>
              <span className="text-[11px] font-medium text-text-muted">
                {user.reports.length > 0 ? 'Lịch sử đối soát' : 'Không có hồ sơ'}
              </span>
            </div>

            {user.reports.length === 0 ? (
              <div className="mt-4 rounded-xl border border-border-subtle bg-canvas/50 px-4 py-6 text-center text-xs text-text-muted">
                Tài khoản hiện không có báo cáo hoặc khiếu nại nào liên quan.
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {user.reports.map((report) => {
                  const accentClass =
                    report.tone === 'danger'
                      ? 'border-l-danger'
                      : report.tone === 'warning'
                        ? 'border-l-warning'
                        : 'border-l-brand-400';

                  const badgeClass =
                    report.tone === 'danger'
                      ? 'border-danger-border bg-danger-soft text-danger'
                      : report.tone === 'warning'
                        ? 'border-warning-border bg-warning-soft text-warning-text'
                        : 'border-border-subtle bg-slate-50 text-text-secondary';

                  return (
                    <article
                      key={report.id}
                      className={`rounded-xl border border-border-subtle border-l-4 bg-canvas/35 p-4 ${accentClass}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-xs font-bold leading-snug text-text-primary sm:text-sm">
                          {report.code}: {report.title}
                        </h3>
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                        >
                          {report.statusLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-text-muted">
                        {report.direction === 'sent' ? 'Đối tượng bị khiếu nại' : 'Người báo cáo'}:{' '}
                        <strong className="font-semibold text-text-secondary">
                          {report.counterpartyLabel}
                        </strong>{' '}
                        • Ngày gửi: {report.submittedAtLabel}
                      </p>
                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onOpenReport(report)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
                        >
                          {report.actionLabel}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Immutable Activity & Audit Timeline */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <History className="h-4 w-4 text-brand-500" />
                Lịch sử hoạt động & Kiểm toán
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Nhật ký bất biến
              </span>
            </div>

            <ol className="relative mt-4 flex flex-col gap-4 border-l border-border-subtle pl-5">
              {user.activities.map((activity) => (
                <li key={activity.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${DOT_CLASS[activity.dotTone]}`}
                  />
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
                    <span className="font-medium tabular-nums">{activity.timeLabel}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${ACTOR_BADGE_CLASS[activity.actorTone]}`}
                    >
                      {activity.actorLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {activity.actionText}{' '}
                    {activity.highlightText && (
                      <strong className="font-semibold text-text-primary">
                        [{activity.highlightText}]
                      </strong>
                    )}
                    {activity.detailText ? ` — ${activity.detailText}` : ''}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

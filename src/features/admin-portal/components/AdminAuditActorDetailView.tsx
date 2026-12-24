import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  IdCard,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';

import { Button, UserAvatar } from '@/components/ui';

import type {
  AdminAuditActorDetailViewProps,
  AdminAuditActorMetric,
} from '../types';
import { maskNationalId } from '../utils/helpers';
import { maskPhoneNumber } from '../utils/listingHelpers';

const METRIC_ICON_CLASS: Record<AdminAuditActorMetric['tone'], string> = {
  brand: 'bg-brand-50 text-brand-600',
  info: 'bg-info-soft text-sky-700',
  warning: 'bg-warning-soft text-warning-text',
  success: 'bg-success-soft text-secondary-700',
};

const TONE_BADGE_CLASS = {
  success: 'border-success-border bg-success-soft text-secondary-700',
  warning: 'border-warning-border bg-warning-soft text-warning-text',
  danger: 'border-danger-border bg-danger-soft text-danger',
} as const;

export function AdminAuditActorDetailView({
  profile,
  activities,
  isRefreshing,
  onBackToLogs,
  onRefresh,
  onExportProfileCsv,
  onOpenAuditLogDetail,
  onOpenFullActorLogs,
  onOpenComplaint,
  onOpenManagedUser,
}: AdminAuditActorDetailViewProps) {
  const [maskPii, setMaskPii] = useState(true);
  const [showAllActivities, setShowAllActivities] = useState(false);

  const visibleActivities = showAllActivities ? activities : activities.slice(0, 4);
  const hiddenCount = Math.max(0, activities.length - 4);

  const renderMetricIcon = (id: string) => {
    if (id === 'reviews' || id === 'rating') return <Star className="h-4 w-4" />;
    if (id === 'complaints') return <AlertTriangle className="h-4 w-4" />;
    if (id === 'trust') return <ShieldCheck className="h-4 w-4" />;
    return <Building2 className="h-4 w-4" />;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToLogs}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại nhật ký hệ thống
          </button>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Chi tiết hoạt động tài khoản
            </h1>
            <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-700">
              {profile.accountCode}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onExportProfileCsv}
            className="gap-1.5 bg-white"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất hồ sơ CSV
          </Button>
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
        </div>
      </div>

      {/* Identity Header Card */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <UserAvatar name={profile.fullName} sizeClassName="h-14 w-14 text-lg shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-xl font-bold text-text-primary">
                {profile.fullName}
              </h2>
              <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                {profile.roleLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TONE_BADGE_CLASS[profile.statusTone]}`}
              >
                {profile.statusLabel}
              </span>
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-text-muted">
              <span>Ngày tham gia: {profile.joinedAtLabel}</span>
              <span aria-hidden="true">•</span>
              <span>Hoạt động: {profile.lastActiveLabel}</span>
              <span aria-hidden="true">•</span>
              <span className="text-secondary-700">Xác minh: {profile.kycStatusLabel}</span>
            </p>
          </div>
        </div>

        {profile.linkedUserId && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onOpenManagedUser(profile.linkedUserId!)}
            className="shrink-0 gap-1.5 whitespace-nowrap"
          >
            Quản lý tài khoản
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </section>

      {/* 4 Compact KPI Cards */}
      <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {profile.metrics.map((metric) => (
          <article
            key={metric.id}
            className="flex items-center gap-3.5 rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-xs"
          >
            <span
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${METRIC_ICON_CLASS[metric.tone]}`}
            >
              {renderMetricIcon(metric.id)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-text-muted">
                {metric.label}
              </p>
              <p className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                <span className="font-heading text-lg font-bold tabular-nums text-text-primary">
                  {metric.value}
                </span>
                <span className="text-[11px] font-semibold text-text-muted">
                  ({metric.subtitle})
                </span>
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Main 2-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* Personal Info Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <IdCard className="h-4 w-4 text-brand-500" />
                Thông tin cá nhân
              </h2>
              <button
                type="button"
                onClick={() => setMaskPii((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas/50 px-2.5 py-1 text-[11px] font-semibold text-text-secondary hover:text-brand-600"
              >
                {maskPii ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {maskPii ? 'Hiện thông tin nhạy cảm' : 'Che thông tin'}
              </button>
            </div>

            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Họ và tên</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">{profile.fullName}</dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Mã định danh hệ thống</dt>
                <dd className="mt-0.5 font-mono font-bold text-brand-700">
                  {profile.accountCode}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Số điện thoại liên lạc</dt>
                <dd className="mt-0.5 flex flex-wrap items-center justify-between gap-2 font-semibold tabular-nums text-text-primary">
                  <span>{maskPii ? maskPhoneNumber(profile.phone) : profile.phone}</span>
                  {profile.phoneVerified && (
                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                      Đã xác minh
                    </span>
                  )}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Địa chỉ email</dt>
                <dd className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="truncate font-semibold text-text-primary">{profile.email}</span>
                  {profile.emailVerified && (
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                      Đã xác thực
                    </span>
                  )}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Vai trò hiện tại</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">
                  {profile.roleLabel}
                  {profile.tierLabel ? ` (${profile.tierLabel})` : ''}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Trạng thái hồ sơ</dt>
                <dd
                  className={`mt-0.5 font-semibold ${
                    profile.statusTone === 'success'
                      ? 'text-secondary-700'
                      : profile.statusTone === 'warning'
                        ? 'text-warning-text'
                        : 'text-danger'
                  }`}
                >
                  {profile.statusLabel}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Đơn vị / Trường đại học</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">
                  {profile.organizationOrCampus}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Địa chỉ thường trú</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">
                  {profile.permanentAddress}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Số CCCD / Căn cước</dt>
                <dd className="mt-0.5 font-mono font-bold text-text-primary">
                  {maskPii ? maskNationalId(profile.nationalId) : profile.nationalId}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/40 p-3">
                <dt className="text-[11px] text-text-muted">Liên kết Zalo / Mạng xã hội</dt>
                <dd className="mt-0.5 font-medium text-text-secondary">
                  {profile.socialLinkLabel ?? 'Chưa cập nhật'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Activity Timeline Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <History className="h-4 w-4 text-brand-500" />
                Lịch sử hoạt động ({activities.length})
              </h2>
              <button
                type="button"
                onClick={() => onOpenFullActorLogs(profile.accountCode)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                Xem nhật ký hệ thống
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {activities.length === 0 ? (
              <p className="mt-4 rounded-xl border border-border-subtle bg-canvas/40 px-4 py-6 text-center text-xs text-text-muted">
                Chưa có sự kiện hoạt động nào được ghi nhận cho tài khoản này.
              </p>
            ) : (
              <>
                <ol className="relative mt-4 flex flex-col gap-4 border-l border-border-subtle pl-5 text-xs">
                  {visibleActivities.map((item) => (
                    <li key={item.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white"
                      />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenAuditLogDetail(item)}
                          className="text-left font-bold text-text-primary hover:text-brand-600 hover:underline"
                        >
                          {item.actionTitle}
                        </button>
                        <span className="font-mono text-[11px] tabular-nums text-text-muted">
                          {item.dateLabel} • {item.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-text-secondary">
                        {item.actionDescription}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-text-muted">
                        IP {item.ipAddress} • {item.deviceLabel}
                      </p>
                    </li>
                  ))}
                </ol>

                {hiddenCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllActivities((prev) => !prev)}
                    className="mt-4 w-full rounded-xl border border-border-subtle bg-canvas/60 py-2 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
                  >
                    {showAllActivities
                      ? 'Thu gọn lịch sử hoạt động'
                      : `Xem thêm hoạt động cũ hơn (${hiddenCount} sự kiện khác)`}
                  </button>
                )}
              </>
            )}
          </section>
        </div>

        {/* Right Column */}
        <aside className="flex flex-col gap-5 lg:col-span-5">
          {/* Discipline & Restrictions */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <ShieldCheck className="h-4 w-4 text-brand-500" />
                Tình trạng kỷ luật & Hạn chế
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TONE_BADGE_CLASS[profile.disciplineTone]}`}
              >
                {profile.disciplineStatusLabel}
              </span>
            </div>

            <dl className="mt-4 flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-canvas/45 p-4 text-xs">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-text-muted">Lần xử lý gần nhất</dt>
                <dd className="text-right font-semibold text-text-primary">
                  {profile.lastInterventionLabel}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-text-muted">Số lần cảnh cáo tích lũy</dt>
                <dd className="font-bold tabular-nums text-text-primary">
                  {profile.warningCount} / {profile.warningLimit} lần
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-text-muted">Trạng thái KYC đối soát</dt>
                <dd className="inline-flex items-center gap-1 text-right font-semibold text-secondary-700">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {profile.kycVerificationNote}
                </dd>
              </div>
            </dl>
          </section>

          {/* Related Complaints */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Khiếu nại & Báo cáo liên quan
              </h2>
              <span className="rounded-full border border-warning-border bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-text">
                {profile.relatedComplaints.length} vụ việc
              </span>
            </div>

            {profile.relatedComplaints.length === 0 ? (
              <p className="mt-4 rounded-xl border border-border-subtle bg-canvas/40 px-4 py-6 text-center text-xs text-text-muted">
                Tài khoản không có khiếu nại hoặc báo cáo nào liên quan.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {profile.relatedComplaints.map((comp) => (
                  <article
                    key={comp.id}
                    className={`rounded-xl border border-border-subtle border-l-4 bg-canvas/35 p-4 text-xs ${
                      comp.tone === 'danger' ? 'border-l-danger' : 'border-l-warning'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-brand-700">
                        #{comp.code}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          comp.tone === 'danger'
                            ? 'border-danger-border bg-danger-soft text-danger'
                            : 'border-warning-border bg-warning-soft text-warning-text'
                        }`}
                      >
                        {comp.statusLabel}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-bold text-text-primary">{comp.title}</h3>
                    <p className="mt-1 leading-relaxed text-text-secondary">
                      {comp.summary}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className="text-text-muted">Gửi ngày: {comp.dateLabel}</span>
                      <button
                        type="button"
                        onClick={() => onOpenComplaint(comp.id)}
                        className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
                      >
                        Xem chi tiết
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

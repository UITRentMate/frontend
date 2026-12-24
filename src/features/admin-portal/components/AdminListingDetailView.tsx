import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Flag,
  History,
  Info,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Star,
  Users,
  Wallet,
} from 'lucide-react';

import { Button, Modal, UserAvatar } from '@/components/ui';

import { ADMIN_LISTING_STATUS_META } from '../constants';
import type {
  AdminListingDetailViewProps,
  AdminListingImage,
} from '../types';
import {
  formatMonthlyPriceVnd,
  maskPhoneNumber,
} from '../utils/listingHelpers';
import { AdminListingGallery } from './AdminListingGallery';

const HISTORY_DOT_CLASS = {
  success: 'bg-secondary-500',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-brand-500',
} as const;

export function AdminListingDetailView({
  listing,
  isRefreshing,
  isMutating,
  onBackToList,
  onRefresh,
  onOpenModerationModal,
  onViewLandlordProfile,
  onMarkReportReviewed,
}: AdminListingDetailViewProps) {
  const [maskPhone, setMaskPhone] = useState(true);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(
    listing.reports[0]?.id ?? null,
  );
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewErrors, setReviewErrors] = useState<Record<string, string>>({});
  const [submittingReportId, setSubmittingReportId] = useState<string | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<AdminListingImage | null>(null);

  const statusMeta = ADMIN_LISTING_STATUS_META[listing.status];
  const isHiddenByAdmin = listing.status === 'hidden_by_admin';
  const displayedPhone = maskPhone
    ? maskPhoneNumber(listing.landlord.phone)
    : listing.landlord.phone;

  const handleToggleReport = (reportId: string) => {
    setExpandedReportId((prev) => (prev === reportId ? null : reportId));
  };

  const handleSubmitReportReview = async (reportId: string) => {
    const note = (reviewNotes[reportId] ?? '').trim();
    if (note.length < 5) {
      setReviewErrors((prev) => ({
        ...prev,
        [reportId]: 'Vui lòng nhập ghi chú rà soát tối thiểu 5 ký tự.',
      }));
      return;
    }
    setReviewErrors((prev) => ({ ...prev, [reportId]: '' }));
    setSubmittingReportId(reportId);
    try {
      const ok = await onMarkReportReviewed(reportId, note);
      if (ok) {
        setReviewNotes((prev) => ({ ...prev, [reportId]: '' }));
      }
    } finally {
      setSubmittingReportId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Breadcrumb Bar */}
      <nav
        aria-label="Đường dẫn chi tiết tin đăng"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={onBackToList}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3.5 py-1.5 font-semibold text-text-primary shadow-soft-xs transition-colors hover:border-brand-300 hover:text-brand-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách
          </button>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
          <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-700">
            Mã tin: {listing.code}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          {isHiddenByAdmin ? (
            <Button
              type="button"
              variant="eco"
              size="sm"
              onClick={() => onOpenModerationModal('restore')}
              className="gap-1.5 whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              Khôi phục hiển thị
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenModerationModal('force_hide')}
              className="gap-1.5 whitespace-nowrap border-danger-border bg-danger-soft text-danger hover:bg-red-100/80"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Cưỡng chế ẩn tin đăng
            </Button>
          )}
        </div>
      </nav>

      {/* Listing Header Summary Card */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-text-muted">
            <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
              Khu vực {listing.area}
            </span>
            <span>•</span>
            <span>Đăng lúc: {listing.postedAtLabel}</span>
            <span>•</span>
            <span>Cập nhật: {listing.updatedAtLabel}</span>
          </div>

          <h1 className="mt-2 font-heading text-xl font-bold leading-snug text-text-primary">
            {listing.title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-text-muted" />
              {listing.address}
            </span>
            <span className="rounded-full border border-border-subtle bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
              {listing.nearbyLandmark}
            </span>
          </div>
        </div>

        <div className="shrink-0 rounded-2xl border border-border-subtle bg-canvas/60 px-4 py-3 text-left lg:text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Giá niêm yết
          </p>
          <p className="mt-0.5 font-heading text-lg font-bold tabular-nums text-brand-600">
            {formatMonthlyPriceVnd(listing.monthlyPriceVnd)}{' '}
            <span className="text-xs font-medium text-text-muted">/ tháng</span>
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-warning-text">
            Cọc: {formatMonthlyPriceVnd(listing.depositVnd)} ({listing.depositLabel})
          </p>
        </div>
      </section>

      {/* Main 2-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          {/* Room Details Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <Building2 className="h-4 w-4 text-brand-500" />
                Thông tin phòng trọ
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  listing.status === 'active'
                    ? 'border-success-border bg-success-soft text-secondary-700'
                    : isHiddenByAdmin
                      ? 'border-danger-border bg-danger-soft text-danger'
                      : 'border-border-subtle bg-slate-100 text-text-secondary'
                }`}
              >
                {listing.availableRoomsLabel}
              </span>
            </div>

            <AdminListingGallery
              images={listing.images}
              listingTitle={listing.title}
            />

            {/* 4 Key Specs */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border-subtle bg-canvas/55 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                  <Maximize2 className="h-3.5 w-3.5 text-brand-500" />
                  Diện tích
                </p>
                <p className="mt-1 text-sm font-bold tabular-nums text-text-primary">
                  {listing.areaM2} m²
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/55 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                  <Layers className="h-3.5 w-3.5 text-brand-500" />
                  Loại phòng
                </p>
                <p className="mt-1 text-sm font-bold text-text-primary">{listing.roomType}</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/55 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                  <Users className="h-3.5 w-3.5 text-brand-500" />
                  Sức chứa
                </p>
                <p className="mt-1 text-sm font-bold text-text-primary">
                  {listing.capacityLabel}
                </p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/55 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                  <Wallet className="h-3.5 w-3.5 text-brand-500" />
                  Tiền cọc
                </p>
                <p className="mt-1 text-sm font-bold text-text-primary">
                  {listing.depositLabel}
                </p>
              </div>
            </div>

            {/* Utility Fees */}
            <div className="mt-5">
              <h3 className="text-xs font-bold text-text-primary">Biểu phí dịch vụ định kỳ</h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {listing.utilities.map((fee) => (
                  <div
                    key={fee.id}
                    className={`rounded-xl border p-3 ${
                      fee.tone === 'eco'
                        ? 'border-success-border bg-success-soft/60'
                        : 'border-border-subtle bg-slate-50/70'
                    }`}
                  >
                    <p className="text-[11px] font-medium text-text-muted">{fee.label}</p>
                    <p
                      className={`mt-1 text-xs font-bold tabular-nums ${
                        fee.tone === 'eco' ? 'text-secondary-700' : 'text-text-primary'
                      }`}
                    >
                      {fee.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div className="mt-5">
              <h3 className="text-xs font-bold text-text-primary">
                Tiện nghi & Trang thiết bị có sẵn
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {listing.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas/60 px-3 py-1 text-[11px] font-medium text-brand-700"
                  >
                    <CheckCircle2 className="h-3 w-3 text-brand-500" />
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-bold text-text-primary">
                Mô tả chi tiết phòng trọ{' '}
                <span className="font-normal text-text-muted">
                  (Nội dung do chủ trọ cung cấp)
                </span>
              </h3>
              <p className="mt-2 rounded-xl border border-border-subtle bg-slate-50/70 p-4 text-xs leading-relaxed text-text-secondary">
                {listing.description}
              </p>
            </div>
          </section>

          {/* Violation Reports Section */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <Flag className="h-4 w-4 text-warning" />
                Báo cáo vi phạm từ người thuê
              </h2>
              {listing.pendingReportsCount > 0 ? (
                <span className="rounded-full border border-warning-border bg-warning-soft px-2.5 py-0.5 text-[11px] font-semibold text-warning-text">
                  {listing.pendingReportsCount} báo cáo đang chờ xử lý
                </span>
              ) : (
                <span className="rounded-full border border-success-border bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-secondary-700">
                  Không có báo cáo chờ duyệt
                </span>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-soft px-3.5 py-2.5 text-[11px] leading-relaxed text-warning-text">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Lưu ý quản trị:</strong> Báo cáo là thông tin phản ánh một chiều từ người
                thuê. Quản trị viên cần đối soát kỹ hình ảnh và lời tường trình trước khi quyết
                định ẩn tin hoặc áp dụng chế tài.
              </p>
            </div>

            {listing.reports.length === 0 ? (
              <div className="mt-4 rounded-xl border border-border-subtle bg-canvas/50 px-4 py-6 text-center text-xs text-text-muted">
                Tin đăng hiện chưa ghi nhận báo cáo vi phạm nào.
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {listing.reports.map((report) => {
                  const isExpanded = expandedReportId === report.id;
                  const accentClass =
                    report.status === 'reviewed'
                      ? 'border-l-secondary-500'
                      : report.categoryTone === 'danger'
                        ? 'border-l-danger'
                        : 'border-l-warning';

                  return (
                    <article
                      key={report.id}
                      className={`rounded-xl border border-border-subtle border-l-4 bg-canvas/30 p-4 ${accentClass}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-xs font-bold text-text-primary sm:text-sm">
                              {report.title}
                            </h3>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                report.categoryTone === 'danger'
                                  ? 'border-danger-border bg-danger-soft text-danger'
                                  : 'border-warning-border bg-warning-soft text-warning-text'
                              }`}
                            >
                              {report.categoryLabel}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                report.status === 'reviewed'
                                  ? 'border-success-border bg-success-soft text-secondary-700'
                                  : 'border-warning-border bg-white text-warning-text'
                              }`}
                            >
                              {report.status === 'reviewed' ? 'Đã rà soát' : 'Chờ thẩm định'}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-text-muted">
                            <strong className="font-semibold text-text-secondary">
                              {report.reporterName}
                            </strong>{' '}
                            ({report.reporterMeta}) • Gửi lúc: {report.submittedAtLabel}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => handleToggleReport(report.id)}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-border-subtle bg-white px-2.5 py-1 text-[11px] font-semibold text-text-secondary transition-colors hover:border-brand-300 hover:text-brand-600"
                        >
                          {isExpanded ? (
                            <>
                              Thu gọn
                              <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Xem chi tiết
                              <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 flex flex-col gap-3 border-t border-slate-200/70 pt-3">
                          <blockquote className="rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs italic leading-relaxed text-text-secondary">
                            &ldquo;{report.description}&rdquo;
                          </blockquote>

                          {report.evidenceImages.length > 0 && (
                            <div>
                              <p className="mb-2 text-[11px] font-semibold text-text-muted">
                                Bằng chứng người dùng đính kèm ({report.evidenceImages.length})
                              </p>
                              <div className="flex flex-wrap gap-2.5">
                                {report.evidenceImages.map((img) => (
                                  <button
                                    key={img.id}
                                    type="button"
                                    onClick={() => setEvidencePreview(img)}
                                    className="group relative overflow-hidden rounded-xl border border-border-subtle"
                                  >
                                    <img
                                      src={img.url}
                                      alt={img.caption}
                                      className="h-20 w-28 object-cover transition-transform group-hover:scale-105"
                                    />
                                    <span className="absolute inset-x-0 bottom-0 bg-brand-900/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
                                      {img.caption}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {report.status === 'reviewed' ? (
                            <div className="flex items-start gap-2 rounded-xl border border-success-border bg-success-soft px-3 py-2 text-[11px] text-secondary-700">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                <strong>Ghi chú rà soát:</strong> {report.reviewNote}
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-white p-3">
                              <label
                                htmlFor={`report-note-${report.id}`}
                                className="text-[11px] font-bold text-text-primary"
                              >
                                Ghi chú rà soát nội bộ
                              </label>
                              <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                  id={`report-note-${report.id}`}
                                  type="text"
                                  value={reviewNotes[report.id] ?? ''}
                                  onChange={(event) => {
                                    setReviewErrors((prev) => ({
                                      ...prev,
                                      [report.id]: '',
                                    }));
                                    setReviewNotes((prev) => ({
                                      ...prev,
                                      [report.id]: event.target.value,
                                    }));
                                  }}
                                  placeholder="VD: Đã liên hệ chủ trọ và xác minh thực tế..."
                                  className="flex-1 rounded-lg border border-border-subtle bg-canvas/40 px-3 py-1.5 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none"
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  isLoading={isMutating && submittingReportId === report.id}
                                  disabled={isMutating}
                                  onClick={() => {
                                    void handleSubmitReportReview(report.id);
                                  }}
                                  className="whitespace-nowrap text-[11px]"
                                >
                                  Đánh dấu đã rà soát
                                </Button>
                              </div>
                              {reviewErrors[report.id] && (
                                <p role="alert" className="text-[11px] font-medium text-danger">
                                  {reviewErrors[report.id]}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Column */}
        <aside className="flex flex-col gap-5 lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
          {/* Landlord Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Thông tin chủ trọ
              </h2>
              {listing.landlord.isKycVerified && (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                  <ShieldCheck className="h-3 w-3" />
                  Đã xác minh KYC
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <UserAvatar
                name={listing.landlord.fullName}
                sizeClassName="h-11 w-11 text-sm shrink-0"
              />
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold text-text-primary">
                  {listing.landlord.fullName}
                </p>
                <p className="font-mono text-[11px] text-text-muted">
                  Mã đối tác: {listing.landlord.partnerCode}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-warning-text">
                  <Star className="h-3 w-3 fill-warning text-warning" />
                  {listing.landlord.rating.toFixed(1)} ({listing.landlord.reviewCount} đánh giá)
                </p>
              </div>
            </div>

            <dl className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-text-muted">
                  <Phone className="h-3.5 w-3.5" />
                  SĐT
                </dt>
                <dd className="flex items-center gap-1.5 font-semibold tabular-nums text-text-primary">
                  <span>{displayedPhone}</span>
                  <button
                    type="button"
                    onClick={() => setMaskPhone((prev) => !prev)}
                    aria-label={maskPhone ? 'Hiện số điện thoại' : 'Che số điện thoại'}
                    className="rounded p-0.5 text-text-muted hover:bg-canvas hover:text-brand-600"
                  >
                    {maskPhone ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex shrink-0 items-center gap-1.5 text-text-muted">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </dt>
                <dd className="truncate font-semibold text-text-primary">
                  {listing.landlord.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-text-muted">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Tham gia
                </dt>
                <dd className="font-semibold tabular-nums text-text-primary">
                  {listing.landlord.joinedAtLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-text-muted">Quy mô tin đăng</dt>
                <dd className="font-semibold text-text-primary">
                  {listing.landlord.totalListings} tin ({listing.landlord.rentedRoomsCount} đang thuê)
                </dd>
              </div>
            </dl>

            {listing.landlord.userId && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onViewLandlordProfile(listing.landlord.userId!)}
                className="mt-4 w-full justify-center gap-1.5"
              >
                Xem hồ sơ chủ trọ
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </section>

          {/* Moderation Decision Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <h2 className="font-heading text-sm font-bold text-text-primary">
              Quyết định kiểm duyệt
            </h2>
            {isHiddenByAdmin && listing.hiddenReason && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-2.5 text-[11px] leading-relaxed text-danger">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{listing.hiddenReason}</span>
              </div>
            )}
            <p className="mt-2 text-xs text-text-muted">
              {isHiddenByAdmin
                ? 'Tin đăng đang ngừng hiển thị do quyết định kiểm duyệt. Bạn có thể khôi phục khi chủ trọ đã khắc phục.'
                : 'Ẩn ngay lập tức khỏi kết quả tìm kiếm nếu xác minh tin đăng vi phạm quy chế.'}
            </p>
            <div className="mt-4">
              {isHiddenByAdmin ? (
                <Button
                  type="button"
                  variant="eco"
                  size="sm"
                  onClick={() => onOpenModerationModal('restore')}
                  className="w-full justify-center gap-1.5"
                >
                  <Eye className="h-4 w-4" />
                  Khôi phục hiển thị
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenModerationModal('force_hide')}
                  className="w-full justify-center gap-1.5 bg-danger hover:bg-red-600"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Cưỡng chế ẩn tin đăng
                </Button>
              )}
            </div>
          </section>

          {/* History & Audit Log */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <History className="h-4 w-4 text-brand-500" />
                Lịch sử & Nhật ký
              </h2>
              <span
                className={`h-2 w-2 rounded-full ${
                  isHiddenByAdmin ? 'bg-danger' : 'bg-secondary-500'
                }`}
                aria-hidden="true"
              />
            </div>

            <ol className="relative mt-4 flex flex-col gap-3.5 border-l border-border-subtle pl-4">
              {listing.history.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${HISTORY_DOT_CLASS[entry.dotTone]}`}
                  />
                  <p className="text-[11px] font-medium tabular-nums text-text-muted">
                    {entry.timeLabel} • {entry.actorLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-text-primary">{entry.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">
                    {entry.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>

      {/* Evidence Lightbox Modal */}
      <Modal
        isOpen={Boolean(evidencePreview)}
        onClose={() => setEvidencePreview(null)}
        title={evidencePreview?.caption ?? 'Ảnh bằng chứng'}
        description="Hình ảnh do người thuê đính kèm khi gửi báo cáo vi phạm."
        size="2xl"
      >
        {evidencePreview && (
          <div className="overflow-hidden rounded-2xl bg-brand-900/5">
            <img
              src={evidencePreview.url}
              alt={evidencePreview.caption}
              className="max-h-[70vh] w-full object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

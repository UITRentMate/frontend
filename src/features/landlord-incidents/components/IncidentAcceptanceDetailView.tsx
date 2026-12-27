import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  Clock3,
  FileText,
  Lock,
  Printer,
  ShieldCheck,
  Star,
} from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import { SLA_AUTO_CLOSE_DAYS } from '../constants';
import type { IncidentAcceptanceDetailViewProps, IncidentMediaAttachment } from '../types';
import { formatVnd } from '../utils/helpers';

export function IncidentAcceptanceDetailView({
  ticket,
  isPending,
  onBackToDashboard,
  onRemindAcceptance,
  onCloseBySla,
}: IncidentAcceptanceDetailViewProps) {
  const [zoomMedia, setZoomMedia] = useState<IncidentMediaAttachment | null>(null);
  const completedStepsCount = ticket.timeline.filter((step) => step.completed).length;
  const displayedCost = ticket.actualCostVnd ?? ticket.estimatedCostVnd ?? 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header Card (Image #5) */}
      <section className="incidents-print-sheet flex flex-col gap-3 rounded-[20px] border border-slate-200/80 bg-white px-6 py-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="incidents-no-print inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary transition-colors hover:text-brand-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </button>

            <h1 className="font-heading text-xl font-bold text-text-primary">
              {ticket.ticketCode} — {ticket.title}
            </h1>

            <span
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-0.5 text-xs font-semibold ${
                ticket.status === 'closed'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-sky-200 bg-sky-50 text-sky-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {ticket.status === 'closed' ? 'Đã đóng • Nghiệm thu đạt' : 'Chờ nghiệm thu'}
            </span>

            <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700">
              {ticket.priority === 'urgent' ? 'Khẩn cấp' : 'Bình thường'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              {ticket.status === 'closed' ? 'Hồ sơ đã khóa' : 'Đang đối soát nghiệm thu'} • Mã:{' '}
              <strong className="font-semibold text-text-primary">
                {ticket.settlementCode ?? `REC-${ticket.ticketCode}`}
              </strong>
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="incidents-no-print gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" />
              In phiếu
            </Button>
          </div>
        </div>

        {ticket.status === 'awaiting_acceptance' && (
          <div className="incidents-no-print flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isPending}
              onClick={() => onRemindAcceptance(ticket.id)}
              className="gap-1.5"
            >
              <Bell className="h-3.5 w-3.5" />
              Nhắc khách duyệt
            </Button>
            <Button
              type="button"
              variant="eco"
              size="sm"
              isLoading={isPending}
              onClick={() => onCloseBySla(ticket.id)}
              className="gap-1.5"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Đóng theo quy tắc {SLA_AUTO_CLOSE_DAYS} ngày
            </Button>
          </div>
        )}
      </section>

      {/* Main Content 2 Columns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Left: Initial Report + Before/After Photos + Acceptance Review / SLA Banner */}
        <div className="flex flex-col gap-5">
          <section className="incidents-print-sheet flex flex-col gap-5 rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                  Phòng {ticket.roomCode} ({ticket.floorLabel})
                </span>
                <span className="font-bold text-text-primary">{ticket.reporterName}</span>
                <span className="text-xs text-text-muted">({ticket.reporterPhone})</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                <Clock3 className="h-3.5 w-3.5" />
                {ticket.createdAtLabel}
              </span>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-text-primary">
                  <AlertTriangle className="h-4 w-4 text-brand-600" />
                  Mô tả sự cố ban đầu
                </h2>
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  NGUỒN: {ticket.sourceLabel}
                </span>
              </div>
              <p className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-text-secondary">
                &ldquo;{ticket.description}&rdquo;
              </p>
            </div>

            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-text-primary">
                  Hình ảnh đối chứng trước &amp; sau
                </h2>
                <span className="text-xs font-semibold text-brand-600">
                  {ticket.beforeMedia.length + ticket.afterMedia.length} tệp đã xác thực
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {ticket.beforeMedia.map((media) => (
                  <div key={media.id} className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoomMedia(media)}
                      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-left"
                    >
                      <img
                        src={media.url}
                        alt={media.fileName}
                        className="h-44 w-full object-cover opacity-90 transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 shadow-soft-xs">
                        • Hiện trạng cũ
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white">
                        Ảnh gốc
                      </span>
                    </button>
                    <div className="flex items-center justify-between text-xs text-text-muted">
                      <span>Ảnh gửi: {media.capturedAtLabel}</span>
                      <span>{media.fileSizeLabel}</span>
                    </div>
                  </div>
                ))}

                {ticket.afterMedia.map((media) => (
                  <div key={media.id} className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoomMedia(media)}
                      className="group relative overflow-hidden rounded-2xl border border-emerald-200 bg-slate-900 text-left"
                    >
                      <img
                        src={media.url}
                        alt={media.fileName}
                        className="h-44 w-full object-cover opacity-90 transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shadow-soft-xs">
                        ✓ Đã sửa xong
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white">
                        Ảnh bàn giao
                      </span>
                    </button>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-emerald-700">
                        Ảnh bàn giao: {media.capturedAtLabel}
                      </span>
                      <span className="text-text-muted">{media.fileSizeLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Acceptance Feedback Card */}
          {ticket.acceptanceReview ? (
            <section className="incidents-print-sheet rounded-[20px] border border-emerald-200 bg-emerald-50/70 p-5 shadow-soft-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: ticket.acceptanceReview.ratingStars }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <h2 className="text-sm font-bold text-emerald-950">
                    Khách đã nghiệm thu đạt ({ticket.acceptanceReview.ratingStars}/5 sao)
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Xác nhận từ App
                </span>
              </div>
              <p className="mt-2.5 text-sm italic leading-relaxed text-emerald-900">
                &ldquo;{ticket.acceptanceReview.comment}&rdquo;
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/70 pt-2.5 text-xs text-emerald-800">
                <span>Đánh giá: {ticket.acceptanceReview.reviewedAtLabel}</span>
                <span>{ticket.acceptanceReview.deviceLabel}</span>
              </div>
            </section>
          ) : (
            <section className="incidents-print-sheet rounded-[20px] border border-sky-200 bg-sky-50/70 p-5 shadow-soft-sm">
              <h2 className="text-sm font-bold text-sky-900">
                Đang chờ khách thuê xác nhận nghiệm thu
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-sky-800">
                {ticket.slaRemainingLabel ??
                  `Theo quy tắc UC-25, nếu khách thuê không phản hồi sau ${SLA_AUTO_CLOSE_DAYS} ngày, phiếu sẽ tự động đóng và chốt chi phí vào kỳ hóa đơn kế tiếp.`}
              </p>
            </section>
          )}
        </div>

        {/* Right: Cost Settlement & Audit Timeline */}
        <div className="flex flex-col gap-5">
          <section className="incidents-print-sheet rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-text-primary">
                Quyết toán sửa chữa
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                {ticket.costBearer === 'tenant' ? 'Tính vào hóa đơn' : 'Đã chi cho thợ'}
              </span>
            </div>

            <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Tổng chi thực tế:</span>
                <span className="font-bold text-brand-600">
                  PHIẾU CHI {ticket.voucherCode ?? '#PC-409'}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-heading text-2xl font-extrabold text-text-primary">
                  {formatVnd(displayedCost)}
                </span>
                <span className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-700">
                  {ticket.costBearerSummaryLabel}
                </span>
              </div>

              {ticket.costLineItems.length > 0 && (
                <ul className="mt-4 flex flex-col gap-2 border-t border-brand-100 pt-3 text-xs">
                  {ticket.costLineItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3">
                      <span className="text-text-secondary">{item.label}</span>
                      <span className="font-bold text-text-primary">{formatVnd(item.amountVnd)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {ticket.invoiceAttachmentName && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-text-primary">
                      {ticket.invoiceAttachmentName}
                    </p>
                    <p className="text-[11px] text-text-muted">{ticket.invoiceAttachmentMeta}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] font-semibold text-brand-600">Đã lưu</span>
              </div>
            )}
          </section>

          <section className="incidents-print-sheet rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-text-primary">
                Nhật ký &amp; Tiến trình xử lý
              </h2>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                {completedStepsCount}/{ticket.timeline.length} bước xong
              </span>
            </div>

            <ol className="mt-5 flex flex-col gap-5 border-l-2 border-emerald-200 pl-4">
              {ticket.timeline.map((step) => (
                <li key={step.id} className="relative">
                  <span
                    className={`absolute -left-[23px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                      step.completed
                        ? 'border-emerald-600 bg-emerald-600'
                        : 'border-sky-500 bg-white'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <strong className="font-bold text-text-primary">{step.timeLabel}</strong>
                    <span className="font-semibold text-text-muted">{step.dateShortLabel}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-text-primary">{step.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {/* Lightbox Modal */}
      <Modal
        isOpen={Boolean(zoomMedia)}
        onClose={() => setZoomMedia(null)}
        title={zoomMedia?.fileName ?? 'Chi tiết ảnh đối chứng'}
        size="2xl"
      >
        {zoomMedia && (
          <img
            src={zoomMedia.url}
            alt={zoomMedia.fileName}
            className="max-h-[70vh] w-full rounded-xl bg-slate-900 object-contain"
          />
        )}
      </Modal>
    </div>
  );
}

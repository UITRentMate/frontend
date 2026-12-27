import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  History,
  Lock,
  MessageSquare,
  Printer,
  RefreshCw,
  Scale,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';

import { Button, Modal, UserAvatar } from '@/components/ui';

import {
  ADMIN_COMPLAINT_SANCTION_OPTIONS,
  ADMIN_COMPLAINT_STATUS_META,
  ADMIN_COMPLAINT_TARGET_META,
  MIN_COMPLAINT_CONCLUSION_LENGTH,
} from '../constants';
import type {
  AdminComplaintDecision,
  AdminComplaintDetailViewProps,
  AdminComplaintEvidence,
  AdminComplaintSanctionId,
} from '../types';
import { validateComplaintActionInput } from '../utils/complaintAuditHelpers';
import { maskPhoneNumber } from '../utils/listingHelpers';

export function AdminComplaintDetailView({
  complaint,
  isRefreshing,
  isMutating,
  onBackToList,
  onRefresh,
  onOpenAuditLogs,
  onViewActorProfile,
  onSubmitResolution,
}: AdminComplaintDetailViewProps) {
  const [decision, setDecision] = useState<AdminComplaintDecision>(
    complaint.resolution?.decision ?? 'resolve',
  );
  const [sanctions, setSanctions] = useState<AdminComplaintSanctionId[]>(
    complaint.resolution?.sanctions ?? [],
  );
  const [conclusionNote, setConclusionNote] = useState(
    complaint.resolution?.conclusionNote ?? '',
  );
  const [formError, setFormError] = useState('');
  const [submitMode, setSubmitMode] = useState<'draft' | 'final' | null>(null);
  const [maskPhones, setMaskPhones] = useState(true);
  const [selectedEvidence, setSelectedEvidence] =
    useState<AdminComplaintEvidence | null>(null);

  const statusMeta = ADMIN_COMPLAINT_STATUS_META[complaint.status];
  const targetMeta = ADMIN_COMPLAINT_TARGET_META[complaint.targetType];
  const isClosed = complaint.status === 'resolved' || complaint.status === 'rejected';
  const currentStep =
    isClosed ? 3 : complaint.status === 'in_review' ? 2 : 1;

  const toggleSanction = (id: AdminComplaintSanctionId) => {
    setFormError('');
    setSanctions((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (id === 'temp_lock_account') {
        return [...prev.filter((item) => item !== 'perm_lock_account'), id];
      }
      if (id === 'perm_lock_account') {
        return [...prev.filter((item) => item !== 'temp_lock_account'), id];
      }
      return [...prev, id];
    });
  };

  const handleDecisionChange = (next: AdminComplaintDecision) => {
    setFormError('');
    setDecision(next);
    if (next === 'reject') {
      setSanctions([]);
    }
  };

  const handleAction = async (isDraft: boolean) => {
    const payload = {
      complaintId: complaint.id,
      decision,
      sanctions: decision === 'resolve' ? sanctions : [],
      conclusionNote,
      isDraft,
    };
    const error = validateComplaintActionInput(payload);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError('');
    setSubmitMode(isDraft ? 'draft' : 'final');
    try {
      await onSubmitResolution(payload);
    } finally {
      setSubmitMode(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Breadcrumb & Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToList}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách khiếu nại
          </button>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Hồ sơ thụ lý khiếu nại #{complaint.code}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
              {statusMeta.label}
            </span>
          </div>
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5 bg-white"
          >
            <Printer className="h-3.5 w-3.5" />
            In hồ sơ
          </Button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          {/* Case Summary Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Thông tin khiếu nại & Tóm tắt vụ việc
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                <Clock3 className="h-3.5 w-3.5" />
                {complaint.submittedAgoLabel} ({complaint.submittedDateLabel} lúc{' '}
                {complaint.submittedTimeLabel})
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-border-subtle bg-canvas/50 p-3.5 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[10px] font-bold uppercase text-text-muted">Mã hồ sơ</dt>
                <dd className="mt-0.5 font-mono font-bold text-text-primary">
                  #{complaint.code}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase text-text-muted">Lý do</dt>
                <dd className="mt-0.5 font-semibold text-warning-text">
                  {complaint.reasonCategory}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase text-text-muted">Đối tượng</dt>
                <dd className="mt-0.5 font-semibold text-text-primary">
                  {targetMeta.label}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase text-text-muted">Ưu tiên</dt>
                <dd
                  className={`mt-0.5 font-bold ${
                    complaint.priority === 'high'
                      ? 'text-danger'
                      : complaint.priority === 'medium'
                        ? 'text-warning-text'
                        : 'text-text-secondary'
                  }`}
                >
                  {complaint.priority === 'high'
                    ? 'Cao (P1)'
                    : complaint.priority === 'medium'
                      ? 'Trung bình (P2)'
                      : 'Thấp (P3)'}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <p className="text-[11px] font-semibold text-text-muted">
                Nội dung trình báo từ người khiếu nại:
              </p>
              <blockquote className="mt-2 rounded-xl border border-border-subtle bg-slate-50/70 p-4 text-xs leading-relaxed text-text-secondary">
                &ldquo;{complaint.complainantSummary}&rdquo;
              </blockquote>
            </div>
          </section>

          {/* Parties Comparison */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Các bên liên quan
              </h2>
              <button
                type="button"
                onClick={() => setMaskPhones((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas/50 px-2.5 py-1 text-[11px] font-semibold text-text-secondary hover:text-brand-600"
              >
                {maskPhones ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {maskPhones ? 'Hiện SĐT' : 'Che SĐT'}
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[complaint.complainant, complaint.respondent].map((party) => (
                <article
                  key={party.code}
                  className="flex flex-col justify-between rounded-xl border border-border-subtle bg-canvas/40 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-text-muted">
                        {party.roleLabel}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                        <ShieldCheck className="h-3 w-3" />
                        {party.verifiedLabel}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <UserAvatar name={party.fullName} sizeClassName="h-10 w-10 text-xs shrink-0" />
                      <div className="min-w-0">
                        <p className="font-heading text-sm font-bold text-text-primary">
                          {party.fullName}
                        </p>
                        <p className="font-mono text-[11px] text-text-muted">
                          Mã: {party.code}
                        </p>
                        <p className="text-[11px] font-medium text-brand-600">
                          {party.subtitle}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-3 flex flex-col gap-1.5 border-t border-slate-200/70 pt-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-text-muted">SĐT</dt>
                        <dd className="font-semibold tabular-nums text-text-primary">
                          {maskPhones ? maskPhoneNumber(party.phone) : party.phone}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="shrink-0 text-text-muted">Email</dt>
                        <dd className="truncate font-semibold text-text-primary">
                          {party.email}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="shrink-0 text-text-muted">Lịch sử</dt>
                        <dd className="text-right font-medium text-text-secondary">
                          {party.historyNote}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {party.actorId && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onViewActorProfile(party.actorId!)}
                      className="mt-3.5 w-full justify-center gap-1.5 bg-white text-[11px]"
                    >
                      Xem hồ sơ hoạt động
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* Evidence Gallery */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2 pb-3.5">
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Nội dung và chứng cứ đính kèm
              </h2>
              <span className="text-[11px] font-semibold text-brand-600">
                {complaint.evidences.length} tệp đính kèm
              </span>
            </div>

            {complaint.evidences.length === 0 ? (
              <div className="rounded-xl border border-border-subtle bg-canvas/50 px-4 py-6 text-center text-xs text-text-muted">
                Hồ sơ chưa có tệp chứng cứ đính kèm.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {complaint.evidences.map((ev) =>
                  ev.kind === 'image' && ev.url ? (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEvidence(ev)}
                      className="group overflow-hidden rounded-xl border border-border-subtle bg-canvas/40 text-left transition-all hover:border-brand-300"
                    >
                      <div className="relative">
                        <img
                          src={ev.url}
                          alt={ev.fileName}
                          className="h-36 w-full object-cover transition-transform group-hover:scale-[1.02]"
                        />
                        {ev.tagLabel && (
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-brand-900/75 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {ev.tagLabel}
                          </span>
                        )}
                        <span className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-text-primary shadow-soft-xs">
                          <ZoomIn className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <div className="p-3">
                        <p className="truncate text-xs font-semibold text-text-primary">
                          {ev.fileName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-text-muted">{ev.metaLabel}</p>
                      </div>
                    </button>
                  ) : (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEvidence(ev)}
                      className="flex items-start gap-3 rounded-xl border border-border-subtle bg-canvas/40 p-3.5 text-left transition-colors hover:border-brand-300 hover:bg-brand-50/40"
                    >
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          ev.kind === 'pdf'
                            ? 'bg-danger-soft text-danger'
                            : 'bg-info-soft text-sky-700'
                        }`}
                      >
                        {ev.kind === 'pdf' ? (
                          <FileText className="h-5 w-5" />
                        ) : (
                          <MessageSquare className="h-5 w-5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-text-primary">
                          {ev.fileName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-text-muted">{ev.metaLabel}</p>
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600">
                          Xem trích xuất
                          <Eye className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  ),
                )}
              </div>
            )}
          </section>

          {/* System Cross-Check Card */}
          {complaint.contractRef && (
            <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <h2 className="font-heading text-sm font-bold text-text-primary">
                  Dữ liệu đối chiếu hệ thống
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenAuditLogs(complaint.contractRef!.contractCode)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                >
                  Xem nhật ký hệ thống
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50/60 px-3.5 py-2.5 text-[11px] text-brand-700">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Dữ liệu trích xuất từ cơ sở dữ liệu bất biến RentMate phục vụ thẩm định khách quan.
                </span>
              </div>

              <div className="mt-4 rounded-xl border border-border-subtle bg-canvas/40 p-4">
                <p className="text-xs font-bold text-text-primary">
                  Lịch sử hợp đồng & {complaint.contractRef.roomLabel}
                </p>
                <dl className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-text-muted">Mã hợp đồng</dt>
                    <dd className="font-mono font-bold text-brand-700">
                      {complaint.contractRef.contractCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-muted">Thời hạn</dt>
                    <dd className="font-semibold text-text-primary">
                      {complaint.contractRef.termLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-muted">Tiền cọc ghi nhận</dt>
                    <dd className="font-bold tabular-nums text-text-primary">
                      {complaint.contractRef.depositLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-muted">Tình trạng thanh toán</dt>
                    <dd className="font-semibold text-secondary-700">
                      {complaint.contractRef.paymentStatusLabel}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 rounded-xl border border-border-subtle bg-white p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-text-muted">
                    {complaint.contractRef.clauseTitle}
                  </p>
                  <p className="mt-1 text-xs italic leading-relaxed text-text-secondary">
                    &ldquo;{complaint.contractRef.clauseQuote}&rdquo;
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2">
                {complaint.contractRef.transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      tx.tone === 'success'
                        ? 'border-success-border bg-success-soft/60 text-secondary-700'
                        : 'border-danger-border bg-danger-soft/60 text-danger'
                    }`}
                  >
                    <span className="font-medium">{tx.label}</span>
                    <strong className="whitespace-nowrap text-[11px]">{tx.statusLabel}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Column */}
        <aside className="flex flex-col gap-5 lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
          {/* Progress Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <h2 className="font-heading text-sm font-bold text-text-primary">
              Tiến trình thụ lý vụ việc
            </h2>
            <ol className="mt-4 flex flex-col gap-3.5 text-xs">
              {[
                { step: 1, title: 'Tiếp nhận khiếu nại', desc: `Ghi nhận lúc ${complaint.submittedTimeLabel} (${complaint.submittedDateLabel})` },
                { step: 2, title: 'Thẩm định & Đối chiếu', desc: 'Đối soát bằng chứng & hợp đồng liên quan' },
                { step: 3, title: 'Ra kết luận & Chế tài', desc: isClosed ? 'Đã hoàn tất phê duyệt kết luận' : 'Chờ quản trị viên xác nhận' },
              ].map((item) => {
                const isDone = currentStep > item.step || (isClosed && item.step === 3);
                const isCurrent = !isClosed && currentStep === item.step;
                return (
                  <li key={item.step} className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isDone
                          ? 'bg-secondary-500 text-white'
                          : isCurrent
                            ? 'bg-brand-500 text-white'
                            : 'border border-border-subtle bg-slate-50 text-text-muted'
                      }`}
                    >
                      {isDone ? '✓' : item.step}
                    </span>
                    <div>
                      <p className={`font-bold ${isCurrent ? 'text-brand-700' : 'text-text-primary'}`}>
                        {item.title}
                      </p>
                      <p className="text-[11px] text-text-muted">{item.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Decision Form Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
              <Scale className="h-4 w-4 text-brand-500" />
              Kết luận xử lý & Chế tài
            </h2>

            {isClosed && complaint.resolution ? (
              <div className="mt-4 flex flex-col gap-3 text-xs">
                <div
                  className={`rounded-xl border p-3.5 ${
                    complaint.status === 'resolved'
                      ? 'border-success-border bg-success-soft text-secondary-700'
                      : 'border-border-subtle bg-slate-100 text-text-secondary'
                  }`}
                >
                  <p className="font-bold">
                    {complaint.status === 'resolved'
                      ? 'Đã giải quyết khiếu nại'
                      : 'Đã bác bỏ khiếu nại'}
                  </p>
                  <p className="mt-1 leading-relaxed">{complaint.resolution.conclusionNote}</p>
                  <p className="mt-2 text-[11px] opacity-80">
                    {complaint.resolution.decidedBy} • {complaint.resolution.decidedAtLabel}
                  </p>
                </div>
                {complaint.resolution.sanctions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {complaint.resolution.sanctions.map((id) => (
                      <span
                        key={id}
                        className="rounded-full border border-danger-border bg-danger-soft px-2.5 py-0.5 text-[11px] font-semibold text-danger"
                      >
                        {ADMIN_COMPLAINT_SANCTION_OPTIONS.find((opt) => opt.id === id)?.label ?? id}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-4 text-xs">
                <div className="flex flex-col gap-2">
                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                      decision === 'resolve'
                        ? 'border-brand-500 bg-brand-50/70'
                        : 'border-border-subtle bg-white hover:bg-canvas/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="complaint-decision"
                      checked={decision === 'resolve'}
                      onChange={() => handleDecisionChange('resolve')}
                      className="mt-0.5 text-brand-500"
                    />
                    <span>
                      <strong className="block text-text-primary">Giải quyết khiếu nại</strong>
                      <span className="text-[11px] text-text-muted">
                        Khiếu nại có căn cứ, ghi nhận vi phạm thỏa thuận.
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                      decision === 'reject'
                        ? 'border-brand-500 bg-brand-50/70'
                        : 'border-border-subtle bg-white hover:bg-canvas/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="complaint-decision"
                      checked={decision === 'reject'}
                      onChange={() => handleDecisionChange('reject')}
                      className="mt-0.5 text-brand-500"
                    />
                    <span>
                      <strong className="block text-text-primary">Bác bỏ khiếu nại</strong>
                      <span className="text-[11px] text-text-muted">
                        Không đủ chứng cứ hoặc không phát hiện vi phạm.
                      </span>
                    </span>
                  </label>
                </div>

                {decision === 'resolve' && (
                  <fieldset className="rounded-xl border border-warning-border bg-warning-soft/50 p-3">
                    <legend className="px-1 text-[10px] font-bold uppercase tracking-wide text-warning-text">
                      Biện pháp chế tài (tùy chọn)
                    </legend>
                    <div className="mt-1 flex flex-col gap-2">
                      {ADMIN_COMPLAINT_SANCTION_OPTIONS.map((opt) => (
                        <label key={opt.id} className="flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
                          <input
                            type="checkbox"
                            checked={sanctions.includes(opt.id)}
                            onChange={() => toggleSanction(opt.id)}
                            className="h-3.5 w-3.5 rounded border-border-subtle text-brand-500"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}

                <div>
                  <label
                    htmlFor="complaint-conclusion"
                    className="mb-1.5 block text-[11px] font-bold uppercase text-text-primary"
                  >
                    Nội dung kết luận & Căn cứ xử lý <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="complaint-conclusion"
                    rows={4}
                    value={conclusionNote}
                    onChange={(event) => {
                      setFormError('');
                      setConclusionNote(event.target.value);
                    }}
                    placeholder={`Nhập kết luận và căn cứ đối chiếu (tối thiểu ${MIN_COMPLAINT_CONCLUSION_LENGTH} ký tự khi chốt)...`}
                    className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-2 text-[11px] font-medium text-danger"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={isMutating && submitMode === 'final'}
                    disabled={isMutating}
                    onClick={() => {
                      void handleAction(false);
                    }}
                    className="w-full justify-center gap-1.5"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Xác nhận kết luận
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    isLoading={isMutating && submitMode === 'draft'}
                    disabled={isMutating}
                    onClick={() => {
                      void handleAction(true);
                    }}
                    className="w-full justify-center"
                  >
                    Lưu bản nháp thẩm định
                  </Button>
                </div>
              </div>
            )}
          </section>

          {/* Case History */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
            <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-heading text-sm font-bold text-text-primary">
              <History className="h-4 w-4 text-brand-500" />
              Lịch sử xử lý vụ việc
            </h2>
            <ol className="relative mt-4 flex flex-col gap-3.5 border-l border-border-subtle pl-4 text-xs">
              {complaint.timeline.map((item) => (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white"
                  />
                  <p className="text-[11px] font-medium tabular-nums text-text-muted">
                    {item.timeLabel}
                  </p>
                  <p className="mt-0.5 text-text-secondary">
                    <strong className="font-semibold text-text-primary">{item.actorName}</strong>{' '}
                    — {item.summary}
                  </p>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => onOpenAuditLogs(`#${complaint.code}`)}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              Xem trong nhật ký hệ thống
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </aside>
      </div>

      {/* Evidence Preview Modal */}
      <Modal
        isOpen={Boolean(selectedEvidence)}
        onClose={() => setSelectedEvidence(null)}
        title={selectedEvidence?.fileName ?? 'Chi tiết chứng cứ'}
        description={selectedEvidence?.metaLabel}
        size="2xl"
      >
        {selectedEvidence?.kind === 'image' && selectedEvidence.url ? (
          <div className="overflow-hidden rounded-2xl bg-brand-900/5">
            <img
              src={selectedEvidence.url}
              alt={selectedEvidence.fileName}
              className="max-h-[70vh] w-full object-contain"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-border-subtle bg-canvas/60 p-4 text-xs leading-relaxed text-text-secondary">
            {selectedEvidence?.excerpt ?? 'Không có nội dung trích xuất.'}
          </div>
        )}
      </Modal>
    </div>
  );
}

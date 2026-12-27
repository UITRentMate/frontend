import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  DoorOpen,
  ImagePlus,
  Search,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';

import { Button, Input, Modal } from '@/components/ui';
import { formatVndInput, sanitizeVndDigits } from '@/utils/formatCurrency';

import { MAX_DESCRIPTION_LENGTH } from '../constants';
import type {
  CompleteIncidentInput,
  IncidentCompletionViewProps,
  IncidentCostBearer,
  IncidentMediaAttachment,
} from '../types';
import {
  formatFileSizeLabel,
  formatVnd,
  readFileAsDataUrl,
  validateIncidentMediaFile,
} from '../utils/helpers';

export function IncidentCompletionView({
  ticket,
  isPending,
  localError,
  onClearError,
  onBackToDashboard,
  onSubmitCompletion,
}: IncidentCompletionViewProps) {
  const initialCost = ticket.actualCostVnd ?? ticket.estimatedCostVnd ?? 0;
  const [costInput, setCostInput] = useState<string>(String(initialCost));
  const [costBearer, setCostBearer] = useState<Exclude<IncidentCostBearer, 'undecided'>>(
    ticket.costBearer === 'tenant' ? 'tenant' : 'landlord',
  );
  const [afterPhotos, setAfterPhotos] = useState<CompleteIncidentInput['afterPhotos']>(() =>
    ticket.afterMedia.map((media) => ({
      fileName: media.fileName,
      fileSizeLabel: media.fileSizeLabel,
      url: media.url,
    })),
  );
  const [messageToTenant, setMessageToTenant] = useState<string>(
    ticket.technicianNote ??
      'Thợ đã hoàn tất khắc phục sự cố và kiểm tra vận hành ổn định. Bạn vui lòng kiểm tra lại và bấm Nghiệm thu trên app giúp mình nhé.',
  );
  const [uploadError, setUploadError] = useState<string>('');
  const [zoomMedia, setZoomMedia] = useState<IncidentMediaAttachment | null>(null);

  const parsedCost = Number.parseInt(costInput.replace(/\D/g, ''), 10);
  const safeCostVnd = Number.isFinite(parsedCost) ? parsedCost : 0;

  const handleUploadAfterPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) {
      return;
    }

    onClearError();
    setUploadError('');

    const pickedFiles = files.slice(0, Math.max(0, 5 - afterPhotos.length));
    if (pickedFiles.length === 0) {
      setUploadError('Chỉ được tải lên tối đa 5 ảnh nghiệm thu.');
      return;
    }

    for (const file of pickedFiles) {
      const fileError = validateIncidentMediaFile(file, false);
      if (fileError) {
        setUploadError(fileError);
        return;
      }
    }

    try {
      const parsed = await Promise.all(
        pickedFiles.map(async (file) => ({
          fileName: file.name,
          fileSizeLabel: formatFileSizeLabel(file.size),
          url: await readFileAsDataUrl(file),
        })),
      );
      setAfterPhotos((prev) => [...prev, ...parsed].slice(0, 5));
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Không thể đọc ảnh nghiệm thu. Vui lòng thử lại.',
      );
    }
  };

  const handleRemoveAfterPhoto = (index: number) => {
    setAfterPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitCompletion({
      ticketId: ticket.id,
      actualCostVnd: safeCostVnd,
      costBearer,
      afterPhotos,
      messageToTenant,
      asDraft: false,
    });
  };

  const handleSaveDraft = () => {
    onSubmitCompletion({
      ticketId: ticket.id,
      actualCostVnd: safeCostVnd,
      costBearer,
      afterPhotos,
      messageToTenant,
      asDraft: true,
    });
  };

  const activeError = uploadError || localError;

  return (
    <div className="flex flex-col gap-4">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Điều hướng hoàn thành sự cố"
          className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-text-muted"
        >
          <span>Tài chính &amp; Vận hành</span>
          <span>&gt;</span>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="hover:text-brand-600 hover:underline"
          >
            Báo cáo sự cố
          </button>
          <span>&gt;</span>
          <span className="font-semibold text-text-primary">Báo xong {ticket.ticketCode}</span>
        </nav>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách sự cố
        </button>
      </div>

      {/* Header Metadata Strip (Image #2) */}
      <section className="rounded-[20px] border border-slate-200/80 bg-white p-5 shadow-soft-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-xl font-bold text-text-primary">
              {ticket.ticketCode} — {ticket.title}
            </h1>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-800">
              Đang xử lý
            </span>
            <span className="text-xs font-medium text-text-muted">→ Chờ nghiệm thu</span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
            <CalendarClock className="h-3.5 w-3.5" />
            Thợ đã hẹn: {ticket.scheduledSlotLabel ?? 'Đã xác nhận'} • Đã hoàn thành thi công
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <DoorOpen className="h-4 w-4" />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase text-text-muted">Phòng sự cố</span>
              <p className="mt-0.5 text-sm font-bold text-brand-700">
                {ticket.roomCode} <span className="font-normal text-text-secondary">{ticket.floorLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-text-secondary">
              <UserCheck className="h-4 w-4" />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase text-text-muted">Khách thuê</span>
              <p className="mt-0.5 text-sm font-bold text-text-primary">
                {ticket.reporterName}{' '}
                <span className="text-xs font-normal text-text-muted">({ticket.reporterPhone})</span>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Wrench className="h-4 w-4" />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase text-text-muted">Kỹ thuật viên</span>
              <p className="mt-0.5 text-sm font-bold text-text-primary">
                {ticket.technicianName ?? 'Đội kỹ thuật'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-text-secondary">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase text-text-muted">Thời gian lập</span>
              <p className="mt-0.5 text-sm font-bold text-text-primary">{ticket.reportedAtLabel}</p>
            </div>
          </div>
        </div>
      </section>

      {activeError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      {/* 2-Column Workspace (Image #2) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Card: Initial State & Tech Note */}
        <section className="flex flex-col gap-5 rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-brand-600" />
              <h2 className="font-heading text-base font-bold text-text-primary">
                Hiện trạng ban đầu &amp; Bằng chứng
              </h2>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-text-secondary">
              {ticket.reportedAtLabel}
            </span>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Mô tả sự cố từ khách thuê
            </h3>
            <p className="mt-2 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-text-secondary">
              &ldquo;{ticket.description}&rdquo;
            </p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Ảnh hiện trường khách gửi (trước khi sửa)
              </h3>
              <span className="text-xs text-text-muted">
                {ticket.beforeMedia.length} ảnh kèm theo
              </span>
            </div>

            {ticket.beforeMedia.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center text-xs text-text-muted">
                Không có ảnh đính kèm ban đầu.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ticket.beforeMedia.map((media) => (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => setZoomMedia(media)}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-left"
                  >
                    <img
                      src={media.url}
                      alt={media.fileName}
                      className="h-44 w-full object-cover opacity-90 transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-text-primary shadow-soft-xs">
                      <Search className="h-3.5 w-3.5" />
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 rounded-md bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white">
                      Ảnh tiếp nhận ban đầu
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {ticket.technicianNote && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Ghi chú từ thợ kỹ thuật
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-emerald-950">
                {ticket.technicianNote}
              </p>
            </div>
          )}
        </section>

        {/* Right Card: Cost Settlement & After-repair Evidence */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-between gap-5 rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm"
        >
          <div className="flex flex-col gap-5">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <h2 className="font-heading text-base font-bold text-text-primary">
                  Xác nhận hoàn thành &amp; Phân bổ chi phí
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Ghi nhận chi phí thực tế và tải bằng chứng hoàn tất để chuyển khách thuê nghiệm thu.
              </p>
            </div>

            {/* Cost Input */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="completion-cost-input"
                  className="text-xs font-bold text-text-primary"
                >
                  Tổng chi phí sửa chữa / vật tư thay thế <span className="text-rose-500">*</span>
                </label>
                <span className="text-xs font-semibold text-brand-600">
                  Hiển thị: {formatVnd(safeCostVnd)}
                </span>
              </div>
              <Input
                id="completion-cost-input"
                type="text"
                inputMode="numeric"
                maxLength={15}
                placeholder="Ví dụ: 250.000"
                value={formatVndInput(costInput)}
                onChange={(event) => {
                  onClearError();
                  setCostInput(sanitizeVndDigits(event.target.value));
                }}
                rightElement={<span className="text-xs font-bold text-brand-600">VNĐ</span>}
              />
              {ticket.costLineItems.length > 0 && (
                <p className="mt-1.5 text-xs text-text-muted">
                  Hạng mục dự kiến: {ticket.costLineItems.map((item) => item.label).join(' + ')}
                </p>
              )}
            </div>

            {/* Cost Bearer Radio Cards */}
            <div>
              <span className="mb-2 block text-xs font-bold text-text-primary">
                Bên chịu chi phí sửa chữa <span className="text-rose-500">*</span>
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setCostBearer('landlord')}
                  className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-bold transition-all ${
                    costBearer === 'landlord'
                      ? 'border-brand-500 bg-brand-50/70 text-brand-700'
                      : 'border-slate-200 bg-white text-text-secondary hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full border-4 ${
                      costBearer === 'landlord'
                        ? 'border-brand-600 bg-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  />
                  <span>Chủ trọ chịu</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCostBearer('tenant')}
                  className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-bold transition-all ${
                    costBearer === 'tenant'
                      ? 'border-rose-500 bg-rose-50/70 text-rose-700'
                      : 'border-slate-200 bg-white text-text-secondary hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full border-4 ${
                      costBearer === 'tenant'
                        ? 'border-rose-600 bg-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  />
                  <span>Người thuê chịu (Cộng bill)</span>
                </button>
              </div>
            </div>

            {/* Required After-repair Photo Evidence */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-text-primary">
                  Ảnh chụp sau khi sửa xong <span className="text-rose-500">*</span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Tối thiểu 1 ảnh bằng chứng
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {afterPhotos.map((photo, idx) => (
                  <div
                    key={`${photo.fileName}-${idx}`}
                    className="relative h-24 w-32 overflow-hidden rounded-xl border border-emerald-200 bg-slate-100"
                  >
                    <img
                      src={photo.url}
                      alt={photo.fileName}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      Đã tải ảnh
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAfterPhoto(idx)}
                      aria-label={`Xóa ảnh ${photo.fileName}`}
                      className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/70 p-0.5 text-white hover:bg-slate-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                <label className="flex h-24 w-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-brand-300 bg-brand-50/30 px-2 text-center text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-50">
                  <ImagePlus className="mb-1 h-4 w-4" />
                  <span>+ Thêm ảnh / Hóa đơn</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      void handleUploadAfterPhotos(event);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Message to Tenant */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="completion-message-input"
                  className="text-xs font-bold text-text-primary"
                >
                  Lời nhắn gửi khách kiểm tra nghiệm thu <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-text-muted">
                  {messageToTenant.length}/{MAX_DESCRIPTION_LENGTH} ký tự
                </span>
              </div>
              <textarea
                id="completion-message-input"
                rows={3}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={messageToTenant}
                onChange={(event) => {
                  onClearError();
                  setMessageToTenant(event.target.value);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Button
              type="submit"
              variant="eco"
              size="lg"
              isLoading={isPending}
              className="w-full gap-2 rounded-xl"
            >
              <CheckCircle2 className="h-4 w-4" />
              Báo xong &amp; Gửi yêu cầu nghiệm thu
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={handleSaveDraft}
              className="w-full gap-1.5 text-brand-600"
            >
              <BookmarkCheck className="h-4 w-4" />
              Lưu nháp chi phí (Chưa gửi khách)
            </Button>
          </div>
        </form>
      </div>

      {/* Media Zoom Modal */}
      <Modal
        isOpen={Boolean(zoomMedia)}
        onClose={() => setZoomMedia(null)}
        title={zoomMedia?.fileName ?? 'Ảnh hiện trường sự cố'}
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

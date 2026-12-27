import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  Wrench,
  Zap,
} from 'lucide-react';

import { Button, Input, Modal } from '@/components/ui';

import { QUICK_TECHNICIAN_SLOTS } from '../constants';
import type { IncidentIntakeViewProps, IncidentMediaAttachment } from '../types';
import { validateAddTechnicianInput } from '../utils/helpers';

export function IncidentIntakeView({
  ticket,
  overview,
  isPending,
  localError,
  onClearError,
  onBackToDashboard,
  onSubmitIntake,
  onAddTechnician,
}: IncidentIntakeViewProps) {
  const defaultTechId = ticket.technicianId ?? overview.technicians[0]?.id ?? '';
  const [selectedSlot, setSelectedSlot] = useState<string>(
    ticket.scheduledSlotLabel ?? QUICK_TECHNICIAN_SLOTS[0].label,
  );
  const [customSlot, setCustomSlot] = useState<string>(
    ticket.scheduledSlotLabel ?? QUICK_TECHNICIAN_SLOTS[0].label,
  );
  const [technicianId, setTechnicianId] = useState<string>(defaultTechId);
  const [actionPlanNote, setActionPlanNote] = useState<string>(
    ticket.actionPlanNote ??
      'Đã liên hệ kỹ thuật viên qua kiểm tra và xử lý tại phòng. Đề nghị khách có mặt hỗ trợ mở cửa.',
  );
  const [notifyTenantSms, setNotifyTenantSms] = useState<boolean>(true);
  const [zoomMedia, setZoomMedia] = useState<IncidentMediaAttachment | null>(null);

  const [isAddTechOpen, setIsAddTechOpen] = useState<boolean>(false);
  const [newTechName, setNewTechName] = useState<string>('');
  const [newTechSpecialty, setNewTechSpecialty] = useState<string>('Điện & Nước');
  const [newTechPhone, setNewTechPhone] = useState<string>('');
  const [addTechError, setAddTechError] = useState<string>('');

  const handleChooseQuickSlot = (slotLabel: string) => {
    onClearError();
    setSelectedSlot(slotLabel);
    setCustomSlot(slotLabel);
  };

  const handleConfirmSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitIntake({
      ticketId: ticket.id,
      scheduledSlotLabel: customSlot.trim() || selectedSlot,
      technicianId,
      actionPlanNote,
      notifyTenantSms,
      asDraft: false,
    });
  };

  const handleSaveDraft = () => {
    onSubmitIntake({
      ticketId: ticket.id,
      scheduledSlotLabel: customSlot.trim() || selectedSlot,
      technicianId,
      actionPlanNote,
      notifyTenantSms,
      asDraft: true,
    });
  };

  const handleSubmitNewTechnician = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const techInput = {
      name: newTechName,
      specialty: newTechSpecialty,
      phone: newTechPhone,
    };
    const validationError = validateAddTechnicianInput(techInput);
    if (validationError) {
      setAddTechError(validationError);
      return;
    }

    setAddTechError('');
    const createdTechId = await onAddTechnician(techInput);
    if (createdTechId) {
      setTechnicianId(createdTechId);
      setIsAddTechOpen(false);
      setNewTechName('');
      setNewTechPhone('');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top breadcrumb & back button (single line, no wrapping slop) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách sự cố
        </button>

        <nav
          aria-label="Điều hướng bước xử lý"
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
          <span className="font-semibold text-text-primary">Tiếp nhận {ticket.ticketCode}</span>
        </nav>
      </div>

      {/* Ticket Summary Header */}
      <section className="flex flex-col gap-3 rounded-[20px] border border-slate-200/80 bg-white px-6 py-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-heading text-xl font-bold text-text-primary">
            {ticket.ticketCode} — {ticket.title}
          </h1>
          <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-700">
            Mới tiếp nhận
          </span>
          {ticket.priority === 'urgent' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              Khẩn cấp • Gấp
            </span>
          )}
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
          <Clock3 className="h-3.5 w-3.5" />
          {ticket.slaRemainingLabel ?? 'Còn 48h để tiếp nhận theo quy định'}
        </span>
      </section>

      {localError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Left Column: Details, Media, Progress Stepper */}
        <section className="flex flex-col gap-5 rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-4">
            <div>
              <span className="text-xs font-medium text-text-muted">Phòng sự cố</span>
              <div className="mt-1">
                <span className="inline-flex rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                  {ticket.roomCode} ({ticket.areaLabel})
                </span>
              </div>
            </div>
            <div>
              <span className="text-xs font-medium text-text-muted">Người báo</span>
              <p className="mt-1 text-sm font-bold text-text-primary">{ticket.reporterName}</p>
            </div>
            <div>
              <span className="text-xs font-medium text-text-muted">Liên hệ</span>
              <p className="mt-1 text-sm font-semibold text-text-secondary">
                {ticket.reporterPhone}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-text-muted">Thời gian gửi</span>
              <p className="mt-1 text-sm font-semibold text-text-secondary">
                {ticket.reportedAtLabel}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-text-primary">Mô tả chi tiết từ khách thuê</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Sự cố đột xuất
              </span>
            </div>
            <p className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 text-sm leading-relaxed text-text-secondary">
              &ldquo;{ticket.description}&rdquo;
            </p>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-text-primary">
                Ảnh &amp; Video hiện trường ({String(ticket.beforeMedia.length).padStart(2, '0')} tệp
                đính kèm)
              </h2>
            </div>

            {ticket.beforeMedia.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center text-xs text-text-muted">
                Phiếu hiện chưa có ảnh hoặc video đính kèm.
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
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                      <Search className="h-3 w-3" />
                      {media.kind === 'video' ? 'Video MP4' : 'Phóng to'}
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white">
                      {media.fileName} • {media.fileSizeLabel}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4-Step Incident Workflow Stepper */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Trạng thái xử lý sự cố
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { step: '1', label: 'Gửi báo cáo', sub: ticket.reportedAtLabel, state: 'done' },
                { step: '2', label: 'Tiếp nhận & Hẹn', sub: 'Đang thực hiện', state: 'active' },
                { step: '3', label: 'Sửa chữa', sub: 'Chờ lịch', state: 'todo' },
                { step: '4', label: 'Nghiệm thu', sub: 'Khách duyệt', state: 'todo' },
              ].map((item) => (
                <div key={item.step} className="flex flex-col items-center text-center">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      item.state === 'done' || item.state === 'active'
                        ? 'bg-brand-500 text-white shadow-soft-xs'
                        : 'border border-slate-200 bg-slate-50 text-text-muted'
                    }`}
                  >
                    {item.state === 'done' ? <Check className="h-4 w-4" /> : item.step}
                  </span>
                  <span
                    className={`mt-2 text-xs font-bold ${
                      item.state === 'active' ? 'text-brand-600' : 'text-text-primary'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-text-muted">{item.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Schedule & Assign Technician Form */}
        <form
          onSubmit={handleConfirmSubmit}
          className="flex flex-col justify-between gap-5 rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm"
        >
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-brand-600" />
                <h2 className="font-heading text-lg font-bold text-text-primary">
                  Tiếp nhận &amp; Lên lịch thợ
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Lên phương án và hẹn giờ để hệ thống gửi thông báo cho khách mở phòng.
              </p>
            </div>

            {/* Slot selection */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-text-primary">
                  Thời gian thợ qua sửa <span className="text-rose-500">*</span>
                </span>
                <span className="text-xs font-semibold text-brand-600">Chọn khung giờ nhanh</span>
              </div>

              <div className="flex flex-col gap-2">
                {QUICK_TECHNICIAN_SLOTS.map((slot) => {
                  const active = selectedSlot === slot.label && customSlot === slot.label;
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      onClick={() => handleChooseQuickSlot(slot.label)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                        active
                          ? 'border-brand-500 bg-brand-50/70 text-brand-700'
                          : 'border-slate-200 bg-white text-text-primary hover:border-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {slot.isOptimal ? (
                          <Zap className="h-3.5 w-3.5 text-brand-600" />
                        ) : (
                          <Clock3 className="h-3.5 w-3.5 text-text-muted" />
                        )}
                        <span>{slot.label}</span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                            slot.isOptimal
                              ? 'bg-brand-100 text-brand-700'
                              : 'bg-slate-100 text-text-muted'
                          }`}
                        >
                          {slot.hint}
                        </span>
                      </span>
                      {active && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5">
                <Input
                  aria-label="Khung giờ tùy chỉnh"
                  value={customSlot}
                  onChange={(event) => {
                    onClearError();
                    setCustomSlot(event.target.value);
                  }}
                  placeholder="Hoặc nhập khung giờ khác (VD: Ngày mai, 14:00)"
                  leftIcon={<CalendarClock className="h-4 w-4 text-text-muted" />}
                />
              </div>
            </div>

            {/* Technician selection */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="intake-technician-select"
                  className="text-xs font-bold text-text-primary"
                >
                  Thợ phụ trách <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onClearError();
                    setIsAddTechOpen(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm danh bạ thợ
                </button>
              </div>
              <select
                id="intake-technician-select"
                value={technicianId}
                onChange={(event) => {
                  onClearError();
                  setTechnicianId(event.target.value);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
              >
                {overview.technicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name} ({tech.specialty}) • {tech.phone}
                  </option>
                ))}
              </select>
            </div>

            {/* Action plan note */}
            <div>
              <label
                htmlFor="intake-plan-note"
                className="mb-1.5 block text-xs font-bold text-text-primary"
              >
                Phương án xử lý &amp; Ghi chú cho khách <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="intake-plan-note"
                rows={3}
                value={actionPlanNote}
                onChange={(event) => {
                  onClearError();
                  setActionPlanNote(event.target.value);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-text-primary focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            {/* SMS/Zalo Toggle */}
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-text-primary">
              <span className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-brand-600" />
                Gửi tin nhắn Zalo/SMS tự động cho khách thuê
              </span>
              <input
                type="checkbox"
                checked={notifyTenantSms}
                onChange={(event) => setNotifyTenantSms(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isPending}
              className="w-full gap-2 rounded-xl"
            >
              <CalendarClock className="h-4 w-4" />
              Xác nhận tiếp nhận &amp; Hẹn thợ
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={handleSaveDraft}
              className="w-full text-brand-600"
            >
              Lưu bản nháp ghi chú nội bộ
            </Button>
          </div>
        </form>
      </div>

      {/* Media Lightbox Modal */}
      <Modal
        isOpen={Boolean(zoomMedia)}
        onClose={() => setZoomMedia(null)}
        title={zoomMedia?.fileName ?? 'Ảnh hiện trường sự cố'}
        size="2xl"
      >
        {zoomMedia && (
          <div className="flex flex-col gap-3">
            <img
              src={zoomMedia.url}
              alt={zoomMedia.fileName}
              className="max-h-[70vh] w-full rounded-xl object-contain bg-slate-900"
            />
            <p className="text-xs text-text-muted">
              {zoomMedia.fileSizeLabel} • Chụp lúc {zoomMedia.capturedAtLabel}
            </p>
          </div>
        )}
      </Modal>

      {/* Add Technician Modal */}
      <Modal
        isOpen={isAddTechOpen}
        onClose={() => {
          setAddTechError('');
          setIsAddTechOpen(false);
        }}
        title="Thêm kỹ thuật viên vào danh bạ"
        size="md"
      >
        <form
          onSubmit={(event) => {
            void handleSubmitNewTechnician(event);
          }}
          className="flex flex-col gap-4"
        >
          {addTechError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{addTechError}</span>
            </div>
          )}
          <Input
            label="Họ và tên thợ *"
            placeholder="VD: Phạm Quốc Bảo"
            value={newTechName}
            onChange={(event) => {
              setAddTechError('');
              setNewTechName(event.target.value);
            }}
          />
          <Input
            label="Chuyên môn *"
            placeholder="VD: Điện lạnh & Điều hòa"
            value={newTechSpecialty}
            onChange={(event) => {
              setAddTechError('');
              setNewTechSpecialty(event.target.value);
            }}
          />
          <Input
            label="Số điện thoại liên hệ *"
            placeholder="VD: 0908123456"
            value={newTechPhone}
            onChange={(event) => {
              setAddTechError('');
              setNewTechPhone(event.target.value);
            }}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAddTechError('');
                setIsAddTechOpen(false);
              }}
            >
              Đóng
            </Button>
            <Button type="submit" variant="primary" isLoading={isPending}>
              Lưu vào danh bạ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

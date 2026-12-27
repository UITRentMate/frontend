import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ImagePlus, X } from 'lucide-react';

import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/ToastProvider';
import { repairTicketsApi } from '@/features/repair-tickets/api/repairTicketsApi';
import { viewingAppointmentsApi } from '@/features/viewing-appointments/api/viewingAppointmentsApi';

import type {
  AiPendingAction,
  AiRepairTicketDraftPayload,
  AiViewingAppointmentDraftPayload,
} from '../types';
import { isSafeInternalPath } from '../utils/uiHelpers';

export interface AiActionDraftCardProps {
  action: AiPendingAction;
  messageServerId?: string;
  onStatusChange: (next: AiPendingAction) => void;
  onPersistStatus: (
    messageServerId: string,
    status: 'SUBMITTED' | 'CANCELLED',
    resultId?: string,
    resultPath?: string,
  ) => Promise<void>;
  onNavigate?: () => void;
}

function isoToDatetimeLocal(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`;
}

function datetimeLocalToVietnamIso(value: string): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const iso = `${value}:00+07:00`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return iso;
}

export function AiActionDraftCard({
  action,
  messageServerId,
  onStatusChange,
  onPersistStatus,
  onNavigate,
}: AiActionDraftCardProps) {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Repair ticket state
  const repairPayload =
    action.type === 'CREATE_REPAIR_TICKET'
      ? (action.payload as AiRepairTicketDraftPayload)
      : null;
  const [title, setTitle] = useState(repairPayload?.title ?? '');
  const [description, setDescription] = useState(repairPayload?.description ?? '');
  const [priority, setPriority] = useState<AiRepairTicketDraftPayload['priority']>(
    repairPayload?.priority ?? 'MEDIUM',
  );
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Viewing appointment state
  const viewingPayload =
    action.type === 'CREATE_VIEWING_APPOINTMENT'
      ? (action.payload as AiViewingAppointmentDraftPayload)
      : null;
  const [slotLocal, setSlotLocal] = useState(
    isoToDatetimeLocal(viewingPayload?.proposedSlots?.[0]),
  );
  const [contactPhone, setContactPhone] = useState(viewingPayload?.contactPhone ?? '');
  const [note, setNote] = useState(viewingPayload?.note ?? '');

  if (action.status === 'SUBMITTED') {
    const label =
      action.type === 'CREATE_REPAIR_TICKET'
        ? 'Đã gửi báo cáo sự cố'
        : 'Đã gửi lịch hẹn xem phòng';
    return (
      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-800">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {label}
        </span>
        {isSafeInternalPath(action.resultPath) && (
          <Link
            to={action.resultPath}
            onClick={onNavigate}
            className="font-semibold text-emerald-900 underline-offset-2 hover:underline"
          >
            Xem chi tiết →
          </Link>
        )}
      </div>
    );
  }

  if (action.status === 'CANCELLED') {
    return (
      <div className="mt-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] text-zinc-500">
        Đã hủy bản nháp: {action.summary}
      </div>
    );
  }

  const handleCancel = async () => {
    if (isSubmitting) return;
    setLocalError(null);
    if (messageServerId) {
      setIsSubmitting(true);
      try {
        await onPersistStatus(messageServerId, 'CANCELLED');
      } catch (error) {
        setLocalError(
          error instanceof Error ? error.message : 'Không thể hủy bản nháp lúc này.',
        );
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
    }
    onStatusChange({ ...action, status: 'CANCELLED' });
  };

  const handleAddFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length === 0) return;
    setFiles((prev) => {
      const merged = [...prev, ...selected];
      if (merged.length > 5) {
        toast.info('Chỉ đính kèm tối đa 5 ảnh hiện trạng.');
      }
      return merged.slice(0, 5);
    });
    setLocalError(null);
    event.target.value = '';
  };

  const handleSubmitRepair = async () => {
    if (!repairPayload || isSubmitting) return;
    setLocalError(null);
    if (title.trim().length < 5) {
      setLocalError('Tiêu đề cần ít nhất 5 ký tự.');
      return;
    }
    if (description.trim().length < 10) {
      setLocalError('Mô tả cần ít nhất 10 ký tự.');
      return;
    }
    if (files.length === 0) {
      setLocalError('Vui lòng chọn ít nhất 1 ảnh hiện trạng sự cố.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await repairTicketsApi.create({
        roomId: repairPayload.scope === 'COMMON_AREA' ? undefined : repairPayload.roomId ?? undefined,
        propertyId: repairPayload.propertyId,
        title: title.trim(),
        description: description.trim(),
        priority,
        attachments: files,
      });
      const resultPath = `/incidents/${encodeURIComponent(created.id)}`;
      const next: AiPendingAction = {
        ...action,
        status: 'SUBMITTED',
        resultId: created.id,
        resultPath,
      };
      onStatusChange(next);
      toast.success('Đã gửi báo cáo sự cố thành công.');
      if (messageServerId) {
        await onPersistStatus(messageServerId, 'SUBMITTED', created.id, resultPath).catch(() => {
          toast.warning('Đã tạo phiếu sự cố nhưng chưa lưu được trạng thái thẻ.');
        });
      }
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Không thể gửi báo cáo sự cố.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitViewing = async () => {
    if (!viewingPayload || isSubmitting) return;
    setLocalError(null);
    const isoSlot = datetimeLocalToVietnamIso(slotLocal);
    if (!isoSlot || new Date(isoSlot).getTime() <= Date.now()) {
      setLocalError('Vui lòng chọn thời gian xem phòng trong tương lai.');
      return;
    }
    const cleanPhone = contactPhone.trim();
    if (cleanPhone && !/^0\d{9}$/.test(cleanPhone)) {
      setLocalError('Số điện thoại cần gồm 10 chữ số bắt đầu bằng 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await viewingAppointmentsApi.create({
        roomId: viewingPayload.roomId,
        proposedSlots: [isoSlot],
        ...(cleanPhone ? { contactPhone: cleanPhone } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      const resultPath = `/viewing-appointments/${encodeURIComponent(created.appointmentId)}`;
      const next: AiPendingAction = {
        ...action,
        status: 'SUBMITTED',
        resultId: created.appointmentId,
        resultPath,
      };
      onStatusChange(next);
      toast.success('Đã gửi yêu cầu đặt lịch xem phòng.');
      if (messageServerId) {
        await onPersistStatus(
          messageServerId,
          'SUBMITTED',
          created.appointmentId,
          resultPath,
        ).catch(() => {
          toast.warning('Đã đặt lịch xem nhưng chưa lưu được trạng thái thẻ.');
        });
      }
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Không thể đặt lịch xem phòng.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (repairPayload) {
    return (
      <div className="mt-2.5 space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-[11px] text-text-primary">
        <div>
          <p className="font-semibold text-text-primary">Bản nháp báo sự cố</p>
          <p className="text-text-muted">{repairPayload.roomLabel}</p>
        </div>

        <label className="block space-y-1">
          <span className="font-medium text-text-secondary">Tiêu đề</span>
          <input
            type="text"
            value={title}
            maxLength={200}
            disabled={isSubmitting}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none disabled:bg-zinc-100"
          />
        </label>

        <label className="block space-y-1">
          <span className="font-medium text-text-secondary">Mô tả</span>
          <textarea
            rows={2}
            value={description}
            maxLength={2000}
            disabled={isSubmitting}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none disabled:bg-zinc-100"
          />
        </label>

        <div className="flex items-center gap-2">
          <label className="flex-1 space-y-1">
            <span className="font-medium text-text-secondary">Mức ưu tiên</span>
            <select
              value={priority}
              disabled={isSubmitting}
              onChange={(e) => setPriority(e.target.value as AiRepairTicketDraftPayload['priority'])}
              className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs focus:border-brand-500 focus:outline-none disabled:bg-zinc-100"
            >
              <option value="LOW">Thấp</option>
              <option value="MEDIUM">Trung bình</option>
              <option value="HIGH">Cao</option>
              <option value="URGENT">Khẩn cấp</option>
            </select>
          </label>

          <div className="space-y-1 pt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={isSubmitting}
              className="hidden"
              onChange={handleAddFiles}
            />
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-text-primary hover:bg-zinc-100 disabled:opacity-50"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Ảnh ({files.length}/5)
            </button>
          </div>
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {files.map((file, idx) => (
              <span
                key={`${file.name}-${idx}`}
                className="inline-flex max-w-[140px] items-center gap-1 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px]"
              >
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label="Xóa ảnh"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-text-muted hover:text-danger"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {localError && <p className="font-medium text-danger">{localError}</p>}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={handleCancel} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={handleSubmitRepair} isLoading={isSubmitting}>
            Gửi báo cáo
          </Button>
        </div>
      </div>
    );
  }

  if (viewingPayload) {
    return (
      <div className="mt-2.5 space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-[11px] text-text-primary">
        <div>
          <p className="font-semibold text-text-primary">Xác nhận lịch xem phòng</p>
          <p className="font-medium text-text-secondary">{viewingPayload.roomTitle}</p>
          <p className="truncate text-text-muted">{viewingPayload.address}</p>
        </div>

        <label className="block space-y-1">
          <span className="font-medium text-text-secondary">Thời gian mong muốn</span>
          <input
            type="datetime-local"
            value={slotLocal}
            disabled={isSubmitting}
            onChange={(e) => setSlotLocal(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-brand-500 focus:outline-none disabled:bg-zinc-100"
          />
        </label>

        <label className="block space-y-1">
          <span className="font-medium text-text-secondary">Số điện thoại liên hệ</span>
          <input
            type="tel"
            value={contactPhone}
            disabled={isSubmitting}
            placeholder="09xxxxxxxx"
            onChange={(e) => setContactPhone(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-brand-500 focus:outline-none disabled:bg-zinc-100"
          />
        </label>

        <label className="block space-y-1">
          <span className="font-medium text-text-secondary">Ghi chú (tùy chọn)</span>
          <input
            type="text"
            value={note}
            maxLength={500}
            disabled={isSubmitting}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Em đi làm về ghé xem..."
            className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-brand-500 focus:outline-none disabled:bg-zinc-100"
          />
        </label>

        {localError && <p className="font-medium text-danger">{localError}</p>}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={handleCancel} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={handleSubmitViewing} isLoading={isSubmitting}>
            Đặt lịch xem
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

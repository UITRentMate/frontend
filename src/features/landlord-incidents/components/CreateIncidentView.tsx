import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ImagePlus,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';

import { Button, Input } from '@/components/ui';

import { MAX_CREATE_ATTACHMENTS, MAX_DESCRIPTION_LENGTH } from '../constants';
import type { CreateIncidentViewProps, CreateLandlordIncidentInput, IncidentPriority } from '../types';
import {
  formatFileSizeLabel,
  readFileAsDataUrl,
  validateIncidentMediaFile,
} from '../utils/helpers';

export function CreateIncidentView({
  overview,
  isPending,
  localError,
  onClearError,
  onCancel,
  onSubmit,
}: CreateIncidentViewProps) {
  const defaultRoom = overview.roomOptions[0]?.roomCode ?? '';
  const [roomCode, setRoomCode] = useState<string>(defaultRoom);
  const [priority, setPriority] = useState<IncidentPriority>('normal');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [attachments, setAttachments] = useState<CreateLandlordIncidentInput['attachments']>([]);
  const [uploadError, setUploadError] = useState<string>('');

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) {
      return;
    }

    onClearError();
    setUploadError('');

    const remainingSlots = MAX_CREATE_ATTACHMENTS - attachments.length;
    if (remainingSlots <= 0) {
      setUploadError(`Chỉ được đính kèm tối đa ${MAX_CREATE_ATTACHMENTS} tệp hiện trường.`);
      return;
    }

    const pickedFiles = files.slice(0, remainingSlots);
    for (const file of pickedFiles) {
      const fileError = validateIncidentMediaFile(file, true);
      if (fileError) {
        setUploadError(fileError);
        return;
      }
    }

    try {
      const parsed = await Promise.all(
        pickedFiles.map(async (file) => {
          const url = await readFileAsDataUrl(file);
          return {
            fileName: file.name,
            fileSizeLabel: formatFileSizeLabel(file.size),
            kind: file.type.startsWith('video/') ? ('video' as const) : ('image' as const),
            url,
          };
        }),
      );
      setAttachments((prev) => [...prev, ...parsed]);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Không thể đọc tệp đính kèm. Vui lòng thử lại.',
      );
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index));
    setUploadError('');
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({
      roomCode,
      priority,
      title,
      description,
      attachments,
    });
  };

  const activeError = uploadError || localError;

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách sự cố
        </button>

        <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
          <span className="h-2 w-2 rounded-full bg-brand-500" />
          Mã tạm: #TKT-202610-NEW
        </span>
      </div>

      <form
        onSubmit={handleFormSubmit}
        className="rounded-[20px] border border-slate-200/80 bg-white p-6 shadow-soft-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-brand-50 px-2.5 py-1 font-bold uppercase tracking-wide text-brand-700">
            HỖ TRỢ KỸ THUẬT
          </span>
          <span className="text-text-muted">• Tiếp nhận &amp; Điều phối thợ</span>
        </div>

        <h1 className="mt-2.5 font-heading text-2xl font-bold text-text-primary">
          Tạo phiếu sửa chữa mới
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Chủ trọ chủ động lập phiếu tiếp nhận sự cố kỹ thuật hoặc hư hỏng phòng trọ.
        </p>

        {activeError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{activeError}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-5">
          {/* Room selection */}
          <div>
            <label
              htmlFor="incident-room-select"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              Phòng trọ <span className="text-rose-500">*</span>
            </label>
            <select
              id="incident-room-select"
              value={roomCode}
              onChange={(event) => {
                onClearError();
                setRoomCode(event.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-text-primary focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            >
              {overview.roomOptions.map((room) => (
                <option key={room.roomCode} value={room.roomCode}>
                  {room.roomCode} — {room.tenantName} ({room.tenantPhone} • {room.floorLabel} -{' '}
                  {room.areaLabel})
                </option>
              ))}
            </select>
          </div>

          {/* Priority selector */}
          <div>
            <span className="mb-1.5 block text-sm font-semibold text-text-primary">
              Mức độ ưu tiên <span className="text-rose-500">*</span>
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPriority('normal')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  priority === 'normal'
                    ? 'border-brand-500 bg-brand-50/70 text-brand-700 shadow-soft-xs'
                    : 'border-slate-200 bg-white text-text-secondary hover:border-slate-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Bình thường</span>
                <span className="font-normal text-text-muted">(Xử lý 24–48h)</span>
              </button>

              <button
                type="button"
                onClick={() => setPriority('urgent')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  priority === 'urgent'
                    ? 'border-amber-500 bg-amber-50 text-amber-800 shadow-soft-xs'
                    : 'border-amber-200 bg-amber-50/40 text-amber-700 hover:bg-amber-50'
                }`}
              >
                <BellRing className="h-4 w-4 shrink-0" />
                <span>Khẩn cấp</span>
                <span className="font-normal opacity-80">(Ngay trong ngày)</span>
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <Input
              id="incident-title-input"
              label="Tiêu đề sự cố *"
              placeholder="VD: Rò rỉ nước từ đường ống xả bồn rửa mặt P.104"
              value={title}
              onChange={(event) => {
                onClearError();
                setTitle(event.target.value);
              }}
              rightElement={<Wrench className="h-4 w-4 text-text-muted" />}
            />
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="incident-description-input"
                className="text-sm font-semibold text-text-primary"
              >
                Mô tả hiện trạng <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs font-medium text-text-muted">
                {description.length}/{MAX_DESCRIPTION_LENGTH} ký tự
              </span>
            </div>
            <textarea
              id="incident-description-input"
              rows={4}
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(event) => {
                onClearError();
                setDescription(event.target.value);
              }}
              placeholder="Mô tả chi tiết vị trí hỏng hóc, mức độ ảnh hưởng và lưu ý khi thợ tiếp cận phòng..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          {/* Evidence upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-text-primary">
                Bằng chứng hiện trường (Hình ảnh / Video)
              </span>
              <span className="text-xs font-medium text-text-muted">
                Đã tải {attachments.length}/{MAX_CREATE_ATTACHMENTS} tệp
              </span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-brand-50/30 px-4 py-6 text-center transition-colors hover:border-brand-400 hover:bg-brand-50/60">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-600 shadow-soft-xs">
                <ImagePlus className="h-5 w-5" />
              </span>
              <span className="mt-2.5 text-sm font-medium text-text-primary">
                Kéo thả ảnh/video vào đây hoặc{' '}
                <span className="font-semibold text-brand-600 underline">bấm để chọn tệp</span>
              </span>
              <span className="mt-1 text-xs text-text-muted">
                Hỗ trợ định dạng JPG, PNG, MP4 (tối đa {MAX_CREATE_ATTACHMENTS} tệp)
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                className="sr-only"
                onChange={(event) => {
                  void handleFileChange(event);
                }}
              />
            </label>

            {attachments.length > 0 && (
              <ul className="mt-3 flex flex-col gap-2">
                {attachments.map((file, idx) => (
                  <li
                    key={`${file.fileName}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={file.kind === 'video' ? '/assets/0ad3e.png' : file.url}
                        alt={file.fileName}
                        className="h-11 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-text-primary">
                            {file.fileName}
                          </span>
                          <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            {file.kind === 'video' ? 'Video sẵn sàng' : 'Sẵn sàng'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted">
                          {file.fileSizeLabel} • Tệp hiện trường đính kèm
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(idx)}
                      aria-label={`Xóa tệp ${file.fileName}`}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-slate-200/70 hover:text-text-primary"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Form Footer */}
        <div className="mt-7 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary">
            <ShieldCheck className="h-4 w-4 text-brand-500" />
            Thông báo tự động điều phối đến thợ trực cơ sở sau khi lập phiếu
          </span>

          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isPending}
              onClick={onCancel}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isPending}
              className="gap-1.5"
            >
              <Wrench className="h-4 w-4" />
              Lập phiếu sự cố
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

import { CheckCircle2, ChevronDown, MapPin, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import { Button, Input } from '@/components/ui';

import { useCreateIncidentReport } from '../hooks/useIncidentReport';
import {
  INCIDENT_REPORT_CATEGORIES,
  INCIDENT_REPORT_DESCRIPTION_MAX,
  INCIDENT_REPORT_PRIORITIES,
  INCIDENT_REPORT_TITLE_MAX,
  INITIAL_INCIDENT_REPORT,
} from '../incidentReportConstants';
import {
  getIncidentReportDescriptionLength,
  getMaxIncidentReportDescriptionInputLength,
  validateIncidentReport,
  validateIncidentReportImages,
} from '../utils/incidentReportValidation';
import { IncidentEvidenceField } from './IncidentEvidenceField';
import type { IncidentReportDraft, IncidentReportErrors, IncidentReportFormProps } from '../types';

const fieldControl = 'w-full min-h-10 rounded-sm border border-brand-200 bg-surface-card px-3 text-sm text-text-primary outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 aria-invalid:border-danger';
const labelStyle = 'text-sm font-semibold text-text-primary';

export const IncidentReportForm = ({ rooms, room, userId, onRoomChange }: IncidentReportFormProps) => {
  const navigate = useNavigate();
  const { mutate, isPending, error, data: report, reset } = useCreateIncidentReport(userId);
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  const [draft, setDraft] = useState(INITIAL_INCIDENT_REPORT);
  const [errors, setErrors] = useState<IncidentReportErrors>({});

  useEffect(() => {
    if (report) confirmationHeading.current?.focus();
  }, [report]);

  function updateField<Key extends keyof IncidentReportDraft>(field: Key, value: IncidentReportDraft[Key]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (error) reset();
  }

  const handleAddImages = (selection: FileList) => {
    const nextFiles = [...draft.attachments, ...Array.from(selection)];
    const fileError = validateIncidentReportImages(nextFiles);
    if (fileError) {
      setErrors((current) => ({ ...current, attachments: fileError }));
      return;
    }
    updateField('attachments', nextFiles);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending || report) return;

    const nextErrors = validateIncidentReport(draft);
    setErrors(nextErrors);
    const [firstInvalid] = Object.keys(nextErrors);
    if (firstInvalid) {
      event.currentTarget.querySelector<HTMLElement>(`#incident-${firstInvalid}`)?.focus();
      return;
    }

    mutate({ ...draft, roomId: room.id });
  };

  if (report) {
    return (
      <section className="flex flex-col items-start gap-4 rounded-lg border border-border-subtle bg-surface-card p-5 sm:p-8">
        <div role="status" className="space-y-2">
          <CheckCircle2 className="size-8 text-secondary-600" aria-hidden="true" />
          <h2 ref={confirmationHeading} tabIndex={-1} className="text-lg font-bold">Đã gửi báo cáo sự cố</h2>
          <p className="text-sm text-text-secondary">
            Báo cáo <strong>{report.title}</strong> đang ở trạng thái Mới và đã được gửi cho chủ trọ.
          </p>
          <p className="text-xs text-text-muted wrap-break-word">Mã phiếu {report.id}</p>
        </div>
        <Link to={ROUTES.INCIDENTS} className="rounded-xs text-sm font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
          Về danh sách sự cố
        </Link>
      </section>
    );
  }

  const submitError = error?.message || 'Không thể gửi báo cáo. Vui lòng thử lại.';
  const maxDescriptionInputLength = getMaxIncidentReportDescriptionInputLength(
    draft.category || INCIDENT_REPORT_CATEGORIES[0].value
  );
  const formattedDescriptionLength = getIncidentReportDescriptionLength(
    draft.category || INCIDENT_REPORT_CATEGORIES[0].value,
    draft.description
  );

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Biểu mẫu báo sự cố" className="min-w-0 rounded-lg border border-border-subtle bg-surface-card p-5 sm:p-7 lg:p-8">
      <fieldset disabled={isPending} className="flex min-w-0 flex-col gap-5 sm:gap-6 disabled:opacity-75">
        <legend className="sr-only">Thông tin sự cố</legend>

        <div className="space-y-1.5">
          <label htmlFor="incident-room" className={labelStyle}>
            Phòng gặp sự cố <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <div className="relative">
            <select
              id="incident-room"
              value={room.id}
              required
              onChange={(event) => {
                if (error) reset();
                onRoomChange(event.target.value);
              }}
              aria-describedby="incident-room-location"
              className={`${fieldControl} appearance-none pr-9`}
            >
              {rooms.map((option) => (
                <option key={option.id} value={option.id}>{option.roomCode} (Đang thuê)</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-brand-600" aria-hidden="true" />
          </div>
          <p id="incident-room-location" className="flex items-start gap-1.5 text-xs text-text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" /> {room.address || room.propertyName}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <label htmlFor="incident-category" className={labelStyle}>
              Hạng mục / Vị trí sự cố <span className="text-danger" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <select
                id="incident-category"
                value={draft.category}
                required
                onChange={(event) => updateField('category', event.target.value)}
                aria-invalid={errors.category ? true : undefined}
                aria-describedby={errors.category ? 'incident-category-error' : undefined}
                className={`${fieldControl} appearance-none pr-9`}
              >
                <option value="" disabled>Chọn hạng mục</option>
                {INCIDENT_REPORT_CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-brand-600" aria-hidden="true" />
            </div>
            {errors.category && <p id="incident-category-error" className="text-xs font-medium text-danger">{errors.category}</p>}
          </div>

          <fieldset className="min-w-0">
            <legend className={`mb-1.5 ${labelStyle}`}>
              Mức độ khẩn cấp <span className="text-danger" aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-3 gap-1.5">
              {INCIDENT_REPORT_PRIORITIES.map(({ value, label, dotClassName }) => (
                <label key={value} className="relative min-w-0">
                  <input
                    type="radio"
                    name="incident-priority"
                    value={value}
                    checked={draft.priority === value}
                    onChange={() => updateField('priority', value)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-10 items-center justify-center gap-1.5 rounded-sm border border-brand-200 px-1 text-center text-xs font-semibold transition-colors hover:bg-brand-50 peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2">
                    <span className={`size-2 shrink-0 rounded-pill ${dotClassName}`} aria-hidden="true" />
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="incident-title" className={labelStyle}>
            Tiêu đề sự cố <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <Input
            id="incident-title"
            required
            value={draft.title}
            maxLength={INCIDENT_REPORT_TITLE_MAX}
            error={errors.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="Ví dụ: Vòi nước bị rò rỉ liên tục tại bồn rửa"
            className="min-h-10"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="incident-description" className={labelStyle}>
              Mô tả chi tiết <span className="text-danger" aria-hidden="true">*</span>
            </label>
            <span id="incident-description-counter" className="text-xs text-text-muted">
              {formattedDescriptionLength}/{INCIDENT_REPORT_DESCRIPTION_MAX} ký tự
            </span>
          </div>
          <textarea
            id="incident-description"
            required
            rows={4}
            value={draft.description}
            maxLength={maxDescriptionInputLength}
            onChange={(event) => updateField('description', event.target.value)}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={`incident-description-counter${errors.description ? ' incident-description-error' : ''}`}
            placeholder="Mô tả vị trí, thời điểm phát hiện và ảnh hưởng của sự cố."
            className={`${fieldControl} block resize-y py-2.5 placeholder:text-text-muted`}
          />
          {errors.description && <p id="incident-description-error" className="text-xs font-medium text-danger">{errors.description}</p>}
        </div>

        <IncidentEvidenceField
          files={draft.attachments}
          error={errors.attachments}
          disabled={isPending}
          onAdd={handleAddImages}
          onRemove={(index) => updateField('attachments', draft.attachments.filter((_, itemIndex) => itemIndex !== index))}
        />

        {error && (
          <p role="alert" className="rounded-sm border border-danger-border bg-danger-soft p-3 text-sm text-text-primary">
            {submitError}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-brand-100 pt-4">
          <Button type="button" variant="outline" onClick={() => navigate(ROUTES.INCIDENTS)} className="min-h-10 min-w-20 cursor-pointer">
            Hủy
          </Button>
          <Button type="submit" isLoading={isPending} className="min-h-10 gap-2 px-5 cursor-pointer">
            {!isPending && <Send className="size-4" aria-hidden="true" />}
            {isPending ? 'Đang gửi…' : 'Gửi báo sự cố'}
          </Button>
        </div>
      </fieldset>
    </form>
  );
};

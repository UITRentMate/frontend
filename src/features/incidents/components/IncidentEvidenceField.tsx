import { CloudUpload, Image as ImageIcon, X } from 'lucide-react';
import { useState } from 'react';

import { INCIDENT_REPORT_IMAGE_TYPES } from '../incidentReportConstants';
import type { IncidentEvidenceFieldProps } from '../types';

function formatImageSize(bytes: number) {
  const formatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
  return bytes >= 1024 * 1024
    ? `${formatter.format(bytes / (1024 * 1024))} MB`
    : `${formatter.format(bytes / 1024)} KB`;
}

export const IncidentEvidenceField = ({
  files, error, disabled, onAdd, onRemove,
}: IncidentEvidenceFieldProps) => {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label id="incident-attachments-label" htmlFor="incident-attachments" className="text-sm font-semibold">
          Ảnh minh chứng <span className="text-danger" aria-hidden="true">*</span>
        </label>
        <span id="incident-attachments-limit" className="text-xs text-text-muted">
          1–5 ảnh, tối đa 5 MB/ảnh
        </span>
      </div>

      <div
        className="relative"
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!disabled && event.dataTransfer.files.length) onAdd(event.dataTransfer.files);
        }}
      >
        <input
          id="incident-attachments"
          type="file"
          accept={INCIDENT_REPORT_IMAGE_TYPES.join(',')}
          multiple
          disabled={disabled}
          aria-labelledby="incident-attachments-label"
          aria-required="true"
          aria-invalid={Boolean(error)}
          aria-describedby={`incident-attachments-limit incident-attachments-hint${error ? ' incident-attachments-error' : ''}`}
          onChange={(event) => {
            if (event.currentTarget.files?.length) onAdd(event.currentTarget.files);
            event.currentTarget.value = '';
          }}
          className="peer sr-only"
        />
        <label
          htmlFor="incident-attachments"
          className={`flex min-h-32 flex-col items-center justify-center gap-1 px-4 py-4 text-center rounded-sm border border-dashed transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed ${
            error ? 'border-danger' : 'border-brand-200'
          } ${isDragging ? 'bg-brand-50' : 'bg-canvas'} ${disabled ? '' : 'cursor-pointer hover:bg-brand-50'}`}
        >
          <span className="mb-1 grid size-9 place-items-center rounded-pill bg-surface-card text-brand-500">
            <CloudUpload className="size-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">
            <span className="text-brand-500 underline underline-offset-2">Tải ảnh lên</span>
            {' hoặc kéo và thả vào đây'}
          </span>
          <span id="incident-attachments-hint" className="text-xs text-text-muted">
            Hỗ trợ ảnh JPG, PNG và WebP
          </span>
        </label>
      </div>

      {error && <p id="incident-attachments-error" role="alert" className="text-xs font-medium text-danger">{error}</p>}

      {files.length > 0 && (
        <ul className="space-y-1.5" aria-label="Ảnh đã đính kèm">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}-${index}`} className="flex items-center gap-3 px-3 py-1.5 rounded-sm border border-brand-100 bg-canvas">
              <ImageIcon className="size-4 shrink-0 text-brand-500" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold" title={file.name}>{file.name}</p>
                <p className="text-xs text-text-muted">{formatImageSize(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(index)}
                disabled={disabled}
                aria-label={`Xóa ảnh ${file.name}`}
                className="grid size-8 shrink-0 place-items-center rounded-sm text-brand-500 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

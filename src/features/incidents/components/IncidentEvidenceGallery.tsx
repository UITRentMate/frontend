import { ImageOff } from 'lucide-react';
import { useState } from 'react';

import { Modal } from '@/components/ui';

import { getRepairFilename, getRepairImageUrl } from '../utils/incidentDetail';
import type { IncidentEvidenceProps } from '../types';

const evidenceLabels = {
  INITIAL: 'Minh chứng đính kèm',
  COMPLETION: 'Ảnh kết quả sửa chữa',
  REOPEN_EVIDENCE: 'Ảnh đối chứng',
} as const;

export const IncidentEvidenceGallery = ({ files, stage }: IncidentEvidenceProps) => {
  const [selectedId, setSelectedId] = useState<string>();
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const attachments = files.filter((file) => file.stage === stage);
  const selectedIndex = attachments.findIndex((file) => file.id === selectedId);
  const selected = attachments[selectedIndex];
  const previewUrl = selected ? getRepairImageUrl(selected.fileUrl) : undefined;

  if (!attachments.length) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-text-secondary">{evidenceLabels[stage]} ({attachments.length} ảnh)</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {attachments.map((file, index) => {
          const url = getRepairImageUrl(file.fileUrl);
          const name = getRepairFilename(file, index);
          const canPreview = Boolean(url && !failedImages.includes(file.id));
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => setSelectedId(file.id)}
              disabled={!canPreview}
              aria-label={canPreview ? `Xem ảnh ${name}` : `Không tải được ảnh ${name}`}
              className="min-w-0 overflow-hidden rounded-sm border border-brand-100 text-left transition-colors enabled:cursor-pointer enabled:hover:border-brand-400 focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              {canPreview ? (
                <img
                  src={url}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="aspect-[2/1] w-full object-cover"
                  onError={() => setFailedImages((current) => [...current, file.id])}
                />
              ) : (
                <span className="grid aspect-[2/1] w-full place-items-center bg-canvas text-text-muted">
                  <ImageOff className="size-6" aria-hidden="true" />
                </span>
              )}
              <span className="flex items-center justify-between gap-2 p-2.5 text-xs">
                <span className="truncate font-medium">{name}</span>
                {file.fileSizeLabel && <span className="shrink-0 text-text-muted">{file.fileSizeLabel}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <Modal isOpen={Boolean(selected)} onClose={() => setSelectedId(undefined)} title={selected && getRepairFilename(selected, selectedIndex)} size="xl">
        {previewUrl && !failedImages.includes(selected?.id ?? '') ? (
          <img
            src={previewUrl}
            alt={selected && getRepairFilename(selected, selectedIndex)}
            referrerPolicy="no-referrer"
            className="max-h-[60vh] w-full rounded-sm object-contain"
            onError={() => { if (selected) setFailedImages((current) => [...current, selected.id]); }}
          />
        ) : <p>Không thể hiển thị ảnh minh chứng.</p>}
      </Modal>
    </div>
  );
};

import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

import { isSafeComplaintAttachmentUrl } from '../utils/validation';
import type { ComplaintEvidencePreviewModalProps } from '../types';

/**
 * Accessible lightbox modal for previewing complaint evidence images with broken-image fallback.
 */
export const ComplaintEvidencePreviewModal: React.FC<
  ComplaintEvidencePreviewModalProps
> = ({ attachment, onClose }) => {
  const [failedPreviewKey, setFailedPreviewKey] = useState<string | null>(null);

  const safeUrl =
    attachment && isSafeComplaintAttachmentUrl(attachment.fileUrl)
      ? attachment.fileUrl.trim()
      : null;
  const isImageMime =
    !attachment?.mimeType || attachment.mimeType.toLowerCase().startsWith('image/');
  const currentKey = attachment ? `${attachment.id}:${safeUrl ?? ''}` : '';
  const canRenderImage = Boolean(safeUrl && isImageMime && failedPreviewKey !== currentKey);

  return (
    <Modal
      isOpen={Boolean(attachment)}
      onClose={onClose}
      title={attachment?.fileName}
      description={attachment?.fileSizeLabel}
      size="xl"
      bodyClassName="p-5 bg-canvas/50"
      footer={
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      {attachment && canRenderImage && safeUrl ? (
        <img
          src={safeUrl}
          alt={attachment.previewAlt || attachment.fileName}
          referrerPolicy="no-referrer"
          onError={() => setFailedPreviewKey(currentKey)}
          className="max-h-[60vh] w-full object-contain rounded-sm border border-border-subtle bg-surface-card"
        />
      ) : (
        <div className="w-full py-10 px-6 rounded-md border border-dashed border-border-subtle bg-surface-card text-center flex flex-col items-center gap-3">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-pill bg-brand-50 border border-brand-100 text-brand-500 flex items-center justify-center"
          >
            <ImageIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-semibold text-text-primary break-words">
              {attachment?.previewAlt || attachment?.fileName}
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              {safeUrl
                ? 'Không thể tải bản xem trước hình ảnh trực tiếp cho tệp đính kèm này.'
                : 'Tệp đính kèm hiện chưa có URL ảnh trực tiếp từ máy chủ. Khi đồng bộ tệp minh chứng từ API, hình ảnh sẽ hiển thị ngay tại đây.'}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ComplaintEvidencePreviewModal;

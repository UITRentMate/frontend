import React from 'react';
import { ArrowLeft, Eye, Image as ImageIcon, Info } from 'lucide-react';

import Button from '@/components/ui/Button';

import {
  COMPLAINT_DETAIL_STATUS_META,
  resolveComplaintStatusNote,
} from '../constants';
import type {
  ComplaintAttachmentsGridProps,
  ComplaintInfoMainCardProps,
  ComplaintMetadataGridProps,
} from '../types';

const ComplaintMetadataGrid: React.FC<ComplaintMetadataGridProps> = ({ complaint }) => {
  const statusMeta = Object.hasOwn(COMPLAINT_DETAIL_STATUS_META, complaint.status)
    ? COMPLAINT_DETAIL_STATUS_META[complaint.status]
    : COMPLAINT_DETAIL_STATUS_META.PENDING_RECEPTION;

  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-medium text-text-muted">Mã khiếu nại</dt>
        <dd className="text-sm font-bold text-text-primary">{complaint.complaintCode}</dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-medium text-text-muted">Tiêu đề / Nội dung</dt>
        <dd className="text-sm font-bold text-text-primary break-words">{complaint.title}</dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-medium text-text-muted">Ngày gửi khiếu nại</dt>
        <dd className="text-sm font-semibold text-text-primary">{complaint.submittedAt}</dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-medium text-text-muted">
          Thời gian từ lúc phát sinh sự cố đến lúc gửi
        </dt>
        <dd className="text-sm font-bold text-warning-text">
          {complaint.elapsedSinceIncidentLabel}
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="text-xs font-medium text-text-muted">Đơn vị tiếp nhận</dt>
        <dd className="text-sm font-medium text-text-primary break-words">
          {complaint.receiverLabel}
        </dd>
      </div>
      <div className="flex flex-col gap-1.5">
        <dt className="text-xs font-medium text-text-muted">Trạng thái hiện tại</dt>
        <dd>
          <span
            className={`inline-flex items-center px-3 py-0.5 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
          >
            {statusMeta.label}
          </span>
        </dd>
      </div>
    </dl>
  );
};

const ComplaintAttachmentsGrid: React.FC<ComplaintAttachmentsGridProps> = ({
  attachments,
  onPreviewAttachment,
}) => {
  if (attachments.length === 0) {
    return (
      <div className="bg-canvas/50 border border-border-subtle rounded-md px-4 py-3 text-xs sm:text-sm text-text-muted">
        Không có tệp đính kèm minh chứng cho khiếu nại này.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="border border-border-subtle rounded-md px-3.5 py-3 bg-surface-card flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-sm bg-brand-50 border border-brand-100 text-brand-500 flex items-center justify-center shrink-0"
            >
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-text-primary truncate">
                {attachment.fileName}
              </p>
              <p className="text-xs text-text-muted">{attachment.fileSizeLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onPreviewAttachment(attachment)}
            aria-label={`Xem minh chứng ${attachment.fileName}`}
            title={`Xem ${attachment.fileName}`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-brand-500 hover:bg-brand-50 hover:text-brand-600 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
};

/**
 * Primary complaint card displaying metadata fields, tenant narrative, evidence list, and status note.
 */
export const ComplaintInfoMainCard: React.FC<ComplaintInfoMainCardProps> = ({
  complaint,
  onPreviewAttachment,
  onBackToList,
}) => {
  const resolvedNote = resolveComplaintStatusNote(
    complaint.status,
    complaint.statusNote,
    complaint.receiverLabel
  );

  return (
    <section
      aria-labelledby="complaint-info-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-6"
    >
      <h2
        id="complaint-info-heading"
        className="font-heading text-base sm:text-lg font-bold text-text-primary"
      >
        Thông tin khiếu nại
      </h2>

      <ComplaintMetadataGrid complaint={complaint} />

      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold tracking-wider uppercase text-text-muted">
          Mô tả chi tiết từ người thuê
        </h3>
        <div className="bg-canvas/70 border border-border-subtle rounded-md p-4 text-xs sm:text-sm text-text-primary leading-relaxed break-words">
          {complaint.detailedDescription}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <h3 className="text-xs font-bold tracking-wider uppercase text-text-muted">
          Tệp đính kèm minh chứng
        </h3>
        <ComplaintAttachmentsGrid
          attachments={complaint.attachments}
          onPreviewAttachment={onPreviewAttachment}
        />
      </div>

      <div className="bg-canvas border border-border-subtle rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 min-w-0">
          <Info className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-0.5 min-w-0">
            <h3 className="text-xs sm:text-sm font-semibold text-text-primary">
              Ghi chú trạng thái
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed break-words">
              {resolvedNote}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBackToList}
          className="shrink-0 whitespace-nowrap bg-surface-card inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Quay lại danh sách khiếu nại</span>
        </Button>
      </div>
    </section>
  );
};

export default ComplaintInfoMainCard;

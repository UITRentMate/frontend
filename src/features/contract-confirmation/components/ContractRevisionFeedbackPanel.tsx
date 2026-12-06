import React from 'react';

import Button from '@/components/ui/Button';

import { REVISION_NOTE_MAX_LENGTH } from '../constants';
import type { ContractRevisionFeedbackPanelProps } from '../types';

export const ContractRevisionFeedbackPanel: React.FC<ContractRevisionFeedbackPanelProps> = ({
  revisionNote,
  revisionNoteError,
  isBusy,
  isRequestingRevision,
  onRevisionNoteChange,
  onRevisionNoteBlur,
  onSubmitRevision,
  onCancel,
}) => {
  return (
    <div
      id="contract-revision-feedback-panel"
      className="bg-canvas/80 border border-border-subtle rounded-md p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="contract-revision-note"
          className="text-xs sm:text-sm font-semibold text-text-primary"
        >
          Nội dung cần chủ trọ kiểm tra và chỉnh sửa
        </label>
        <span className="text-xs text-text-muted">
          {revisionNote.trim().length}/{REVISION_NOTE_MAX_LENGTH} ký tự
        </span>
      </div>

      <textarea
        id="contract-revision-note"
        rows={3}
        maxLength={REVISION_NOTE_MAX_LENGTH}
        value={revisionNote}
        disabled={isBusy}
        onChange={(e) => onRevisionNoteChange(e.target.value)}
        onBlur={onRevisionNoteBlur}
        placeholder="Ví dụ: Chỉ số điện đầu kỳ thực tế trên công tơ là 1.415 kWh hoặc cần bổ sung thông tin người ở cùng..."
        aria-invalid={Boolean(revisionNoteError)}
        aria-describedby={revisionNoteError ? 'contract-revision-note-error' : undefined}
        className={`w-full rounded-sm border bg-surface-card focus:bg-surface-card px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 ${
          revisionNoteError
            ? 'border-danger focus:border-danger focus:ring-danger/20'
            : 'border-border-subtle focus:border-brand-500 focus:ring-brand-500/20'
        }`}
      />

      {revisionNoteError && (
        <p id="contract-revision-note-error" role="alert" className="text-xs font-medium text-danger">
          {revisionNoteError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={isRequestingRevision}
          disabled={isBusy}
          onClick={onSubmitRevision}
        >
          Gửi phản hồi chỉnh sửa
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={isBusy} onClick={onCancel}>
          Hủy bỏ
        </Button>
      </div>
    </div>
  );
};

export default ContractRevisionFeedbackPanel;

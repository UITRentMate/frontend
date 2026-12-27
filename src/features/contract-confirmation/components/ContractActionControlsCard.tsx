import React from 'react';

import actionConfirmSvg from '@/assets/contract-confirmation/action-confirm.svg';
import actionReportIssueSvg from '@/assets/contract-confirmation/action-report-issue.svg';

import { CONTRACT_CONFIRMATION_STATUS_MAP } from '../constants';
import { ContractRevisionFeedbackPanel } from './ContractRevisionFeedbackPanel';
import type { ContractActionControlsCardProps } from '../types';

export const ContractActionControlsCard: React.FC<ContractActionControlsCardProps> = ({
  canAct,
  viewerRole,
  status,
  isConfirmed,
  isAccepting,
  isReportingIssue,
  revisionNote,
  revisionNoteError,
  isRequestingRevision,
  onConfirmChange,
  onSubmitAccept,
  onToggleReportIssue,
  onRevisionNoteChange,
  onRevisionNoteBlur,
  onSubmitRevision,
}) => {
  const isBusy = isAccepting || isRequestingRevision;
  const isSubmitEnabled = canAct && isConfirmed && !isBusy;

  return (
    <section
      aria-label="Xác nhận thông tin hợp đồng"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-5"
    >
      {!canAct && (
        <div
          role="status"
          className="bg-surface-muted/60 border border-border-subtle rounded-sm p-3.5 text-xs sm:text-sm text-text-secondary leading-relaxed"
        >
          {viewerRole === 'CO_RESIDENT'
            ? 'Bạn đang xem hợp đồng với vai trò Người ở cùng (Chỉ xem). Chỉ chủ hợp đồng chính mới có quyền xác nhận hoặc gửi yêu cầu chỉnh sửa.'
            : viewerRole === 'LANDLORD'
              ? 'Bạn đang xem hợp đồng với vai trò Chủ trọ (Chỉ xem). Thao tác xác nhận hoặc gửi yêu cầu chỉnh sửa bản nháp dành cho chủ hợp đồng chính.'
              : `${CONTRACT_CONFIRMATION_STATUS_MAP[status].label}. Hợp đồng không yêu cầu xác nhận bản nháp mới.`}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitAccept();
        }}
        className="flex flex-col gap-5"
      >
        <div className="flex items-start gap-3">
          <input
            id="confirm-contract-info"
            type="checkbox"
            checked={isConfirmed}
            disabled={!canAct || isBusy}
            onChange={(e) => onConfirmChange(e.target.checked)}
            className="mt-0.5 w-5 h-5 rounded-xs border-border-subtle text-brand-500 accent-brand-500 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 shrink-0"
          />
          <label
            htmlFor="confirm-contract-info"
            className="text-sm font-medium text-text-primary leading-relaxed cursor-pointer select-none"
          >
            Tôi đã kiểm tra các thông tin hợp đồng và chỉ số ban đầu được hiển thị.
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={!isSubmitEnabled}
            className={`h-11 px-6 rounded-sm text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
              isSubmitEnabled
                ? 'bg-brand-500 hover:bg-brand-600 text-white cursor-pointer shadow-soft-xs'
                : 'bg-surface-muted/80 text-text-disabled cursor-not-allowed'
            }`}
          >
            <img
              src={actionConfirmSvg}
              alt=""
              aria-hidden="true"
              className={`shrink-0 ${isSubmitEnabled ? 'brightness-0 invert' : ''}`}
            />
            <span>
              {isAccepting ? 'Đang xác nhận thông tin...' : 'Xác nhận đã kiểm tra thông tin'}
            </span>
          </button>

          <button
            type="button"
            disabled={!canAct || isBusy}
            onClick={onToggleReportIssue}
            aria-expanded={isReportingIssue}
            aria-controls="contract-revision-feedback-panel"
            className="h-11 px-5 rounded-sm bg-surface-card hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed border border-border-subtle text-sm font-semibold text-text-secondary inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img src={actionReportIssueSvg} alt="" aria-hidden="true" className="shrink-0" />
            <span>Báo thông tin chưa chính xác</span>
          </button>
        </div>
      </form>

      {isReportingIssue && canAct && (
        <ContractRevisionFeedbackPanel
          revisionNote={revisionNote}
          revisionNoteError={revisionNoteError}
          isBusy={isBusy}
          isRequestingRevision={isRequestingRevision}
          onRevisionNoteChange={onRevisionNoteChange}
          onRevisionNoteBlur={onRevisionNoteBlur}
          onSubmitRevision={onSubmitRevision}
          onCancel={onToggleReportIssue}
        />
      )}
    </section>
  );
};

export default ContractActionControlsCard;

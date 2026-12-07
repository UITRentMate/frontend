import React from 'react';

import cancelXBtnSvg from '@/assets/contract-termination/cancel-x-btn.svg';
import noticeRuleInfoSvg from '@/assets/contract-termination/notice-rule-info.svg';
import sendPaperPlaneSvg from '@/assets/contract-termination/send-paper-plane.svg';
import warningAmberSvg from '@/assets/contract-termination/warning-amber.svg';

import Button from '@/components/ui/Button';

import { TERMINATION_NOTE_MAX_LENGTH } from '../utils/validation';
import { LiquidationProgressTracker } from './LiquidationProgressTracker';
import { TerminationDateField } from './TerminationDateField';
import { TerminationReasonSelect } from './TerminationReasonSelect';
import type { TerminationRequestFormCardProps } from '../types';

export const TerminationRequestFormCard: React.FC<TerminationRequestFormCardProps> = (props) => {
  const {
    contract, todayFormatted, earliestStandardDate, plannedMoveout, dateError,
    isShortNoticeWarning, reasonOptions, selectedReason, note, noteError,
    ineligibleReason, canSubmit, isSubmitting, onPlannedMoveoutChange,
    onPlannedMoveoutBlur, onReasonChange, onNoteChange, onNoteBlur,
    onViewLiquidation, onSubmit, onBack,
  } = props;
  const isDisabled = Boolean(ineligibleReason) || isSubmitting;

  return (
    <section
      aria-labelledby="termination-form-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-5"
    >
      <h2 id="termination-form-heading" className="sr-only">
        Biểu mẫu gửi yêu cầu trả phòng
      </h2>
      <div className="bg-info-soft border border-info-border rounded-sm p-3.5 flex items-start gap-2.5">
        <img src={noticeRuleInfoSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <strong className="text-xs font-semibold text-text-primary">Quy định thông báo trước</strong>
          <p className="text-xs text-text-secondary leading-relaxed">
            Cần gửi yêu cầu trước ngày trả phòng ít nhất {contract.minimumNoticeDays} ngày theo thỏa
            thuận hợp đồng đã ký giữa hai bên.
          </p>
        </div>
      </div>

      {ineligibleReason && (
        <div role="alert" className="bg-warning-soft border border-warning-border rounded-sm p-3.5 text-xs sm:text-sm font-medium text-warning-text leading-relaxed">
          {ineligibleReason}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="flex flex-col gap-5">
        <TerminationDateField
          minimumNoticeDays={contract.minimumNoticeDays}
          todayFormatted={todayFormatted}
          earliestStandardDate={earliestStandardDate}
          plannedMoveout={plannedMoveout}
          dateError={dateError}
          isShortNoticeWarning={isShortNoticeWarning}
          disabled={isDisabled}
          onChange={onPlannedMoveoutChange}
          onBlur={onPlannedMoveoutBlur}
        />

        <TerminationReasonSelect
          options={reasonOptions}
          selectedValue={selectedReason}
          disabled={isDisabled}
          onSelect={onReasonChange}
        />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="termination-note" className="text-sm font-semibold text-text-primary">
              <span>Lời nhắn cho chủ trọ </span>
              <span className="text-xs font-normal text-text-secondary">(Không bắt buộc)</span>
            </label>
            <span className="text-xs text-text-secondary">{note.length}/{TERMINATION_NOTE_MAX_LENGTH}</span>
          </div>

          <textarea
            id="termination-note"
            rows={3}
            maxLength={TERMINATION_NOTE_MAX_LENGTH}
            value={note}
            disabled={isDisabled}
            onChange={(e) => onNoteChange(e.target.value)}
            onBlur={onNoteBlur}
            placeholder="Nhập nội dung trao đổi thêm về lịch hẹn kiểm tra phòng hoặc bàn giao chìa khóa..."
            aria-invalid={Boolean(noteError)}
            aria-describedby={noteError ? 'termination-note-error' : undefined}
            className={`w-full rounded-sm border bg-brand-50/70 focus:bg-surface-card p-3 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
              noteError
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border-subtle focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />

          {noteError && (
            <p id="termination-note-error" role="alert" className="text-xs font-medium text-danger">{noteError}</p>
          )}
        </div>

        <div className="bg-warning-soft border border-warning-border rounded-sm p-3.5 flex items-start gap-2.5">
          <img src={warningAmberSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
          <p className="text-xs text-text-primary leading-relaxed">
            <strong className="font-bold">Lưu ý: </strong>
            <span>
              Gửi yêu cầu không đồng nghĩa với việc hợp đồng đã được thanh lý hoặc tiền cọc đã được
              hoàn trả. Hai bên sẽ tiến hành kiểm tra tài sản, chốt chỉ số điện nước cuối kỳ và ký
              biên bản thanh lý trực tiếp.
            </span>
          </p>
        </div>

        <LiquidationProgressTracker
          depositAmount={contract.depositAmount}
          settlementStatusNote={contract.settlementStatusNote}
          hasLiquidationStatement={contract.hasLiquidationStatement}
          hasSubmittedNotice={Boolean(contract.activeNotice)}
          onViewLiquidation={onViewLiquidation}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            className="h-11 px-6 rounded-sm bg-brand-50/80 hover:bg-brand-100 text-sm font-semibold text-text-primary inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img src={cancelXBtnSvg} alt="" aria-hidden="true" className="shrink-0" />
            <span>Quay lại</span>
          </button>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            disabled={!canSubmit || isSubmitting}
            className="h-11 px-8 gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            {!isSubmitting && (
              <img src={sendPaperPlaneSvg} alt="" aria-hidden="true" className="shrink-0" />
            )}
            <span>{isSubmitting ? 'Đang gửi thông báo...' : 'Gửi yêu cầu trả phòng'}</span>
          </Button>
        </div>
      </form>
    </section>
  );
};

export default TerminationRequestFormCard;

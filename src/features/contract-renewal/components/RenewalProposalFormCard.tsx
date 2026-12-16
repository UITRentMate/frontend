import React from 'react';

import chevronBackBtnSvg from '@/assets/contract-renewal/chevron-back-btn.svg';
import conditionInfoSvg from '@/assets/contract-renewal/condition-info.svg';
import noticeLockSvg from '@/assets/contract-renewal/notice-lock.svg';
import sendPaperPlaneSvg from '@/assets/contract-renewal/send-paper-plane.svg';

import { RENEWAL_NOTE_MAX_LENGTH } from '../utils/validation';
import { RenewalDurationFieldGroup } from './RenewalDurationFieldGroup';
import type { RenewalProposalFormCardProps } from '../types';

export const RenewalProposalFormCard: React.FC<RenewalProposalFormCardProps> = ({
  contract,
  presetOptions,
  selectedPresetMonths,
  proposedEndDate,
  dateError,
  estimatedDurationText,
  note,
  noteError,
  canSubmit,
  ineligibleReason,
  isSubmitting,
  onSelectPreset,
  onProposedEndDateChange,
  onProposedEndDateBlur,
  onNoteChange,
  onNoteBlur,
  onSubmit,
  onBack,
}) => {
  const isFormDisabled = Boolean(ineligibleReason) || isSubmitting;

  return (
    <section
      aria-label="Biểu mẫu gửi đề nghị gia hạn"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-5"
    >
      <div className="bg-info-soft border border-info-border rounded-sm p-3.5 flex items-start gap-2.5">
        <img src={conditionInfoSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
        <div className="flex flex-col gap-0.5">
          <strong className="text-xs font-semibold text-text-primary">Điều kiện gửi đề nghị</strong>
          <p className="text-xs text-text-secondary leading-relaxed">
            Có thể gửi yêu cầu khi hợp đồng còn {contract.renewalWindowDays} ngày. Tính năng tự
            động mở để người thuê chủ động sắp xếp kế hoạch sinh hoạt cùng chủ trọ.
          </p>
        </div>
      </div>

      {ineligibleReason && (
        <div role="alert" className="bg-warning-soft border border-warning-border rounded-sm p-3.5 text-xs sm:text-sm font-medium text-warning-text leading-relaxed">
          {ineligibleReason}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="flex flex-col gap-4">
        <RenewalDurationFieldGroup
          currentEndDate={contract.endDate}
          presetOptions={presetOptions}
          selectedPresetMonths={selectedPresetMonths}
          proposedEndDate={proposedEndDate}
          dateError={dateError}
          estimatedDurationText={estimatedDurationText}
          disabled={isFormDisabled}
          onSelectPreset={onSelectPreset}
          onProposedEndDateChange={onProposedEndDateChange}
          onProposedEndDateBlur={onProposedEndDateBlur}
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="renewal-note" className="text-xs font-semibold text-text-primary">
              <span>Lời nhắn cho chủ trọ </span>
              <span className="font-normal text-text-muted">(Không bắt buộc)</span>
            </label>
            <span className="text-xs text-text-muted">
              {note.length} / {RENEWAL_NOTE_MAX_LENGTH}
            </span>
          </div>

          <textarea
            id="renewal-note"
            rows={4}
            maxLength={RENEWAL_NOTE_MAX_LENGTH}
            value={note}
            disabled={isFormDisabled}
            onChange={(e) => onNoteChange(e.target.value)}
            onBlur={onNoteBlur}
            placeholder="Nhập nội dung trao đổi thêm nếu cần (ví dụ: mong muốn giữ nguyên các điều khoản hiện tại, lịch sinh hoạt cá nhân...)..."
            aria-invalid={Boolean(noteError)}
            aria-describedby={noteError ? 'renewal-note-error' : undefined}
            className={`w-full rounded-sm border bg-brand-50/70 focus:bg-surface-card p-3 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
              noteError
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border-subtle focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />

          {noteError && (
            <p id="renewal-note-error" role="alert" className="text-xs font-medium text-danger">
              {noteError}
            </p>
          )}
        </div>

        <div className="flex items-start gap-2 py-1">
          <img src={noticeLockSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
          <p className="text-xs text-text-secondary leading-relaxed">
            <span>Yêu cầu gia hạn sẽ được gửi đến chủ trọ </span>
            <strong className="font-semibold text-text-primary">{contract.landlord.name}</strong>
            <span>
              {' '}
              để xem xét và phản hồi. Thời hạn hợp đồng chỉ chính thức cập nhật sau khi hai bên
              thống nhất.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            className="h-11 px-6 rounded-sm bg-surface-card hover:bg-canvas border border-border-subtle text-sm font-semibold text-text-primary inline-flex items-center justify-center gap-2 shadow-soft-xs transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img src={chevronBackBtnSvg} alt="" aria-hidden="true" className="shrink-0" />
            <span>Quay lại</span>
          </button>

          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="h-11 px-8 rounded-sm bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold text-white inline-flex items-center justify-center gap-2 shadow-soft-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <span>{isSubmitting ? 'Đang gửi đề nghị...' : 'Gửi yêu cầu gia hạn'}</span>
            <img src={sendPaperPlaneSvg} alt="" aria-hidden="true" className="shrink-0" />
          </button>
        </div>
      </form>
    </section>
  );
};

export default RenewalProposalFormCard;

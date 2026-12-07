import React from 'react';

import earliestDateClockSvg from '@/assets/contract-termination/earliest-date-clock.svg';
import inputCalendarSvg from '@/assets/contract-termination/input-calendar.svg';
import ruleCheckCircleSvg from '@/assets/contract-termination/rule-check-circle.svg';

import type { TerminationDateFieldProps } from '../types';

export const TerminationDateField: React.FC<TerminationDateFieldProps> = ({
  minimumNoticeDays,
  todayFormatted,
  earliestStandardDate,
  plannedMoveout,
  dateError,
  isShortNoticeWarning,
  disabled,
  onChange,
  onBlur,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="planned-moveout-date" className="text-sm font-semibold text-text-primary">
        <span>Ngày dự kiến trả phòng </span>
        <span className="text-danger">*</span>
      </label>

      <div className="relative flex items-center w-full">
        <img
          src={inputCalendarSvg}
          alt=""
          aria-hidden="true"
          className="absolute left-3.5 pointer-events-none shrink-0"
        />
        <input
          id="planned-moveout-date"
          type="text"
          inputMode="numeric"
          value={plannedMoveout}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={`Ví dụ: ${earliestStandardDate}`}
          aria-invalid={Boolean(dateError)}
          aria-describedby={dateError ? 'planned-moveout-error' : 'planned-moveout-hint'}
          className={`w-full h-11 pl-11 pr-4 rounded-sm border bg-brand-50/70 focus:bg-surface-card text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
            dateError
              ? 'border-danger focus:border-danger focus:ring-danger/20'
              : 'border-border-subtle focus:border-brand-500 focus:ring-brand-500/20'
          }`}
        />
      </div>

      {dateError ? (
        <p id="planned-moveout-error" role="alert" className="text-xs font-medium text-danger">
          {dateError}
        </p>
      ) : isShortNoticeWarning ? (
        <div
          id="planned-moveout-hint"
          role="status"
          aria-live="polite"
          className="bg-warning-soft border border-warning-border rounded-xs p-2.5 text-xs font-medium text-warning-text leading-relaxed"
        >
          Ngày dự kiến trả phòng cách thời điểm gửi dưới {minimumNoticeDays} ngày (báo trước ngắn
          hạn). Hệ thống vẫn cho phép gửi thông báo kèm ghi nhận báo gấp để hai bên đối soát khi
          bàn giao.
        </div>
      ) : (
        <div id="planned-moveout-hint" className="flex items-start gap-1.5 pt-0.5">
          <img src={ruleCheckCircleSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
          <p className="text-xs text-text-secondary leading-relaxed">
            Ngày trả phòng nên cách ngày gửi yêu cầu tối thiểu {minimumNoticeDays} ngày để chủ trọ
            kịp đối soát và chuẩn bị bàn giao.
          </p>
        </div>
      )}

      <div className="bg-brand-50/80 rounded-xs px-2.5 py-1.5 inline-flex flex-wrap items-center gap-1.5 w-fit">
        <img src={earliestDateClockSvg} alt="" aria-hidden="true" className="shrink-0" />
        <span className="text-xs font-semibold text-brand-800">
          Ngày tạo yêu cầu: {todayFormatted} • Mốc trả phòng tiêu chuẩn (đủ {minimumNoticeDays}{' '}
          ngày): {earliestStandardDate}
        </span>
      </div>
    </div>
  );
};

export default TerminationDateField;

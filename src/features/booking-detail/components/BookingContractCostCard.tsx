import React from 'react';

import { formatCurrency } from '@/utils/formatCurrency';

import { CalendarIcon, InfoIcon, UsersIcon } from '@/components/ui/icons';

import { calculateMonthlyFixedTotal } from '../utils/validation';
import type { BookingContractCostCardProps } from '../types';

export const BookingContractCostCard: React.FC<BookingContractCostCardProps> = ({
  contract,
  recurringCost,
}) => {
  const monthlyTotal = calculateMonthlyFixedTotal(
    recurringCost.monthlyRent,
    recurringCost.serviceFee
  );

  return (
    <>
      {/* Contract Summary 2x2 Grid */}
      <div className="flex flex-col gap-3 pt-1">
        <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
          THÔNG TIN HỢP ĐỒNG ĐĂNG KÝ
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-canvas border border-border-subtle rounded-sm p-3 flex flex-col gap-0.5">
            <span className="text-xs text-text-muted">Mã yêu cầu giữ chỗ</span>
            <span className="text-sm font-bold text-text-primary font-mono">
              {contract.requestCode}
            </span>
          </div>

          <div className="bg-canvas border border-border-subtle rounded-sm p-3 flex flex-col gap-0.5">
            <span className="text-xs text-text-muted">Người đứng hợp đồng</span>
            <span className="text-sm font-bold text-text-primary">{contract.tenantName}</span>
          </div>

          <div className="bg-canvas border border-border-subtle rounded-sm p-3 flex flex-col gap-0.5">
            <span className="text-xs text-text-muted">Ngày dự kiến vào ở</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
              <CalendarIcon className="w-3.5 h-3.5 text-brand-500 shrink-0" />
              <span>{contract.moveInDate}</span>
            </span>
          </div>

          <div className="bg-canvas border border-border-subtle rounded-sm p-3 flex flex-col gap-0.5">
            <span className="text-xs text-text-muted">Thời hạn thuê &amp; số người</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
              <UsersIcon className="w-3.5 h-3.5 text-brand-500 shrink-0" />
              <span>{contract.leaseAndOccupantsLabel}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Recurring Cost Summary */}
      <div className="bg-canvas border border-border-subtle rounded-lg p-4 flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-text-primary">
            Chi phí định kỳ dự kiến:
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-brand-500">
              {formatCurrency(monthlyTotal)}
            </span>
            <span className="text-xs text-text-muted">/tháng</span>
          </div>
        </div>

        <p className="text-xs text-text-muted leading-relaxed">
          Bao gồm tiền thuê phòng cố định ({formatCurrency(recurringCost.monthlyRent)}) và phí dịch
          vụ chung ({formatCurrency(recurringCost.serviceFee)}). Tiền điện (
          {formatCurrency(recurringCost.electricityRate)}/kWh) và tiền nước (
          {formatCurrency(recurringCost.waterRate)}/m³) tính theo chỉ số tiêu thụ thực tế mỗi kỳ.
        </p>

        <div className="pt-2 border-t border-border-subtle flex items-start gap-1.5 text-xs text-text-muted">
          <InfoIcon className="w-3.5 h-3.5 text-text-muted shrink-0 mt-0.5" />
          <p className="leading-snug">{recurringCost.waterMeterNotice}</p>
        </div>
      </div>
    </>
  );
};

export default BookingContractCostCard;

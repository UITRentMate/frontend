import React from 'react';

import electricityBoltSvg from '@/assets/invoice-detail/electricity-bolt.svg';
import landlordShieldSvg from '@/assets/invoice-detail/landlord-shield.svg';
import meterSectionSvg from '@/assets/invoice-detail/meter-section.svg';
import waterDropSvg from '@/assets/invoice-detail/water-drop.svg';
import { formatCurrency, formatMeterNumber } from '@/utils';

import { InvoiceWaterViolationTracker } from './InvoiceWaterViolationTracker';
import type { InvoiceMeterComparisonCardProps } from '../types';

export const InvoiceMeterComparisonCard: React.FC<InvoiceMeterComparisonCardProps> = ({
  electricityMeter,
  waterMeter,
  waterViolationStreak,
}) => {
  return (
    <section
      aria-labelledby="invoice-meter-comparison-heading"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="pb-3.5 border-b border-border-subtle flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <img src={meterSectionSvg} alt="" aria-hidden="true" className="block shrink-0" />
          <h2
            id="invoice-meter-comparison-heading"
            className="text-base font-heading font-bold text-text-primary"
          >
            Chỉ số điện, nước trong kỳ
          </h2>
        </div>
        <span className="text-xs text-text-muted shrink-0">Đối chiếu thực tế</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {electricityMeter && (
          <div className="bg-warning-soft/45 border border-warning-border rounded-lg p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <img
                    src={electricityBoltSvg}
                    alt=""
                    aria-hidden="true"
                    className="block shrink-0"
                  />
                  <h3 className="text-sm font-heading font-bold text-text-primary leading-tight">
                    Điện sinh hoạt
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-surface-card border border-border-subtle text-[11px] font-semibold text-text-secondary shrink-0">
                  <img
                    src={landlordShieldSvg}
                    alt=""
                    aria-hidden="true"
                    className="block shrink-0"
                  />
                  <span>{electricityMeter.badgeLabel}</span>
                </span>
              </div>

              <dl className="flex flex-col gap-2 text-xs">
                <div className="pb-1.5 border-b border-warning-border/60 flex items-center justify-between gap-2">
                  <dt className="text-text-muted">Chỉ số cũ (kỳ trước):</dt>
                  <dd className="font-semibold text-text-primary">
                    {formatMeterNumber(electricityMeter.previousValue)} kWh
                  </dd>
                </div>
                <div className="pb-1.5 border-b border-warning-border/60 flex items-center justify-between gap-2">
                  <dt className="text-text-muted">Chỉ số mới (kỳ này):</dt>
                  <dd className="font-bold text-text-primary">
                    {formatMeterNumber(electricityMeter.currentValue)} kWh
                  </dd>
                </div>
                <div className="pt-0.5 flex items-center justify-between gap-2">
                  <dt className="text-text-muted">Tiêu thụ thực tế:</dt>
                  <dd className="font-bold text-warning-text">
                    {formatMeterNumber(electricityMeter.consumption)} kWh
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-3 border-t border-warning-border/80 flex items-center justify-between gap-2 text-xs">
              <span className="text-text-secondary">
                Đơn giá: {formatCurrency(electricityMeter.unitPrice)}/kWh
              </span>
              <strong className="font-bold text-text-primary">
                {formatCurrency(electricityMeter.totalAmount)}
              </strong>
            </div>
          </div>
        )}

        {waterMeter && (
          <div className="bg-info-soft/55 border border-info-border rounded-lg p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <img src={waterDropSvg} alt="" aria-hidden="true" className="block shrink-0" />
                  <h3 className="text-sm font-heading font-bold text-text-primary leading-tight">
                    Nước sinh hoạt
                  </h3>
                </div>

                {waterMeter.isEstimated ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-warning-soft border border-warning-border text-[11px] font-semibold text-warning-text shrink-0">
                    <span aria-hidden="true" className="w-1.5 h-1.5 rounded-pill bg-warning" />
                    <span>{waterMeter.badgeLabel}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-success-soft border border-success-border text-[11px] font-semibold text-secondary-700 shrink-0">
                    <span aria-hidden="true" className="w-1.5 h-1.5 rounded-pill bg-success" />
                    <span>{waterMeter.badgeLabel}</span>
                  </span>
                )}
              </div>

              <dl className="flex flex-col gap-2 text-xs">
                <div className="pb-1.5 border-b border-info-border/60 flex items-center justify-between gap-2">
                  <dt className="text-text-muted">Chỉ số cũ (kỳ trước):</dt>
                  <dd className="font-semibold text-text-primary">
                    {formatMeterNumber(waterMeter.previousValue)} m³
                  </dd>
                </div>
                <div className="pb-1.5 border-b border-info-border/60 flex items-center justify-between gap-2">
                  <dt className="text-text-muted">
                    {waterMeter.isEstimated ? 'Chỉ số thực tế kỳ này:' : 'Chỉ số mới (kỳ này):'}
                  </dt>
                  <dd
                    className={
                      waterMeter.isEstimated || waterMeter.currentValue === null
                        ? 'italic font-medium text-text-muted'
                        : 'font-bold text-text-primary'
                    }
                  >
                    {waterMeter.isEstimated || waterMeter.currentValue === null
                      ? 'Chưa có dữ liệu'
                      : `${formatMeterNumber(waterMeter.currentValue)} m³`}
                  </dd>
                </div>
                <div className="pt-0.5 flex items-center justify-between gap-2">
                  <dt className="text-text-muted">
                    {waterMeter.isEstimated ? 'Sản lượng tính tiền:' : 'Tiêu thụ thực tế:'}
                  </dt>
                  <dd className="font-bold text-brand-700">
                    {waterMeter.isEstimated
                      ? `${formatMeterNumber(waterMeter.billedVolume)} m³ (Ước tính)`
                      : `${formatMeterNumber(waterMeter.billedVolume)} m³`}
                  </dd>
                </div>
              </dl>

              {waterMeter.isEstimated && (
                <p className="p-2 rounded-xs bg-warning-soft/85 border border-warning-border text-[11px] text-warning-text leading-relaxed">
                  * Áp dụng sản lượng ước tính 5 m³ do quá hạn gửi chỉ số
                  {waterMeter.submissionDeadline ? ` (hạn ${waterMeter.submissionDeadline})` : ''}.
                  Tuyệt đối không cộng gộp 5 m³ vào chỉ số cũ để tránh làm sai lệch đồng hồ thực tế.
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-info-border/80 flex items-center justify-between gap-2 text-xs">
              <span className="text-text-secondary">
                Đơn giá: {formatCurrency(waterMeter.unitPrice)}/m³
              </span>
              <strong className="font-bold text-text-primary">
                {formatCurrency(waterMeter.totalAmount)}
              </strong>
            </div>
          </div>
        )}
      </div>

      <InvoiceWaterViolationTracker waterViolationStreak={waterViolationStreak} />
    </section>
  );
};

export default InvoiceMeterComparisonCard;

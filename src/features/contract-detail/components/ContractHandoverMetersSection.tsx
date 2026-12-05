import React from 'react';

import meterElectricitySvg from '@/assets/contract-detail/meter-electricity.svg';
import meterWaterSvg from '@/assets/contract-detail/meter-water.svg';
import sectionMetersSvg from '@/assets/contract-detail/section-meters.svg';

import { formatMeterIndex } from '../utils/validation';
import type { ContractHandoverMetersSectionProps } from '../types';

export const ContractHandoverMetersSection: React.FC<ContractHandoverMetersSectionProps> = ({
  handoverMeters,
}) => {
  return (
    <section
      aria-labelledby="handover-meters-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="border-b border-border-subtle pb-4 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-sm bg-brand-50 flex items-center justify-center shrink-0">
          <img src={sectionMetersSvg} alt="" aria-hidden="true" className="shrink-0" />
        </div>
        <h2 id="handover-meters-heading" className="text-base font-semibold text-text-primary">
          Chỉ số điện nước đầu kỳ (Bàn giao)
        </h2>
      </div>

      {!handoverMeters ? (
        <p className="text-sm text-text-muted leading-relaxed py-2">
          Chỉ số điện nước đầu kỳ sẽ được cập nhật ngay khi hai bên hoàn tất biên bản bàn giao phòng.
        </p>
      ) : (
        <>
          <dl className="flex flex-col divide-y divide-border-subtle/70">
            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-sm sm:text-base text-text-secondary">
                <img src={meterElectricitySvg} alt="" aria-hidden="true" className="shrink-0" />
                <span>Điện đầu kỳ (E0)</span>
              </dt>
              <dd className="inline-flex flex-wrap items-baseline gap-2 text-sm sm:text-base">
                <span className="font-semibold text-text-primary">
                  {formatMeterIndex(handoverMeters.electricityInitialKwh)} kWh
                </span>
                <span className="text-text-muted">
                  (Ngày ghi nhận: {handoverMeters.recordedDate})
                </span>
              </dd>
            </div>

            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <dt className="inline-flex items-center gap-2 text-sm sm:text-base text-text-secondary">
                <img src={meterWaterSvg} alt="" aria-hidden="true" className="shrink-0" />
                <span>Nước đầu kỳ (W0)</span>
              </dt>
              <dd className="inline-flex flex-wrap items-baseline gap-2 text-sm sm:text-base">
                <span className="font-semibold text-text-primary">
                  {formatMeterIndex(handoverMeters.waterInitialM3)} m³
                </span>
                <span className="text-text-muted">
                  (Ngày ghi nhận: {handoverMeters.recordedDate})
                </span>
              </dd>
            </div>
          </dl>

          <p className="text-sm sm:text-base text-text-muted leading-relaxed pt-1">
            {handoverMeters.note}
          </p>
        </>
      )}
    </section>
  );
};

export default ContractHandoverMetersSection;

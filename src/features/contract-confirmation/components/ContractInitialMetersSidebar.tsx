import React from 'react';

import legalShieldSvg from '@/assets/contract-confirmation/legal-shield.svg';
import meterElectricitySvg from '@/assets/contract-confirmation/meter-electricity.svg';
import meterInfoSvg from '@/assets/contract-confirmation/meter-info.svg';
import meterWaterSvg from '@/assets/contract-confirmation/meter-water.svg';
import sectionMetersSvg from '@/assets/contract-confirmation/section-meters.svg';
import { formatCurrency } from '@/utils';

import { formatConfirmationMeterReading } from '../utils/validation';
import type { ContractInitialMetersSidebarProps } from '../types';

export const ContractInitialMetersSidebar: React.FC<ContractInitialMetersSidebarProps> = ({
  initialMeters,
  legalDisclaimer,
}) => {
  return (
    <div className="flex flex-col gap-5">
      <section
        aria-labelledby="initial-meters-heading"
        className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-3.5"
      >
        <div className="flex items-center gap-2">
          <img src={sectionMetersSvg} alt="" aria-hidden="true" className="shrink-0" />
          <h2 id="initial-meters-heading" className="text-base font-semibold text-text-primary">
            Chỉ số điện nước đầu kỳ
          </h2>
        </div>

        <p className="text-xs text-text-muted leading-relaxed">
          {initialMeters.electricityInitialKwh !== null || initialMeters.waterInitialM3 !== null
            ? 'Chủ trọ đã ghi nhận. Vui lòng đối chiếu chỉ số với thông tin ghi nhận thực tế tại thời điểm bàn giao phòng.'
            : 'Chỉ số điện và nước đầu kỳ chưa được lập biên bản bàn giao. Chủ trọ sẽ chốt kèm ảnh chụp công tơ trước khi kích hoạt hợp đồng.'}
        </p>

        <div className="grid grid-cols-2 gap-3 py-1">
          <div className="bg-canvas/70 border border-border-subtle rounded-sm p-3.5 flex flex-col items-center justify-center text-center gap-1">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-text-muted">
              <img src={meterElectricitySvg} alt="" aria-hidden="true" className="shrink-0" />
              <span>Điện đầu kỳ (E0)</span>
            </div>
            <strong
              className={`font-bold text-text-primary pt-0.5 ${
                initialMeters.electricityInitialKwh === null ? 'text-sm' : 'text-xl'
              }`}
            >
              {formatConfirmationMeterReading(initialMeters.electricityInitialKwh)}
            </strong>
            {initialMeters.electricityInitialKwh !== null && (
              <span className="text-xs font-semibold text-text-muted">kWh</span>
            )}
          </div>

          <div className="bg-canvas/70 border border-border-subtle rounded-sm p-3.5 flex flex-col items-center justify-center text-center gap-1">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-text-muted">
              <img src={meterWaterSvg} alt="" aria-hidden="true" className="shrink-0" />
              <span>Nước đầu kỳ (W0)</span>
            </div>
            <strong
              className={`font-bold text-text-primary pt-0.5 ${
                initialMeters.waterInitialM3 === null ? 'text-sm' : 'text-xl'
              }`}
            >
              {formatConfirmationMeterReading(initialMeters.waterInitialM3)}
            </strong>
            {initialMeters.waterInitialM3 !== null && (
              <span className="text-xs font-semibold text-text-muted">m³</span>
            )}
          </div>
        </div>

        <div className="bg-settled-soft/60 border border-settled-border rounded-sm p-3 flex items-start gap-2">
          <img src={meterInfoSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
          <p className="text-xs text-text-secondary leading-relaxed">
            {initialMeters.meterBasisNote}
          </p>
        </div>

        <div className="border-t border-border-subtle pt-5 mt-1 flex flex-col gap-2.5">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
            Đơn giá điện, nước chốt cố định
          </h3>

          <dl className="flex flex-col divide-y divide-border-subtle/70 text-xs">
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-text-secondary">Đơn giá điện</dt>
              <dd className="font-bold text-text-primary">
                {formatCurrency(initialMeters.electricityRatePerKwh)} / kWh
              </dd>
            </div>
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-text-secondary">Đơn giá nước</dt>
              <dd className="font-bold text-text-primary">
                {formatCurrency(initialMeters.waterRatePerM3)} / m³
              </dd>
            </div>
          </dl>

          <p className="text-xs italic text-text-muted">
            * Đơn giá áp dụng theo hợp đồng đã chốt.
          </p>
        </div>
      </section>

      <aside
        aria-label="Lưu ý pháp lý hợp đồng"
        className="bg-canvas/80 border border-border-subtle rounded-lg p-4 flex items-start gap-2.5"
      >
        <img src={legalShieldSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
        <p className="text-xs text-text-secondary leading-relaxed">
          <strong className="font-bold text-text-primary">Lưu ý pháp lý: </strong>
          <span>{legalDisclaimer}</span>
        </p>
      </aside>
    </div>
  );
};

export default ContractInitialMetersSidebar;

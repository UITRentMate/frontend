import React from 'react';

import { formatMeterIndex } from '../utils/validation';
import type { ContractHandoverMetersSectionProps } from '../types';

export const ContractHandoverMetersSection: React.FC<ContractHandoverMetersSectionProps> = ({
  handoverMeters,
  handoverPhotos,
}) => {
  return (
    <section
      aria-labelledby="handover-meters-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 flex flex-col gap-3"
    >
      <h2
        id="handover-meters-heading"
        className="text-base font-bold tracking-tight text-ink"
      >
        Chỉ số bàn giao ban đầu
      </h2>

      {!handoverMeters ? (
        <p className="text-sm text-muted">
          Sẽ được cập nhật khi hai bên hoàn tất biên bản bàn giao phòng.
        </p>
      ) : (
        <>
          <dl className="divide-y divide-zinc-200 border-t border-zinc-200 text-sm">
            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <dt className="text-muted">Điện ban đầu</dt>
              <dd className="tabular-nums">
                <strong className="font-semibold text-ink">
                  {formatMeterIndex(handoverMeters.electricityInitialKwh)} kWh
                </strong>
                <span className="ml-2 text-xs text-muted">
                  ({handoverMeters.recordedDate})
                </span>
              </dd>
            </div>

            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <dt className="text-muted">Nước ban đầu</dt>
              <dd className="tabular-nums">
                <strong className="font-semibold text-ink">
                  {formatMeterIndex(handoverMeters.waterInitialM3)} m³
                </strong>
                <span className="ml-2 text-xs text-muted">
                  ({handoverMeters.recordedDate})
                </span>
              </dd>
            </div>
          </dl>

          {handoverPhotos && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <a
                href={handoverPhotos.electricPhotoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-lg border border-zinc-200 bg-[#FAFAFA]"
              >
                <img
                  src={handoverPhotos.electricPhotoUrl}
                  alt="Ảnh công tơ điện ban đầu"
                  className="h-28 w-full object-cover transition group-hover:scale-[1.02]"
                />
                <span className="block px-2.5 py-1.5 text-xs text-muted">
                  Ảnh công tơ điện
                </span>
              </a>
              <a
                href={handoverPhotos.waterPhotoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-lg border border-zinc-200 bg-[#FAFAFA]"
              >
                <img
                  src={handoverPhotos.waterPhotoUrl}
                  alt="Ảnh đồng hồ nước ban đầu"
                  className="h-28 w-full object-cover transition group-hover:scale-[1.02]"
                />
                <span className="block px-2.5 py-1.5 text-xs text-muted">
                  Ảnh đồng hồ nước
                </span>
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default ContractHandoverMetersSection;

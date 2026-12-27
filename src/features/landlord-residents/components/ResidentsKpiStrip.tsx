import React from 'react';
import { AlertCircle, BellRing, Building2, CheckCircle2 } from 'lucide-react';

import type { ResidentsKpiStripProps } from '../types';

function padTwo(count: number): string {
  return String(count).padStart(2, '0');
}

export const ResidentsKpiStrip: React.FC<ResidentsKpiStripProps> = ({
  overview,
  onSelectTab,
  onFilterVacantRooms,
}) => {
  const { summary } = overview;

  return (
    <section
      aria-label="Chỉ số tổng quan cư dân và tạm trú"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <button
        type="button"
        onClick={() => onSelectTab('all')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-text-primary">
            {summary.totalResidentsCount} cư dân
          </span>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-500">
            +{summary.newArrivalsDeltaCount} cư dân mới
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-text-muted">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-brand-500" aria-hidden="true" />
          <span>Phân bố trong {summary.occupiedRoomsCount} phòng đang thuê</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('new_arrival')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-amber-500">
            {padTwo(summary.batchNeededCount)} người
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
            Cần nộp đợt này
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-amber-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Ưu tiên làm thủ tục khai báo tạm trú đợt này</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('missing_cccd')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-rose-600">
            {padTwo(summary.missingCccdCount)} hồ sơ
          </span>
          <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-600">
            Chưa đủ điều kiện CT01
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Cần gửi nhắc nhở bổ sung giấy tờ tùy thân</span>
        </div>
      </button>

      <button
        type="button"
        onClick={onFilterVacantRooms}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex items-baseline gap-2">
          <span className="font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-emerald-600">
            {padTwo(summary.vacantSlotsCount)} chỗ trống
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Tổng định mức toàn cơ sở: {summary.totalCapacityQuota} người</span>
        </div>
      </button>
    </section>
  );
};

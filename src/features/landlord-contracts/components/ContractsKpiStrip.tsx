import React from 'react';
import { AlertTriangle, Hourglass, KeyRound, ShieldCheck } from 'lucide-react';

import type { ContractsKpiStripProps } from '../types';
import { formatVnd } from '../utils/helpers';

function padCount(count: number): string {
  return String(count).padStart(2, '0');
}

export const ContractsKpiStrip: React.FC<ContractsKpiStripProps> = ({
  overview,
  onSelectTab,
}) => {
  const { summary } = overview;

  return (
    <section
      aria-label="Chỉ số tổng quan hợp đồng thuê"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <button
        type="button"
        onClick={() => onSelectTab('active')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="font-heading text-3xl font-bold tabular-nums text-text-primary">
            {padCount(summary.totalActiveCount)}
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-brand-500">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="text-text-muted">Tổng cọc bảo lưu:</span>
          <span className="whitespace-nowrap font-heading font-bold tabular-nums text-text-primary">
            {formatVnd(summary.totalDepositHeldVnd)}
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('expiring_soon')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition hover:border-amber-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-heading text-3xl font-bold tabular-nums text-amber-500">
              {padCount(summary.expiringSoonCount)}
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
              Ưu tiên gia hạn
            </span>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
            <Hourglass className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="text-text-muted">Đề xuất gia hạn:</span>
          <span className="whitespace-nowrap font-semibold text-amber-600">
            Cần chốt điều khoản
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('handover_settling')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-heading text-3xl font-bold tabular-nums text-brand-500">
              {padCount(summary.handoverAndSettlingCount)}
            </span>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-500">
              Bàn giao &amp; cọc
            </span>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-brand-500">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="text-text-muted">Nghiệp vụ chờ:</span>
          <span className="whitespace-nowrap font-semibold text-brand-500">
            Chốt điện nước &amp; thanh lý
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('all')}
        className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition hover:border-rose-300 hover:shadow-soft-md cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-heading text-3xl font-bold tabular-nums text-rose-600">
              {padCount(summary.overdueViolationCount)}
            </span>
            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
              Nợ quá 5 ngày
            </span>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="text-text-muted">Tình trạng:</span>
          <span className="whitespace-nowrap font-semibold text-rose-600">
            {summary.overdueViolationCount > 0
              ? 'Đủ điều kiện thanh lý ngay'
              : 'Không có nợ xấu quá hạn'}
          </span>
        </div>
      </button>
    </section>
  );
};

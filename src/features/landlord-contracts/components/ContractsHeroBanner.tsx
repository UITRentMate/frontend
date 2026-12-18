import React from 'react';
import { Download, Plus } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import type { ContractsHeroBannerProps } from '../types';

export const ContractsHeroBanner: React.FC<ContractsHeroBannerProps> = ({
  onExportReport,
  onOpenCreateContract,
}) => {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
          Quản lý Hợp đồng thuê
        </h1>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-brand-500">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
          Vòng đời HĐ v2.4
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          onClick={onExportReport}
          className="h-10 rounded-xl border-slate-200 bg-white px-4 text-sm font-semibold text-text-primary hover:bg-slate-50 shadow-soft-sm"
        >
          <Download className="mr-2 h-4 w-4 text-slate-600" aria-hidden="true" />
          Xuất file báo cáo
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={onOpenCreateContract}
          className="h-10 rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 shadow-soft-md"
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Tạo hợp đồng mới
        </Button>
      </div>
    </header>
  );
};

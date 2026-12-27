import React from 'react';
import { ChevronRight, FileSpreadsheet, UserPlus } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import type { ResidentsHeroBannerProps } from '../types';

export const ResidentsHeroBanner: React.FC<ResidentsHeroBannerProps> = ({
  onOpenAddResident,
  onExportResidenceList,
}) => {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-medium text-text-muted"
        >
          <span>Khách thuê &amp; Hợp đồng</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-text-primary">Cư dân &amp; Tạm trú</span>
        </nav>
        <h1 className="font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
          Quản Lý Cư Dân &amp; Khai Báo Tạm Trú
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          onClick={onOpenAddResident}
          className="h-10 rounded-xl border-slate-200 bg-white px-4 text-sm font-semibold text-text-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 shadow-soft-sm whitespace-nowrap"
        >
          <UserPlus className="mr-1.5 h-4 w-4 text-brand-500" aria-hidden="true" />
          + Thêm cư dân vào phòng
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={onExportResidenceList}
          className="h-10 rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 shadow-soft-md whitespace-nowrap"
        >
          <FileSpreadsheet className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Xuất danh sách Tạm trú
        </Button>
      </div>
    </header>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/paths';

export interface ContractsHeroBannerLiveProps {
  onExportReport: () => void;
  exportDisabled?: boolean;
}

export const ContractsHeroBanner: React.FC<ContractsHeroBannerLiveProps> = ({
  onExportReport,
  exportDisabled = false,
}) => {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
          Quản lý Hợp đồng thuê
        </h1>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-brand-500">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
          Dữ liệu thời gian thực
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          disabled={exportDisabled}
          onClick={onExportReport}
          className="h-10 rounded-xl border-slate-200 bg-white px-4 text-sm font-semibold text-text-primary hover:bg-slate-50 shadow-soft-sm"
        >
          <Download className="mr-2 h-4 w-4 text-slate-600" aria-hidden="true" />
          Xuất CSV trang hiện tại
        </Button>
        <Link
          to={ROUTES.LANDLORD_APPOINTMENTS}
          className="inline-flex h-10 items-center rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 shadow-soft-md transition-colors"
        >
          <span>Duyệt yêu cầu thuê</span>
          <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
};

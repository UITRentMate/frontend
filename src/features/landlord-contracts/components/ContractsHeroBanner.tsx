import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/paths';

import type { ContractsHeroBannerLiveProps } from '../types';

export const ContractsHeroBanner: React.FC<ContractsHeroBannerLiveProps> = ({
  onExportReport,
  exportDisabled = false,
}) => {
  return (
    <header
      className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border-subtle
        bg-surface-card p-[17px] shadow-soft-sm"
    >
      <div className="space-y-1">
        <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary sm:text-xl">
          Quản lý Hợp đồng thuê
        </h1>
        <p className="text-xs text-text-muted">
          Theo dõi bản nháp, duyệt tiền cọc, bàn giao chỉ số E0/W0, gia hạn và thanh lý hợp đồng.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={exportDisabled}
          onClick={onExportReport}
          className="h-10 gap-1.5 border-border-subtle! px-3.5 text-xs font-semibold whitespace-nowrap text-text-primary hover:border-brand-300! hover:bg-canvas hover:text-brand-500"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Xuất CSV
        </Button>
        <Link
          to={ROUTES.LANDLORD_APPOINTMENTS}
          className="inline-flex h-10 items-center gap-1.5 rounded-sm bg-brand-500 px-4 text-xs font-semibold whitespace-nowrap text-white shadow-soft-sm transition-colors hover:bg-brand-600"
        >
          <span>Duyệt yêu cầu thuê</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
};

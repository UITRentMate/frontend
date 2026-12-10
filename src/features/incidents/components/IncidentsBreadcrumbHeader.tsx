import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';

import type { IncidentsBreadcrumbHeaderProps } from '../types';

export const IncidentsBreadcrumbHeader: React.FC<IncidentsBreadcrumbHeaderProps> = ({
  onReportIncident,
}) => {
  return (
    <header className="w-full flex flex-col gap-2">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-xs">
          <li className="inline-flex items-center gap-1">
            <Link
              to={ROUTES.HOME}
              className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              Trang chủ
            </Link>
            <span aria-hidden="true" className="text-text-disabled">
              /
            </span>
          </li>
          <li>
            <span aria-current="page" className="font-medium text-text-primary">
              Sự cố
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Sự cố của tôi
          </h1>
          <p className="text-sm text-text-secondary">
            Theo dõi và báo sự cố tại phòng đang thuê.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onReportIncident}
          className="gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Báo sự cố</span>
        </Button>
      </div>
    </header>
  );
};

export default IncidentsBreadcrumbHeader;

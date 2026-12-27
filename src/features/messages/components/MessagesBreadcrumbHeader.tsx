import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import type { MessagesBreadcrumbHeaderProps } from '../types';

export const MessagesBreadcrumbHeader: React.FC<MessagesBreadcrumbHeaderProps> = ({
  isError = false,
}) => {
  return (
    <header className="w-full flex flex-col gap-2">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-xs">
          <li className="inline-flex items-center gap-1">
            <Link
              to={ROUTES.PROFILE}
              className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              Tài khoản
            </Link>
            <span aria-hidden="true" className="text-text-disabled">
              /
            </span>
          </li>
          <li>
            <span aria-current="page" className="font-medium text-text-primary">
              Tin nhắn
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Tin nhắn
          </h1>
          <p className="text-sm text-text-secondary">
            Trao đổi với chủ trọ và người liên quan đến việc thuê phòng.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-surface-card border border-border-subtle text-xs font-semibold text-text-primary shadow-soft-xs w-fit">
          <span
            aria-hidden="true"
            className={`w-2 h-2 rounded-pill ${isError ? 'bg-warning' : 'bg-success'}`}
          />
          <span>{isError ? 'Gián đoạn kết nối' : 'Trực tuyến'}</span>
        </span>
      </div>
    </header>
  );
};

export default MessagesBreadcrumbHeader;

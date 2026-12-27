import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  buildComplaintPaginationItems,
  formatComplaintPaginationRange,
} from '../utils/validation';
import type { ComplaintsPaginationProps } from '../types';

const NAV_BUTTON_CLASS =
  'h-9 px-3 rounded-sm bg-surface-card border border-border-subtle text-sm font-normal text-text-secondary inline-flex items-center gap-1.5 transition-colors hover:bg-canvas disabled:text-text-disabled disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

export const ComplaintsPagination: React.FC<ComplaintsPaginationProps> = ({
  page,
  limit,
  total,
  onPageChange,
}) => {
  const { start, end, totalPages, safePage } = formatComplaintPaginationRange(page, limit, total);
  const items = buildComplaintPaginationItems(safePage, totalPages);

  return (
    <nav
      aria-label="Phân trang danh sách khiếu nại"
      className="w-full py-2 flex flex-col sm:flex-row items-center justify-between gap-3"
    >
      <p className="text-sm text-text-secondary text-center sm:text-left">
        {total > 0 ? (
          <>
            Hiển thị{' '}
            <strong className="font-semibold text-text-primary">
              {start} - {end}
            </strong>{' '}
            trong tổng số <strong className="font-semibold text-text-primary">{total}</strong>{' '}
            khiếu nại
          </>
        ) : (
          'Hiển thị 0 khiếu nại'
        )}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1 max-w-full">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Trang trước"
          className={NAV_BUTTON_CLASS}
        >
          <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Trang trước</span>
        </button>

        {items.map((item) => {
          if (item.kind === 'ellipsis') {
            return (
              <span
                key={`ellipsis-${item.key}`}
                aria-hidden="true"
                className="w-6 h-9 inline-flex items-center justify-center text-sm text-text-muted"
              >
                …
              </span>
            );
          }
          const isCurrent = item.page === safePage;
          return (
            <button
              key={item.page}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={`Trang ${item.page}`}
              onClick={() => onPageChange(item.page)}
              className={`w-9 h-9 rounded-sm text-sm font-semibold inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                isCurrent
                  ? 'bg-brand-500 text-surface-card shadow-soft-xs'
                  : 'bg-surface-card border border-border-subtle text-text-secondary hover:bg-canvas'
              }`}
            >
              {item.page}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Trang sau"
          className={NAV_BUTTON_CLASS}
        >
          <span className="hidden sm:inline">Trang sau</span>
          <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default ComplaintsPagination;

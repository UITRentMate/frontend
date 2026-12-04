import React from 'react';

import prevChevronIcon from '@/assets/contracts/976b7.svg';
import nextChevronIcon from '@/assets/contracts/b144d.svg';

import { formatPaginationRange } from '../utils/validation';
import type { ContractsPaginationProps } from '../types';

export const ContractsPagination: React.FC<ContractsPaginationProps> = ({
  page,
  limit,
  total,
  onPageChange,
}) => {
  const { start, end, totalPages } = formatPaginationRange(page, limit, total);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Phân trang danh sách hợp đồng"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs flex flex-col sm:flex-row items-center justify-between gap-3"
    >
      <p className="text-sm text-text-muted">
        {total > 0 ? (
          <>
            Hiển thị{' '}
            <strong className="font-semibold text-text-primary">
              {start} - {end}
            </strong>{' '}
            trong tổng số <strong className="font-semibold text-text-primary">{total}</strong> hợp
            đồng
          </>
        ) : (
          'Hiển thị 0 hợp đồng'
        )}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-9 px-3 rounded-sm bg-canvas border border-border-subtle text-sm font-medium text-text-secondary inline-flex items-center gap-1.5 transition-colors hover:bg-surface-muted/40 disabled:text-text-disabled disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <img src={prevChevronIcon} alt="" aria-hidden="true" className="shrink-0" />
          <span>Trang trước</span>
        </button>

        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === page;
          return (
            <button
              key={pageNumber}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => onPageChange(pageNumber)}
              className={`w-9 h-9 rounded-sm text-sm font-bold inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                isCurrent
                  ? 'bg-brand-500 text-white shadow-soft-xs'
                  : 'bg-canvas border border-border-subtle text-text-secondary hover:bg-surface-muted/40'
              }`}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="h-9 px-3 rounded-sm bg-canvas border border-border-subtle text-sm font-medium text-text-secondary inline-flex items-center gap-1.5 transition-colors hover:bg-surface-muted/40 disabled:text-text-disabled disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>Trang sau</span>
          <img src={nextChevronIcon} alt="" aria-hidden="true" className="shrink-0" />
        </button>
      </div>
    </nav>
  );
};

export default ContractsPagination;

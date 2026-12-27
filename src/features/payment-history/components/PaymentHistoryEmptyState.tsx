import React from 'react';
import { useNavigate } from 'react-router-dom';

import statTotalRecordsSvg from '@/assets/payment-history/stat-total-records.svg';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';

import type { PaymentHistoryEmptyStateProps } from '../types';

export const PaymentHistoryEmptyState: React.FC<PaymentHistoryEmptyStateProps> = ({
  hasActiveFilters,
  onResetFilters,
}) => {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Không có giao dịch thanh toán"
      className="w-full bg-surface-card border border-brand-200 rounded-sm px-6 py-12 text-center flex flex-col items-center gap-3 shadow-soft-xs"
    >
      <div
        aria-hidden="true"
        className="size-12 rounded-pill bg-brand-50 border border-brand-200 flex items-center justify-center"
      >
        <img src={statTotalRecordsSvg} alt="" className="block shrink-0" />
      </div>

      <h2 className="font-heading text-base sm:text-lg font-bold text-text-primary">
        {hasActiveFilters
          ? 'Không tìm thấy giao dịch phù hợp bộ lọc'
          : 'Chưa có lịch sử giao dịch thanh toán'}
      </h2>

      <p className="max-w-md text-xs sm:text-sm text-text-muted leading-relaxed">
        {hasActiveFilters
          ? 'Không có bản ghi đối soát nào khớp với từ khóa hoặc điều kiện lọc hiện tại. Hãy đặt lại bộ lọc để xem toàn bộ giao dịch.'
          : 'Các đợt thanh toán hóa đơn và kết quả đối soát từ chủ trọ sẽ tự động hiển thị tại đây ngay khi phát sinh.'}
      </p>

      <div className="pt-1">
        {hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            Đặt lại bộ lọc
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => navigate(ROUTES.INVOICES)}
          >
            Quay lại danh sách hóa đơn
          </Button>
        )}
      </div>
    </section>
  );
};

export default PaymentHistoryEmptyState;

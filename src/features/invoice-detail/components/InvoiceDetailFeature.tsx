import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { calculatePayableTotal, formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useInvoiceDetail } from '../hooks';
import { getInvoicePaymentActionState } from '../utils/validation';
import { InvoiceDetailBreadcrumbHeader } from './InvoiceDetailBreadcrumbHeader';
import { InvoiceDetailSkeleton } from './InvoiceDetailSkeleton';
import { InvoiceGeneralInfoCard } from './InvoiceGeneralInfoCard';
import { InvoiceLineItemsCard } from './InvoiceLineItemsCard';
import { InvoiceMeterComparisonCard } from './InvoiceMeterComparisonCard';
import { InvoicePaymentHistoryCard } from './InvoicePaymentHistoryCard';
import { InvoicePaymentSummaryCard } from './InvoicePaymentSummaryCard';
import type { InvoiceDetailFeatureProps } from '../types';

export const InvoiceDetailFeature: React.FC<InvoiceDetailFeatureProps> = ({ invoiceId }) => {
  const navigate = useNavigate();
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const {
    data: invoice,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useInvoiceDetail(invoiceId);

  const payableTotal = useMemo(
    () => (invoice ? calculatePayableTotal(invoice.totalAmount, invoice.lateFee) : 0),
    [invoice]
  );

  const actionState = useMemo(
    () =>
      invoice
        ? getInvoicePaymentActionState(invoice)
        : { canPay: false, buttonLabel: 'Thanh toán hóa đơn', disabledReason: null },
    [invoice]
  );

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePayInvoice = () => {
    if (!invoice || !actionState.canPay) return;
    /* shortcut: status banner until FE-15-P2 (/invoices/:id/pay) route is implemented */
    setActionNotice(
      `Màn hình Thanh toán chuyển khoản cho hóa đơn ${invoice.invoiceCode} (số dư cần thanh toán: ${formatCurrency(invoice.remainingAmount)}) sẽ mở ở bản cập nhật kế tiếp.`
    );
    scrollToTop();
  };

  const handleOpenPaymentHistory = () => {
    /* shortcut: status banner until FE-16-P2 (/invoices/payment-history) route is implemented */
    setActionNotice(
      'Trang Lịch sử thanh toán tổng hợp toàn bộ hóa đơn sẽ được đồng bộ ở bản cập nhật kế tiếp.'
    );
    scrollToTop();
  };

  if (isLoading && !invoice) {
    return <InvoiceDetailSkeleton />;
  }

  if (!invoice) {
    const apiErr = error as Partial<ApiError> | undefined;
    const isNotFoundOrForbidden = apiErr?.statusCode === 404 || apiErr?.statusCode === 403;

    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div
          aria-hidden="true"
          className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center"
        >
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          {isNotFoundOrForbidden
            ? 'Không tìm thấy thông tin hóa đơn'
            : 'Không thể tải chi tiết hóa đơn'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {isNotFoundOrForbidden
            ? 'Mã hóa đơn không tồn tại hoặc bạn không thuộc hợp đồng được phân quyền xem hóa đơn này.'
            : 'Đã xảy ra sự cố kết nối khi tải bảng kê chi tiết hóa đơn. Vui lòng thử lại.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {!isNotFoundOrForbidden && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                void refetch();
              }}
              className="w-full sm:w-auto"
            >
              Thử tải lại
            </Button>
          )}
          <Button
            type="button"
            variant={isNotFoundOrForbidden ? 'primary' : 'outline'}
            size="sm"
            onClick={() => navigate(ROUTES.INVOICES)}
            className="w-full sm:w-auto"
          >
            Quay lại danh sách hóa đơn
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <InvoiceDetailBreadcrumbHeader invoice={invoice} />

      {actionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 bg-brand-50 border border-brand-200 rounded-md text-xs sm:text-sm text-brand-700 font-medium flex items-center justify-between gap-3"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Đóng thông báo"
            className="text-brand-700 hover:text-brand-900 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      <InvoiceGeneralInfoCard invoice={invoice} />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới chi tiết hóa đơn mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
          <InvoiceLineItemsCard items={invoice.items} payableTotal={payableTotal} />

          <InvoiceMeterComparisonCard
            electricityMeter={invoice.electricityMeter}
            waterMeter={invoice.waterMeter}
            waterViolationStreak={invoice.waterViolationStreak}
          />

          <InvoicePaymentHistoryCard
            paymentProofs={invoice.paymentProofs}
            onOpenPaymentHistory={handleOpenPaymentHistory}
          />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
          <InvoicePaymentSummaryCard
            invoice={invoice}
            payableTotal={payableTotal}
            actionState={actionState}
            onPayInvoice={handlePayInvoice}
          />
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetailFeature;

import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { calculatePayableTotal } from '@/utils';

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

  const handlePayInvoice = () => {
    if (!invoice || !actionState.canPay) return;
    navigate(ROUTES.INVOICE_PAYMENT_BY_ID.replace(':id', encodeURIComponent(invoice.id)));
  };

  const handleOpenPaymentHistory = () => {
    navigate(ROUTES.PAYMENT_HISTORY);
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

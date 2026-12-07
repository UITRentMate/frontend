import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { calculatePayableTotal, formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useInvoicePayment } from '../hooks';
import {
  buildSafeZaloUrl,
  formatTransferContent,
  resolveInvoicePaymentAccessState,
} from '../utils/validation';
import { InvoiceBankTransferCard } from './InvoiceBankTransferCard';
import { InvoicePaymentBreadcrumbHeader } from './InvoicePaymentBreadcrumbHeader';
import { InvoicePaymentGuardState } from './InvoicePaymentGuardState';
import { InvoicePaymentOrderSummaryCard } from './InvoicePaymentOrderSummaryCard';
import { InvoicePaymentSkeleton } from './InvoicePaymentSkeleton';
import { InvoicePaymentStepsCard } from './InvoicePaymentStepsCard';
import type {
  InvoicePaymentCopyField,
  InvoicePaymentFeatureProps,
} from '../types';

export const InvoicePaymentFeature: React.FC<InvoicePaymentFeatureProps> = ({ invoiceId }) => {
  const navigate = useNavigate();
  const [copiedField, setCopiedField] = useState<InvoicePaymentCopyField | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const {
    data: invoice,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useInvoicePayment(invoiceId);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const payableTotal = useMemo(
    () => (invoice ? calculatePayableTotal(invoice.totalAmount, invoice.lateFee) : 0),
    [invoice]
  );

  const transferContent = useMemo(
    () => (invoice ? formatTransferContent(invoice.invoiceCode) : ''),
    [invoice]
  );

  const safeZaloUrl = useMemo(
    () => (invoice ? buildSafeZaloUrl(invoice.landlord.zaloPhone, invoice.landlord.zaloUrl) : null),
    [invoice]
  );

  const accessState = useMemo(
    () => (invoice ? resolveInvoicePaymentAccessState(invoice) : 'PAYABLE'),
    [invoice]
  );

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const writeTextToClipboard = async (text: string): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below when browser blocks async clipboard API
      }
    }

    if (typeof document === 'undefined') return false;
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const handleCopyField = async (
    field: InvoicePaymentCopyField,
    rawValue: string,
    fieldLabel: string
  ) => {
    const ok = await writeTextToClipboard(rawValue);
    if (!ok) {
      setErrorMessage(
        `Trình duyệt không cho phép sao chép tự động ${fieldLabel}. Vui lòng bôi đen và sao chép thủ công.`
      );
      return;
    }

    setErrorMessage(null);
    setCopiedField(field);
    setCopyAnnouncement(`Đã sao chép ${fieldLabel} vào bộ nhớ tạm.`);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null);
    }, 2200);
  };

  const handleZaloAction = (hasDirectLink: boolean) => {
    if (!invoice) return;
    setErrorMessage(null);
    if (hasDirectLink) {
      setActionNotice(
        `Đã mở liên kết Zalo của chủ trọ ${invoice.landlord.name}. Vui lòng gửi ảnh chụp giao dịch kèm mã nội dung ${transferContent} để chủ trọ đối soát.`
      );
      return;
    }

    setActionNotice(
      `Chủ trọ ${invoice.landlord.name} chưa cập nhật liên kết Zalo trực tuyến trên hệ thống. Vui lòng gửi ảnh biên lai kèm nội dung ${transferContent} qua số liên hệ trên hợp đồng ${invoice.contractCode}.`
    );
    scrollToTop();
  };

  const handleOpenPaymentHistory = () => {
    setErrorMessage(null);
    /* shortcut: status banner until FE-16-P2 (/invoices/payment-history) route is implemented */
    setActionNotice(
      'Trang Lịch sử thanh toán hóa đơn sẽ được đồng bộ ở bản cập nhật kế tiếp. Bạn có thể xem chi tiết các đợt thanh toán ngay tại trang Chi tiết hóa đơn.'
    );
    scrollToTop();
  };

  if (isLoading && !invoice) {
    return <InvoicePaymentSkeleton />;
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
            : 'Không thể tải thông tin thanh toán'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {isNotFoundOrForbidden
            ? 'Mã hóa đơn không tồn tại hoặc bạn không thuộc hợp đồng được phân quyền truy cập hóa đơn này.'
            : 'Đã xảy ra sự cố kết nối khi tải thông tin chuyển khoản hóa đơn. Vui lòng thử lại.'}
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

  const detailPath = ROUTES.INVOICE_DETAIL_BY_ID.replace(':id', encodeURIComponent(invoice.id));

  return (
    <div className="w-full flex flex-col gap-6">
      <InvoicePaymentBreadcrumbHeader invoiceId={invoice.id} />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới thông tin thanh toán mới nhất. Dữ liệu hiện có vẫn đang được hiển thị.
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

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-danger-soft border border-danger-border rounded-md text-xs sm:text-sm text-danger font-medium flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Đóng thông báo lỗi"
            className="text-danger hover:opacity-80 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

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

      {accessState !== 'PAYABLE' ? (
        <InvoicePaymentGuardState
          invoice={invoice}
          accessState={accessState}
          onBackToDetail={() => navigate(detailPath)}
          onBackToList={() => navigate(ROUTES.INVOICES)}
          onOpenPaymentHistory={handleOpenPaymentHistory}
        />
      ) : (
        <>
          {invoice.pendingProofAmount > 0 && (
            <div
              role="status"
              className="p-3.5 bg-warning-soft border border-warning-border rounded-md text-xs sm:text-sm text-warning-text font-medium"
            >
              Lưu ý: Hóa đơn này đang có khoản báo chuyển khoản{' '}
              <strong>{formatCurrency(invoice.pendingProofAmount)}</strong> chờ chủ trọ đối soát. Số
              tiền còn nợ bên dưới chỉ giảm sau khi chủ trọ xác nhận thực nhận trên hệ thống.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6 min-w-0">
              <InvoiceBankTransferCard
                bankAccount={invoice.bankAccount}
                remainingAmount={invoice.remainingAmount}
                transferContent={transferContent}
                copiedField={copiedField}
                copyAnnouncement={copyAnnouncement}
                onCopyField={(field, rawValue, label) => {
                  void handleCopyField(field, rawValue, label);
                }}
              />

              <InvoicePaymentStepsCard
                landlord={invoice.landlord}
                safeZaloUrl={safeZaloUrl}
                onZaloAction={handleZaloAction}
              />
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
              <InvoicePaymentOrderSummaryCard
                invoice={invoice}
                payableTotal={payableTotal}
                onOpenPaymentHistory={handleOpenPaymentHistory}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InvoicePaymentFeature;

import React from 'react';

import { formatBillingMonthLabel, formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { AlertCircleIcon, CheckIcon } from '@/components/ui/icons';

import type { InvoicePaymentGuardStateProps } from '../types';

export const InvoicePaymentGuardState: React.FC<InvoicePaymentGuardStateProps> = ({
  invoice,
  accessState,
  onBackToDetail,
  onBackToList,
  onOpenPaymentHistory,
}) => {
  const periodLabel = formatBillingMonthLabel(invoice.billingMonth);

  const isPositiveSettled = accessState === 'ALREADY_PAID';
  const isCoResident = accessState === 'CO_RESIDENT_RESTRICTION';

  const getHeading = (): string => {
    if (isCoResident) {
      return 'Giới hạn quyền thanh toán dành cho Người ở cùng';
    }
    if (accessState === 'ALREADY_PAID') {
      return 'Hóa đơn không còn công nợ cần thanh toán';
    }
    if (accessState === 'PENDING_FULL_CONFIRMATION') {
      return 'Khoản thanh toán đang chờ chủ trọ đối soát';
    }
    return 'Hóa đơn đã hủy — không phát sinh thanh toán';
  };

  const getDescription = (): string => {
    if (isCoResident) {
      return `Theo quy định phân quyền trên hợp đồng thuê, chỉ Chủ hợp đồng (${invoice.primaryTenantName}) mới đại diện thực hiện chuyển khoản và gửi đối soát tài chính cho hóa đơn ${invoice.invoiceCode} (${periodLabel}).`;
    }
    if (accessState === 'ALREADY_PAID') {
      const doneText = invoice.completedDate
        ? ` vào ngày ${invoice.completedDate}`
        : '';
      return `Hóa đơn ${invoice.invoiceCode} (${periodLabel}) đã được chủ trọ xác nhận thanh toán đầy đủ${doneText}. Bạn có thể xem lại bảng kê chi tiết hoặc tra cứu lịch sử thanh toán.`;
    }
    if (accessState === 'PENDING_FULL_CONFIRMATION') {
      return `Hóa đơn ${invoice.invoiceCode} hiện đang có thông tin chuyển khoản (${formatCurrency(invoice.pendingProofAmount)}) chờ chủ trọ ${invoice.landlord.name} kiểm tra tài khoản và xác nhận trên hệ thống.`;
    }
    return `Hóa đơn ${invoice.invoiceCode} (${periodLabel}) đã được hủy trên hệ thống nên không còn số dư cần chuyển khoản.`;
  };

  return (
    <section
      aria-labelledby="payment-guard-heading"
      className="max-w-xl mx-auto my-8 bg-surface-card border border-brand-200 rounded-md p-6 sm:p-8 text-center flex flex-col items-center gap-4 shadow-soft-xs"
    >
      <div
        aria-hidden="true"
        className={`size-12 rounded-pill flex items-center justify-center ${
          isPositiveSettled
            ? 'bg-secondary-50 text-secondary-700 border border-success-border'
            : 'bg-warning-soft text-warning-text border border-warning-border'
        }`}
      >
        {isPositiveSettled ? (
          <CheckIcon className="size-6" />
        ) : (
          <AlertCircleIcon className="size-6" />
        )}
      </div>

      <div className="space-y-2">
        <h2
          id="payment-guard-heading"
          className="font-heading text-lg sm:text-xl font-bold text-text-primary"
        >
          {getHeading()}
        </h2>
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
          {getDescription()}
        </p>
      </div>

      <div className="w-full pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onBackToDetail}
          className="w-full sm:w-auto"
        >
          Quay lại chi tiết hóa đơn
        </Button>

        {accessState === 'ALREADY_PAID' || accessState === 'PENDING_FULL_CONFIRMATION' ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenPaymentHistory}
            className="w-full sm:w-auto"
          >
            Xem lịch sử thanh toán
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackToList}
            className="w-full sm:w-auto"
          >
            Danh sách hóa đơn
          </Button>
        )}
      </div>
    </section>
  );
};

export default InvoicePaymentGuardState;

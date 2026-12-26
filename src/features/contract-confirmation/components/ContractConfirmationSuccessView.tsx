import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { CheckCircle2Icon, InfoIcon } from '@/components/ui/icons';

import type { ContractConfirmationSuccessViewProps } from '../types';

export const ContractConfirmationSuccessView: React.FC<ContractConfirmationSuccessViewProps> = ({
  result,
  contract,
  onReviewReadOnly,
}) => {
  const isAccepted = result.kind === 'ACCEPTED';
  const depositPaymentPath = `${ROUTES.ROOM_DEPOSIT_PAYMENT.replace(':id', encodeURIComponent(contract.room.id))}?contractId=${encodeURIComponent(contract.id)}`;
  const contractDetailPath = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', contract.id);

  return (
    <section
      aria-live="polite"
      className="max-w-2xl mx-auto bg-surface-card border border-border-subtle rounded-xl p-6 sm:p-8 shadow-soft-sm flex flex-col items-center text-center gap-5"
    >
      <div
        className={`w-14 h-14 rounded-pill flex items-center justify-center ${
          isAccepted ? 'bg-secondary-50 text-secondary-600' : 'bg-warning-soft text-warning-text'
        }`}
      >
        <span aria-hidden="true">
          {isAccepted ? (
            <CheckCircle2Icon className="w-7 h-7" />
          ) : (
            <InfoIcon className="w-7 h-7" />
          )}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl sm:text-2xl font-heading font-bold text-text-primary">
          {isAccepted
            ? 'Đã xác nhận thông tin hợp đồng'
            : 'Đã gửi yêu cầu chỉnh sửa hợp đồng'}
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed">{result.data.message}</p>
      </div>

      <dl className="w-full bg-canvas border border-border-subtle rounded-lg p-4 flex flex-col divide-y divide-border-subtle/70 text-sm text-left">
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Mã hợp đồng</dt>
          <dd className="font-semibold text-text-primary">{contract.contractCode}</dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Phòng thuê</dt>
          <dd className="font-semibold text-text-primary text-right">{contract.room.title}</dd>
        </div>
        {isAccepted ? (
          result.data.nextStatus !== 'DEPOSIT_CONFIRMED' &&
          contract.leaseSummary.depositAmount > 0 ? (
            <div className="py-2 flex items-center justify-between gap-3">
              <dt className="text-text-muted">Khoản tiền cọc cần hoàn tất</dt>
              <dd className="font-bold text-brand-500">
                {formatCurrency(contract.leaseSummary.depositAmount)} (Hạn{' '}
                {result.data.depositDeadlineHours} giờ)
              </dd>
            </div>
          ) : (
            <div className="py-2 flex items-center justify-between gap-3">
              <dt className="text-text-muted">Trạng thái đặt cọc</dt>
              <dd className="font-semibold text-secondary-700">Không cần nộp thêm tiền cọc</dd>
            </div>
          )
        ) : (
          <div className="py-2 flex flex-col gap-1">
            <dt className="text-text-muted">Nội dung phản hồi đã gửi</dt>
            <dd className="font-medium text-text-primary">{result.data.submittedNote}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
        {isAccepted && contract.leaseSummary.depositAmount > 0 ? (
          <Link
            to={depositPaymentPath}
            className="h-10 px-5 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Tiến hành thanh toán tiền cọc
          </Link>
        ) : (
          <Link
            to={contractDetailPath}
            className="h-10 px-5 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Về chi tiết hợp đồng
          </Link>
        )}

        <Button type="button" variant="outline" size="md" onClick={onReviewReadOnly}>
          Xem lại thông tin hợp đồng
        </Button>
      </div>
    </section>
  );
};

export default ContractConfirmationSuccessView;

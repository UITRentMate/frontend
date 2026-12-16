import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { CheckCircle2Icon } from '@/components/ui/icons';

import type { ContractTerminationSuccessViewProps } from '../types';

export const ContractTerminationSuccessView: React.FC<ContractTerminationSuccessViewProps> = ({
  notice,
  contract,
  onReviewContract,
}) => {
  const contractDetailPath = contract.id
    ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(contract.id))
    : ROUTES.CONTRACTS;

  return (
    <section
      aria-live="polite"
      className="max-w-2xl mx-auto bg-surface-card border border-border-subtle rounded-xl p-6 sm:p-8 shadow-soft-sm flex flex-col items-center text-center gap-5"
    >
      <div className="w-14 h-14 rounded-pill bg-secondary-50 text-secondary-600 flex items-center justify-center">
        <span aria-hidden="true">
          <CheckCircle2Icon className="w-7 h-7" />
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center px-3 py-0.5 rounded-pill border bg-settled-soft border-settled-border text-settled-text text-xs font-semibold">
            Đã gửi thông báo trả phòng
          </span>
          {notice.isShortNotice && (
            <span className="inline-flex items-center px-3 py-0.5 rounded-pill border bg-warning-soft border-warning-border text-warning-text text-xs font-semibold">
              Báo trước dưới {contract.minimumNoticeDays} ngày
            </span>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-heading font-bold text-text-primary pt-1">
          Đã ghi nhận yêu cầu trả phòng
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          Thông báo trả phòng cho hợp đồng <strong>{contract.contractCode}</strong> đã được gửi tới
          chủ trọ <strong>{contract.landlord.name}</strong> để lên lịch kiểm tra bàn giao và lập
          bảng quyết toán cọc.
        </p>
      </div>

      <dl className="w-full bg-canvas border border-border-subtle rounded-lg p-4 flex flex-col divide-y divide-border-subtle/70 text-sm text-left">
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Mã hợp đồng</dt>
          <dd className="font-semibold text-text-primary">{contract.contractCode}</dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Ngày dự kiến trả phòng</dt>
          <dd className="font-bold text-brand-500">{notice.plannedMoveout}</dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Lý do ghi nhận</dt>
          <dd className="font-medium text-text-primary">
            {notice.reasonLabel ?? 'Không chọn lý do cụ thể'}
          </dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Tiền cọc chờ đối soát</dt>
          <dd className="font-semibold text-text-primary">
            {formatCurrency(contract.depositAmount)}
          </dd>
        </div>
        {notice.note && (
          <div className="py-2 flex flex-col gap-1">
            <dt className="text-text-muted">Lời nhắn trao đổi</dt>
            <dd className="font-medium text-text-primary">{notice.note}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
        <Link
          to={contractDetailPath}
          className="h-10 px-5 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Về chi tiết hợp đồng
        </Link>

        <Button type="button" variant="outline" size="md" onClick={onReviewContract}>
          Xem thông tin hợp đồng hiện tại
        </Button>
      </div>
    </section>
  );
};

export default ContractTerminationSuccessView;

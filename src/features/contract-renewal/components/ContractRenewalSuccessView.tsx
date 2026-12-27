import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import { CheckCircle2Icon, InfoIcon } from '@/components/ui/icons';

import type { ContractRenewalSuccessViewProps } from '../types';

export const ContractRenewalSuccessView: React.FC<ContractRenewalSuccessViewProps> = ({
  renewal,
  contract,
  newContractId,
  isCancelling,
  canCancel,
  canRespond = false,
  isResponding = false,
  proposedByOtherParty = false,
  onRespondRenewal,
  onReviewContract,
  onCancelRenewal,
}) => {
  const isAccepted = renewal.status === 'ACCEPTED';
  const contractDetailPath = contract.id
    ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(contract.id))
    : ROUTES.CONTRACTS;
  const newContractDetailPath = newContractId
    ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(newContractId))
    : null;

  return (
    <section
      aria-live="polite"
      className="max-w-2xl mx-auto bg-surface-card border border-border-subtle rounded-xl p-6 sm:p-8 shadow-soft-sm flex flex-col items-center text-center gap-5"
    >
      <div
        className={`w-14 h-14 rounded-pill flex items-center justify-center ${
          isAccepted ? 'bg-secondary-50 text-secondary-600' : 'bg-brand-50 text-brand-500'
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
        <span
          className={`mx-auto inline-flex items-center px-3 py-0.5 rounded-pill border text-xs font-semibold ${
            isAccepted
              ? 'bg-secondary-50 border-secondary-200 text-secondary-700'
              : 'bg-warning-soft border-warning-border text-warning-text'
          }`}
        >
          {isAccepted
            ? 'Gia hạn thành công'
            : proposedByOtherParty
              ? 'Chủ trọ đề xuất gia hạn'
              : 'Đang chờ chủ trọ duyệt'}
        </span>
        <h2 className="text-xl sm:text-2xl font-heading font-bold text-text-primary pt-1">
          {isAccepted
            ? 'Hợp đồng đã được gia hạn thành công'
            : proposedByOtherParty
              ? 'Bạn nhận được đề xuất gia hạn từ chủ trọ'
              : 'Đã gửi đề nghị gia hạn hợp đồng'}
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          {isAccepted
            ? `Đề nghị gia hạn đã được chấp thuận. Tiền cọc bảo lưu được chuyển tiếp tự động sang kỳ hợp đồng mới.`
            : proposedByOtherParty
              ? `Chủ trọ ${contract.landlord.name} đã gửi đề xuất gia hạn hợp đồng ${contract.contractCode}. Vui lòng kiểm tra và phản hồi.`
              : `Đề nghị gia hạn hợp đồng ${contract.contractCode} đã được gửi tới chủ trọ ${contract.landlord.name}. Hệ thống sẽ thông báo ngay khi có phản hồi.`}
        </p>
      </div>

      <dl className="w-full bg-canvas border border-border-subtle rounded-lg p-4 flex flex-col divide-y divide-border-subtle/70 text-sm text-left">
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Mã hợp đồng</dt>
          <dd className="font-semibold text-text-primary">{contract.contractCode}</dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Ngày kết thúc đề nghị</dt>
          <dd className="font-bold text-brand-500">{renewal.proposedEndDate}</dd>
        </div>
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Thời gian gia hạn dự kiến</dt>
          <dd className="font-semibold text-text-primary">{renewal.estimatedDurationLabel}</dd>
        </div>
        {renewal.proposedRent !== undefined && renewal.proposedRent !== null && (
          <div className="py-2 flex items-center justify-between gap-3">
            <dt className="text-text-muted">Giá thuê đề xuất</dt>
            <dd className="font-semibold text-brand-600 tabular-nums">
              {formatCurrency(Number(renewal.proposedRent))} / tháng
            </dd>
          </div>
        )}
        <div className="py-2 flex items-center justify-between gap-3">
          <dt className="text-text-muted">Tiền cọc chuyển tiếp</dt>
          <dd className="font-semibold text-secondary-700">
            {formatCurrency(contract.depositAmount)} (Giữ nguyên)
          </dd>
        </div>
        {renewal.note && (
          <div className="py-2 flex flex-col gap-1">
            <dt className="text-text-muted">
              {proposedByOtherParty ? 'Ghi chú từ chủ trọ' : 'Ghi chú đề xuất'}
            </dt>
            <dd className="font-medium text-text-primary">{renewal.note}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
        {newContractDetailPath && (
          <Link
            to={newContractDetailPath}
            className="h-10 px-5 rounded-sm bg-secondary-600 hover:bg-secondary-700 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-600"
          >
            Xem hợp đồng mới
          </Link>
        )}
        <Link
          to={contractDetailPath}
          className="h-10 px-5 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          Về chi tiết hợp đồng
        </Link>

        <Button type="button" variant="outline" size="md" onClick={onReviewContract}>
          Xem thông tin hợp đồng gốc
        </Button>

        {canRespond && onRespondRenewal && (
          <>
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isResponding}
              onClick={() => onRespondRenewal('REJECTED')}
              className="border-danger-border text-danger hover:bg-danger-soft"
            >
              Từ chối đề xuất
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              isLoading={isResponding}
              disabled={isResponding}
              onClick={() => onRespondRenewal('ACCEPTED')}
              className="bg-secondary-600 hover:bg-secondary-700 text-white"
            >
              Chấp thuận gia hạn
            </Button>
          </>
        )}

        {canCancel && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            isLoading={isCancelling}
            disabled={isCancelling}
            onClick={onCancelRenewal}
            className="text-danger hover:bg-danger-soft"
          >
            Hủy yêu cầu gia hạn
          </Button>
        )}
      </div>
    </section>
  );
};

export default ContractRenewalSuccessView;

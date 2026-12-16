import React from 'react';

import contractVerifiedSealSvg from '@/assets/contract-renewal/contract-verified-seal.svg';
import { formatCurrency } from '@/utils';

import { CONTRACT_RENEWAL_STATUS_LABELS } from '../constants';
import type { CurrentContractSummaryCardProps } from '../types';

export const CurrentContractSummaryCard: React.FC<CurrentContractSummaryCardProps> = ({
  contract,
  resolvedTenantName,
}) => {
  const statusLabel = CONTRACT_RENEWAL_STATUS_LABELS[contract.status];
  const isActive = contract.status === 'ACTIVE';

  return (
    <section
      aria-labelledby="current-contract-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="current-contract-heading" className="text-base font-semibold text-text-primary">
          Thông tin hợp đồng hiện tại
        </h2>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-sm border text-xs font-semibold ${
            isActive
              ? 'bg-secondary-50 border-secondary-200 text-secondary-700'
              : 'bg-surface-muted border-border-subtle text-text-secondary'
          }`}
        >
          {statusLabel}
        </span>
      </div>

      <p className="text-xs text-text-secondary leading-relaxed">
        Dữ liệu pháp lý được trích xuất từ bản hợp đồng gốc và không thể chỉnh sửa tại màn hình
        này.
      </p>

      <dl className="flex flex-col divide-y divide-border-subtle/70 text-xs sm:text-sm">
        <div className="py-3 flex items-start justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Mã hợp đồng</dt>
          <dd className="text-xs font-semibold text-text-primary text-right">
            {contract.contractCode}
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Phòng thuê</dt>
          <dd className="text-xs font-semibold text-text-primary text-right">
            {contract.room.title}
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Địa chỉ</dt>
          <dd className="text-xs sm:text-sm font-medium text-text-primary text-right max-w-xs">
            {contract.room.address}
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Chủ hợp đồng</dt>
          <dd className="text-right">
            <span className="text-xs sm:text-sm font-medium text-text-primary">
              {resolvedTenantName}{' '}
            </span>
            <span className="text-xs text-text-muted">(Chủ hợp đồng)</span>
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Chủ trọ</dt>
          <dd className="text-xs font-semibold text-text-primary text-right">
            {contract.landlord.name}
          </dd>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Thời hạn hiện tại</dt>
          <dd className="text-right">
            <span className="text-xs sm:text-sm font-medium text-text-primary">
              {contract.startDate} – {contract.endDate}{' '}
            </span>
            <span className="text-xs text-text-muted">({contract.durationMonths} tháng)</span>
          </dd>
        </div>

        <div className="py-3 flex items-center justify-between gap-3">
          <dt className="text-xs text-text-secondary shrink-0">Tiền thuê cơ bản</dt>
          <dd className="text-base font-bold text-brand-500 text-right">
            {formatCurrency(contract.monthlyRent)} / tháng
          </dd>
        </div>

        <div className="py-3 flex flex-col gap-1">
          <div className="flex items-start justify-between gap-3">
            <dt className="text-xs text-text-secondary shrink-0">Tiền cọc bảo lưu</dt>
            <dd className="text-xs font-semibold text-text-primary text-right">
              {formatCurrency(contract.depositAmount)}
            </dd>
          </div>
          <p className="text-xs italic text-text-muted">Tự động chuyển tiếp sang kỳ gia hạn</p>
        </div>
      </dl>

      <div className="bg-brand-50/70 rounded-sm p-3 flex items-start gap-2.5">
        <img src={contractVerifiedSealSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
        <p className="text-xs text-text-secondary leading-relaxed">
          Hợp đồng văn bản giấy ký ngày {contract.paperSignedDate || 'Đang cập nhật'}, được lưu trữ và theo dõi đối
          soát trên RentMate.
        </p>
      </div>
    </section>
  );
};

export default CurrentContractSummaryCard;

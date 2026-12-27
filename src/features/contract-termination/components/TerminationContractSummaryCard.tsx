import React from 'react';

import contractDocNoteSvg from '@/assets/contract-termination/contract-doc-note.svg';
import sectionContractDocSvg from '@/assets/contract-termination/section-contract-doc.svg';
import { formatCurrency } from '@/utils';

import { CONTRACT_TERMINATION_STATUS_LABELS } from '../constants';
import type { TerminationContractSummaryCardProps } from '../types';

export const TerminationContractSummaryCard: React.FC<TerminationContractSummaryCardProps> = ({
  contract,
  resolvedTenantName,
}) => {
  const statusLabel = CONTRACT_TERMINATION_STATUS_LABELS[contract.status];
  const isActive = contract.status === 'ACTIVE';

  return (
    <section
      aria-labelledby="termination-current-contract-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img src={sectionContractDocSvg} alt="" aria-hidden="true" className="shrink-0" />
          <h2
            id="termination-current-contract-heading"
            className="text-base font-semibold text-text-primary"
          >
            Thông tin hợp đồng hiện tại
          </h2>
        </div>

        <span
          className={`inline-flex items-center px-3 py-1 rounded-pill border text-xs font-medium ${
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

      <dl className="flex flex-col divide-y divide-brand-200/40 text-xs sm:text-sm">
        <div className="py-2.5 flex items-center justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Mã hợp đồng:</dt>
          <dd className="text-base font-semibold text-brand-500 text-right">
            {contract.contractCode}
          </dd>
        </div>

        <div className="py-2.5 flex items-start justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Phòng thuê:</dt>
          <dd className="text-sm font-semibold text-text-primary text-right">
            {contract.room.title}
          </dd>
        </div>

        <div className="py-2.5 flex items-start justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Địa chỉ:</dt>
          <dd className="text-xs text-text-secondary text-right max-w-xs leading-relaxed">
            {contract.room.address}
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Chủ hợp đồng:</dt>
          <dd className="text-sm font-medium text-text-primary text-right">
            <span>{resolvedTenantName} </span>
            <span className="text-text-secondary">(Chủ hợp đồng)</span>
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Chủ trọ:</dt>
          <dd className="text-sm font-medium text-text-primary text-right">
            {contract.landlord.name}
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Thời hạn hiện tại:</dt>
          <dd className="text-sm font-medium text-text-primary text-right">
            <span>
              {contract.startDate} – {contract.endDate}{' '}
            </span>
            <span className="text-text-secondary">({contract.durationMonths} tháng)</span>
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Tiền thuê cơ bản:</dt>
          <dd className="text-sm font-semibold text-brand-500 text-right">
            {formatCurrency(contract.monthlyRent)} / tháng
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3">
          <dt className="text-xs font-semibold text-text-secondary shrink-0">Tiền cọc bảo lưu:</dt>
          <dd className="text-sm font-semibold text-text-primary text-right">
            {formatCurrency(contract.depositAmount)}
          </dd>
        </div>
      </dl>

      <div className="bg-canvas rounded-sm p-3 flex items-start gap-2">
        <img src={contractDocNoteSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
        <p className="text-xs text-text-secondary leading-relaxed">
          Hợp đồng văn bản giấy ký ngày {contract.paperSignedDate || 'Đang cập nhật'}, được lưu trữ và theo dõi đối
          soát trên RentMate.
        </p>
      </div>
    </section>
  );
};

export default TerminationContractSummaryCard;

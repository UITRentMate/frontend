import React from 'react';

import actionNoteSvg from '@/assets/contract-detail/action-note.svg';
import actionRenewSvg from '@/assets/contract-detail/action-renew.svg';
import actionTerminateSvg from '@/assets/contract-detail/action-terminate.svg';
import contractActionsSvg from '@/assets/contract-detail/contract-actions.svg';

import {
  canConfirmPendingContract,
  canMutateContractLifecycle,
  canRequestContractTermination,
} from '../utils/validation';
import type { ContractActionsCardProps } from '../types';

export const ContractActionsCard: React.FC<ContractActionsCardProps> = ({
  contract,
  onRequestRenewal,
  onRequestTermination,
  onConfirmContractInfo,
}) => {
  const canMutateLifecycle = canMutateContractLifecycle(contract.viewerRole, contract.status);
  const canTerminate = canRequestContractTermination(contract.viewerRole, contract.status);
  const canConfirmInfo = canConfirmPendingContract(contract.viewerRole, contract.status);
  const isCoResident = contract.viewerRole === 'CO_RESIDENT';

  return (
    <section
      aria-labelledby="contract-actions-heading"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="border-b border-border-subtle pb-3 flex items-center gap-2">
        <img src={contractActionsSvg} alt="" aria-hidden="true" className="shrink-0" />
        <h2 id="contract-actions-heading" className="text-base font-semibold text-text-primary">
          Thao tác hợp đồng
        </h2>
      </div>

      {isCoResident && (
        <div
          role="status"
          className="bg-surface-muted/60 border border-border-subtle rounded-sm p-3 text-xs text-text-secondary leading-relaxed"
        >
          Bạn đang truy cập với vai trò <strong>Người ở cùng (Chỉ xem)</strong>. Chỉ chủ hợp đồng
          chính mới có quyền gửi yêu cầu gia hạn hoặc thanh lý hợp đồng.
        </div>
      )}

      {contract.viewerRole === 'LANDLORD' && (
        <div
          role="status"
          className="bg-surface-muted/60 border border-border-subtle rounded-sm p-3 text-xs text-text-secondary leading-relaxed"
        >
          Bạn đang xem với vai trò <strong>Chủ trọ</strong>. Các thao tác trên trang này dành
          cho chủ hợp đồng chính. Quyền gửi yêu cầu gia hạn, trả phòng và xác nhận thông tin
          không áp dụng cho vai trò của bạn tại đây.
        </div>
      )}

      {canConfirmInfo && (
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={onConfirmContractInfo}
            className="w-full h-11 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-5 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <span>Xác nhận thông tin hợp đồng</span>
          </button>
          <p className="text-xs text-text-muted pl-1">
            Kiểm tra điều khoản bản nháp trước khi chuyển sang bước thanh toán tiền cọc.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            disabled={!canMutateLifecycle}
            onClick={onRequestRenewal}
            className="w-full h-11 rounded-sm bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <span>Yêu cầu gia hạn hợp đồng</span>
            <img src={actionRenewSvg} alt="" aria-hidden="true" className="shrink-0" />
          </button>
          <p className="text-xs text-text-muted pl-1">
            Có thể gửi yêu cầu khi hợp đồng còn {contract.renewalWindowDays} ngày.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            disabled={!canTerminate}
            onClick={onRequestTermination}
            className="w-full h-11 rounded-sm bg-surface-card hover:bg-brand-50 disabled:opacity-50 disabled:cursor-not-allowed border border-border-subtle text-text-primary text-sm font-semibold px-5 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img src={actionTerminateSvg} alt="" aria-hidden="true" className="shrink-0" />
            <span>Yêu cầu trả phòng / Thanh lý</span>
          </button>
          <p className="text-xs text-text-muted pl-1 leading-relaxed">
            Cần gửi yêu cầu trước ngày trả phòng ít nhất {contract.terminationNoticeDays} ngày.
          </p>
        </div>
      </div>

      <div className="pt-1">
        <div className="bg-canvas border border-border-subtle rounded-sm p-3.5 flex items-start gap-2.5">
          <img src={actionNoteSvg} alt="" aria-hidden="true" className="shrink-0 mt-0.5" />
          <p className="text-xs text-text-secondary leading-relaxed">
            Mọi yêu cầu gia hạn hoặc trả phòng sẽ được gửi trực tiếp đến chủ trọ để đối soát và thỏa
            thuận văn bản theo quy định.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ContractActionsCard;

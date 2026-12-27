import React from 'react';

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
      className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 flex flex-col gap-3.5"
    >
      <h2
        id="contract-actions-heading"
        className="text-base font-bold tracking-tight text-ink"
      >
        Thao tác
      </h2>

      {isCoResident && (
        <p role="status" className="text-xs text-muted leading-relaxed">
          Bạn đang ở vai trò người ở cùng (chỉ xem). Chỉ chủ hợp đồng chính mới gửi được yêu cầu gia hạn hoặc trả phòng.
        </p>
      )}

      {contract.viewerRole === 'LANDLORD' && (
        <p role="status" className="text-xs text-muted leading-relaxed">
          Bạn đang xem với vai trò chủ trọ. Các thao tác này chỉ dành cho chủ hợp đồng chính.
        </p>
      )}

      {canConfirmInfo && (
        <div className="space-y-1">
          <button
            type="button"
            onClick={onConfirmContractInfo}
            className="w-full min-h-10 rounded-lg bg-brand hover:bg-[#14229c] text-white text-sm font-semibold px-4 transition cursor-pointer"
          >
            Xác nhận thông tin hợp đồng
          </button>
          <p className="text-xs text-muted">
            Kiểm tra điều khoản trước khi chuyển sang đặt cọc.
          </p>
        </div>
      )}

      <div className="space-y-1">
        <button
          type="button"
          disabled={!canMutateLifecycle}
          onClick={onRequestRenewal}
          className="w-full min-h-10 rounded-lg bg-brand hover:bg-[#14229c] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 transition cursor-pointer"
        >
          Yêu cầu gia hạn hợp đồng
        </button>
        <p className="text-xs text-muted">
          Gửi khi hợp đồng còn {contract.renewalWindowDays} ngày.
        </p>
      </div>

      <div className="space-y-1">
        <button
          type="button"
          disabled={!canTerminate}
          onClick={onRequestTermination}
          className="w-full min-h-10 rounded-lg border border-zinc-300 bg-white hover:border-brand hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed text-ink text-sm font-semibold px-4 transition cursor-pointer"
        >
          {contract.status === 'LIQUIDATING' || contract.status === 'TERMINATED'
            ? 'Xem thanh lý hợp đồng'
            : 'Yêu cầu trả phòng'}
        </button>
        <p className="text-xs text-muted">
          {contract.status === 'LIQUIDATING' || contract.status === 'TERMINATED'
            ? 'Theo dõi biên bản quyết toán và hoàn cọc.'
            : `Báo trước ít nhất ${contract.terminationNoticeDays} ngày.`}
        </p>
      </div>
    </section>
  );
};

export default ContractActionsCard;

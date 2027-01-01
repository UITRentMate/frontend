import React from 'react';
import { BellRing, CheckCircle2, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { getDepositReceiptStatusLabelVi } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { formatCurrency } from '@/utils';

import type { ContractDepositReceiptsSectionProps } from '../types';

export const ContractDepositReceiptsSection: React.FC<ContractDepositReceiptsSectionProps> = ({
  contract,
  isPending,
  activeAction,
  rejectReceiptId,
  rejectReason,
  onSelectRejectReceipt,
  onCancelReject,
  onRejectReasonChange,
  onSubmitReject,
  onConfirmReceipt,
  onSendReminder,
}) => {
  const pendingReceipt = contract.depositReceipts.find((r) => r.status === 'PENDING') ?? null;

  return (
    <section className="rounded-[12px] border border-border-subtle bg-white p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-text-primary">
          Lịch sử biên nhận tiền đặt cọc
        </h3>
        {contract.status === 'AWAITING_DEPOSIT' && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => onSendReminder(contract.id)}
          >
            <BellRing className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Gửi nhắc đóng cọc
          </Button>
        )}
      </div>

      {contract.depositReceipts.length === 0 ? (
        <p className="text-text-muted">Chưa có biên nhận chuyển khoản nào.</p>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {contract.depositReceipts.map((receipt) => (
            <li
              key={receipt.id}
              className="py-2.5 flex flex-wrap items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="font-bold text-text-primary tabular-nums">
                  {formatCurrency(Number(receipt.amount))}
                </p>
                <p className="text-[11px] text-text-muted">
                  Gửi lúc: {new Date(receipt.submittedAt).toLocaleString('vi-VN')}
                </p>
                {receipt.rejectionReason && (
                  <p className="text-[11px] font-medium text-danger">
                    Lý do từ chối: {receipt.rejectionReason}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-semibold">
                  {getDepositReceiptStatusLabelVi(receipt.status)}
                </span>
                <a
                  href={receipt.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-500 hover:underline"
                >
                  Xem ảnh biên nhận
                </a>
                {contract.status === 'AWAITING_DEPOSIT' && receipt.status === 'PENDING' && (
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={isPending}
                      onClick={() => onConfirmReceipt(receipt.id, contract.id)}
                      className="bg-secondary-500 hover:bg-secondary-600"
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Xác nhận cọc
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => onSelectRejectReceipt(receipt.id)}
                      className="border-danger-border! text-danger hover:bg-danger-soft"
                    >
                      <XCircle className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Từ chối
                    </Button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {rejectReceiptId && pendingReceipt && (
        <form
          onSubmit={onSubmitReject}
          className="rounded-xl border border-warning-border bg-warning-soft p-3 space-y-2"
          noValidate
        >
          <label
            htmlFor="lc-reject-receipt-reason"
            className="block font-semibold text-warning-text"
          >
            Lý do từ chối biên nhận (10–1000 ký tự)
          </label>
          <textarea
            id="lc-reject-receipt-reason"
            rows={2}
            value={rejectReason}
            onChange={(event) => onRejectReasonChange(event.target.value)}
            className="w-full rounded-lg border border-warning-border bg-white px-3 py-2 text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onCancelReject}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={activeAction === 'reject-receipt'}
              disabled={isPending}
            >
              Xác nhận từ chối
            </Button>
          </div>
        </form>
      )}
    </section>
  );
};

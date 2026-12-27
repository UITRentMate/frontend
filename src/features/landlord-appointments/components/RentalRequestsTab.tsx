import { EmptyState } from '@/components/ui';

import type { RentalRequestsTabProps } from '../types';
import { padTwoDigits } from '../utils/helpers';
import { DepositHoldCard } from './DepositHoldCard';
import { RentalRequestCard } from './RentalRequestCard';

export function RentalRequestsTab({
  requests,
  depositHolds,
  showClosedHistory,
  pendingActionsByTarget,
  onApproveRequest,
  onOpenRejectRequest,
  onMessageApplicant,
  onOpenAttachments,
  onSendDepositReminder,
  onConfirmDepositPayment,
  onOpenRejectReceipt,
  onOpenCancelDeposit,
  onActivateContract,
  onClearFilters,
}: RentalRequestsTabProps) {
  const pendingCount = requests.filter((item) => item.status === 'pending').length;
  const activeHoldCount = depositHolds.filter(
    (item) => item.paymentStatus === 'awaiting_payment' || item.paymentStatus === 'paid',
  ).length;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <section className="flex flex-col gap-3 lg:col-span-7">
        <header className="flex flex-wrap items-center gap-2 px-1">
          <span className="size-2.5 rounded-pill bg-brand-500" aria-hidden="true" />
          <h2 className="font-heading text-[18px]/[26px] font-semibold tracking-[-0.45px] text-text-primary">
            Yêu cầu thuê mới nộp (Chờ chủ trọ thẩm duyệt)
          </h2>
          <span className="rounded-pill bg-brand-50 px-2.5 py-0.5 text-[11px]/[14px] font-bold tracking-[0.44px] text-brand-500">
            {padTwoDigits(showClosedHistory ? requests.length : pendingCount)} yêu cầu{' '}
            {showClosedHistory ? 'hiển thị' : 'mới'}
          </span>
        </header>

        {requests.length > 0 ? (
          <div className="flex flex-col gap-4">
            {requests.map((request) => {
              const targetAction = pendingActionsByTarget[request.id];
              const isCardPending = Boolean(targetAction);
              return (
                <RentalRequestCard
                  key={request.id}
                  request={request}
                  isPending={isCardPending}
                  isApproving={targetAction === 'approve-request'}
                  onApprove={onApproveRequest}
                  onOpenReject={onOpenRejectRequest}
                  onMessageApplicant={onMessageApplicant}
                  onOpenAttachments={onOpenAttachments}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Chưa có yêu cầu thuê phù hợp"
            description="Thử xóa bộ lọc hiện tại hoặc bật Lịch sử đã đóng để xem các yêu cầu đã xử lý."
            actionLabel="Xóa bộ lọc"
            onAction={onClearFilters}
          />
        )}
      </section>

      <section className="flex flex-col gap-3 lg:col-span-5">
        <header className="flex flex-wrap items-center gap-2 px-1">
          <span className="size-2.5 rounded-pill bg-warning" aria-hidden="true" />
          <h2 className="font-heading text-[18px]/[26px] font-semibold tracking-[-0.45px] text-text-primary">
            Tiến trình giữ chỗ &amp; Nộp cọc
          </h2>
          <span className="rounded-pill bg-warning-soft px-2.5 py-0.5 text-[11px]/[14px] font-bold tracking-[0.44px] text-warning">
            {padTwoDigits(activeHoldCount)} đang giữ chỗ
          </span>
        </header>

        {depositHolds.length > 0 ? (
          <div className="flex flex-col gap-4">
            {depositHolds.map((hold) => {
              const targetAction = pendingActionsByTarget[hold.id];
              const isHoldPending = Boolean(targetAction);
              return (
                <DepositHoldCard
                  key={hold.id}
                  hold={hold}
                  isPending={isHoldPending}
                  isActivating={targetAction === 'activate-contract'}
                  isReminding={targetAction === 'send-deposit-reminder'}
                  onSendReminder={onSendDepositReminder}
                  onConfirmPayment={onConfirmDepositPayment}
                  onOpenRejectReceipt={onOpenRejectReceipt}
                  onOpenCancelHold={onOpenCancelDeposit}
                  onActivateContract={onActivateContract}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="Không có phòng nào đang giữ chỗ"
            description="Khi bạn phê duyệt yêu cầu thuê, tiến trình giữ chỗ 48h và nộp cọc 72h sẽ tự động xuất hiện tại đây."
            actionLabel="Xóa bộ lọc"
            onAction={onClearFilters}
          />
        )}
      </section>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

import { landlordAppointmentAssets } from '@/assets/landlord-appointments';
import { Button } from '@/components/ui';

import type { DepositHoldCardProps } from '../types';
import {
  clampPercentage,
  formatMoneyVnd,
  getDepositHoldActionsState,
} from '../utils/helpers';

export function DepositHoldCard({
  hold,
  isPending,
  isActivating,
  isReminding = false,
  onSendReminder,
  onConfirmPayment,
  onOpenRejectReceipt,
  onOpenCancelHold,
  onActivateContract,
}: DepositHoldCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const isPaid = hold.paymentStatus === 'paid';
  const isActivated = hold.paymentStatus === 'contract_activated';
  const isCancelled = hold.paymentStatus === 'cancelled';
  const actions = getDepositHoldActionsState(hold);
  const clampedProgress = clampPercentage(hold.progressPercent);
  const statusBadgeLabel = isActivated
    ? 'Đã kích hoạt HĐ'
    : isPaid
      ? 'Đã xác nhận tiền cọc'
      : isCancelled
        ? 'Đã hủy giữ chỗ'
        : hold.contractStatus === 'DRAFT'
          ? 'Đang soạn nháp (48h)'
          : hold.contractStatus === 'PENDING_TENANT_CONFIRMATION'
            ? 'Chờ khách xác nhận (48h)'
            : 'Chờ nộp cọc (72h)';

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        event.target instanceof Node &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <article
      className="relative flex flex-col gap-4 overflow-hidden rounded-[16px] border border-border-subtle
        bg-surface-card p-[21px] pt-7 shadow-soft-xs"
    >
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[6px] ${
          isPaid || isActivated
            ? 'bg-gradient-to-r from-secondary-500 via-secondary-500 to-secondary-200'
            : isCancelled
              ? 'bg-gradient-to-r from-danger via-danger to-danger-border'
              : 'bg-gradient-to-r from-warning via-warning to-warning-border'
        }`}
      />

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-3.5">
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="font-heading text-[18px]/[26px] font-bold tracking-[-0.09px] text-text-primary">
              {hold.roomCode}
            </h3>
            <span className="text-[12px]/[16px] font-medium text-text-muted">
              {hold.floorDetail}
            </span>
          </div>
          <p className="text-[13px]/[18px] text-text-muted">
            Khách giữ chỗ: <strong className="font-bold text-text-primary">{hold.tenantName}</strong>
            {hold.phone && hold.phone !== '—' ? <span> ({hold.phone})</span> : null}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-pill border px-3 py-1 text-[11px]/[14px] font-bold tracking-[0.44px] ${
            isPaid || isActivated
              ? 'border-success-border bg-success-soft text-secondary-600'
              : isCancelled
                ? 'border-danger-border bg-danger-soft text-danger'
                : 'border-warning-border bg-warning-soft text-warning'
          }`}
        >
          <img
            src={landlordAppointmentAssets.lockAmberIcon}
            alt=""
            className="h-[12px] w-[9.5px] shrink-0"
          />
          <span>{statusBadgeLabel}</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-canvas p-3">
        <div>
          <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted uppercase">
            TIỀN CỌC CAM KẾT (1 THÁNG)
          </p>
          <p className="mt-1 font-heading text-[15px]/[22px] font-bold text-text-primary">
            {formatMoneyVnd(hold.depositAmount)}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted uppercase">
            TIỀN THUÊ HÀNG THÁNG
          </p>
          <p className="mt-1 text-[14px]/[20px] font-semibold text-text-muted">
            {formatMoneyVnd(hold.monthlyRent)}/tháng
          </p>
        </div>
      </div>

      <div
        className={`flex flex-col gap-3 rounded-[12px] border border-dashed p-[17px] ${
          isPaid || isActivated
            ? 'border-success-border bg-success-soft/60'
            : isCancelled
              ? 'border-danger-border bg-danger-soft/60'
              : 'border-warning bg-warning-soft/60'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <img
            src={landlordAppointmentAssets.hourglassAmberIcon}
            alt=""
            className="h-[20px] w-[16px] shrink-0"
          />
          <div>
            <p className="text-[11px]/[14px] font-bold tracking-[0.275px] text-text-muted uppercase">
              THỜI GIAN CÒN LẠI NỘP CỌC
            </p>
            <p className="font-heading text-[18px]/[26px] font-bold tracking-[-0.45px] text-text-primary">
              {isActivated
                ? 'Hợp đồng đã kích hoạt'
                : isPaid
                  ? 'Đã hoàn tất giao dịch cọc'
                  : isCancelled
                    ? 'Đã hủy giữ chỗ phòng'
                    : `Còn lại ${hold.remainingHours} giờ ${hold.remainingMinutes} phút`}
            </p>
          </div>
        </div>

        <div>
          <div
            role="progressbar"
            aria-label="Tiến độ thời gian giữ chỗ nộp cọc"
            aria-valuenow={clampedProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full overflow-hidden rounded-pill bg-warning-border/70"
          >
            <div
              className={`h-full rounded-pill transition-all ${
                isPaid || isActivated ? 'bg-success' : isCancelled ? 'bg-danger' : 'bg-warning'
              }`}
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]/[16px]">
            <span className="text-text-muted">{hold.approvedAtLabel}</span>
            <span className="font-semibold text-warning">{hold.expiresAtLabel}</span>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-[12px] border border-border-subtle bg-canvas p-3">
        <img
          src={landlordAppointmentAssets.bankGatewayIcon}
          alt=""
          className="mt-0.5 h-[18.5px] w-[16.5px] shrink-0"
        />
        <div className="flex flex-col gap-2">
          <p className="text-[13px]/[18px] text-text-primary">
            <strong className="font-bold">Cổng thanh toán:</strong> {hold.paymentGatewayNote}
          </p>
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-[11px]/[14px] font-semibold ${
              isPaid || isActivated
                ? 'border-success-border bg-success-soft text-secondary-600'
                : isCancelled
                  ? 'border-danger-border bg-danger-soft text-danger'
                  : 'border-warning-border bg-warning-soft text-warning'
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-pill ${
                isPaid || isActivated ? 'bg-success' : isCancelled ? 'bg-danger' : 'bg-warning'
              }`}
            />
            <span>
              {isActivated
                ? 'Hợp đồng thuê đã được tạo và kích hoạt'
                : isPaid
                  ? 'Đã xác nhận tiền cọc qua ngân hàng'
                  : isCancelled
                    ? hold.cancelReason || 'Đã hủy giữ chỗ'
                    : 'Chờ khách hoàn tất giao dịch ngân hàng'}
            </span>
          </span>
          {hold.reminderCount > 0 && (
            <p className="text-[11px] font-medium text-text-muted">
              Đã gửi {hold.reminderCount} lần nhắc nộp cọc (gần nhất: {hold.lastRemindedAt})
            </p>
          )}
        </div>
      </div>

      <div ref={menuContainerRef} className="relative flex flex-col gap-2 border-t border-border-subtle pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isPending || !actions.canSendReminder}
            onClick={() => onSendReminder(hold.id)}
            className="inline-flex h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5
              rounded-[12px] border border-brand-200 bg-surface-card px-3 text-[12px]/[16px] font-semibold
              tracking-[0.18px] text-text-primary transition hover:bg-brand-50 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed
              disabled:opacity-50"
          >
            <img
              src={landlordAppointmentAssets.bellRemindIcon}
              alt=""
              className="h-[14px] w-[14px] shrink-0"
            />
            <span>{isReminding ? 'Đang gửi nhắc nhở...' : 'Gửi nhắc nhở cọc'}</span>
          </button>

          <button
            type="button"
            aria-label="Tùy chọn xử lý giữ chỗ cọc"
            aria-expanded={menuOpen}
            disabled={
              isPending || (!actions.canReviewPendingReceipt && !actions.canCancelHold)
            }
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex size-[40px] cursor-pointer items-center justify-center rounded-[12px]
              border border-brand-200 bg-surface-card transition hover:bg-brand-50 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed
              disabled:opacity-50"
          >
            <img
              src={landlordAppointmentAssets.moreDotsIcon}
              alt=""
              className="h-[3px] w-[11.5px]"
            />
          </button>
        </div>

        {menuOpen && (actions.canReviewPendingReceipt || actions.canCancelHold) && (
          <div
            className="flex flex-col gap-1 rounded-[12px] border border-border-subtle bg-surface-card p-1.5
              shadow-soft-md"
          >
            {actions.canReviewPendingReceipt && (
              <>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setMenuOpen(false);
                    onConfirmPayment(hold.id);
                  }}
                  className="cursor-pointer rounded-[8px] px-3 py-2 text-left text-xs font-semibold
                    text-secondary-600 hover:bg-success-soft focus-visible:outline-2
                    focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  Xác nhận đã nhận tiền cọc (duyệt biên nhận)
                </button>
                {onOpenRejectReceipt && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenRejectReceipt(hold);
                    }}
                    className="cursor-pointer rounded-[8px] px-3 py-2 text-left text-xs font-semibold
                      text-warning hover:bg-warning-soft focus-visible:outline-2
                      focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                  >
                    Từ chối biên nhận cọc (yêu cầu nộp lại)
                  </button>
                )}
              </>
            )}
            {actions.canCancelHold && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCancelHold(hold);
                }}
                className="cursor-pointer rounded-[8px] px-3 py-2 text-left text-xs font-semibold
                  text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2
                  focus-visible:outline-brand-500"
              >
                Hủy giữ chỗ cọc &amp; mở lại phòng
              </button>
            )}
          </div>
        )}

        {actions.needsHandoverBeforeActivate && (
          <p className="rounded-[8px] border border-warning-border bg-warning-soft/70 px-3 py-2 text-[11px] font-medium text-warning">
            Cần lập biên bản bàn giao E0/W0 tại trang Hợp đồng trước khi kích hoạt.
          </p>
        )}

        <Button
          type="button"
          variant={actions.canActivateContract ? 'primary' : 'secondary'}
          isLoading={isActivating}
          disabled={isPending || !actions.canActivateContract}
          onClick={() => onActivateContract(hold.id)}
          className={`h-[44px] w-full cursor-pointer rounded-[12px] text-[14px]/[20px] font-semibold tracking-[0.14px] ${
            actions.canActivateContract
              ? 'bg-brand-500 text-white'
              : 'bg-brand-100/70 text-text-disabled hover:translate-y-0 hover:bg-brand-100/70'
          }`}
        >
          <img
            src={
              actions.canActivateContract
                ? landlordAppointmentAssets.checkCircleWhiteIcon
                : landlordAppointmentAssets.lockDisabledIcon
            }
            alt=""
            className="mr-2 h-[15.5px] w-[12px] shrink-0"
          />
          <span>
            {isActivated
              ? 'Hợp đồng thuê đã kích hoạt'
              : 'Kích hoạt hợp đồng thuê'}
          </span>
        </Button>
      </div>
    </article>
  );
}

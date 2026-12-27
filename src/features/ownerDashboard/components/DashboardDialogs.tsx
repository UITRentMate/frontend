import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { XIcon } from '@/components/ui/icons';
import { ROUTES } from '@/routes/paths';

import { dashboardSections } from '../constants';
import { currencyFormatter } from '../formatters';
import type { DashboardDialogShellProps, DashboardDialogsProps } from '../types';
import {
  mapRoomStatusBadge,
  mergePendingReceipts,
  toVietnamDateTimeLocalValue,
  toVietnamIsoString,
} from '../utils/dashboardMappers';

export function DashboardDialogShell({
  title,
  description,
  fallbackFocusId,
  isPending,
  onClose,
  children,
}: DashboardDialogShellProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      requestAnimationFrame(() => {
        if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
          previousFocus.focus();
        } else if (fallbackFocusId) {
          document.getElementById(fallbackFocusId)?.focus();
        }
      });
    };
  }, [fallbackFocusId]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={isPending}
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border-subtle bg-surface-card p-0 text-text-primary shadow-soft-lg backdrop:bg-brand-900/40 backdrop:backdrop-blur-xs"
    >
      <header className="flex items-start justify-between gap-3 border-b border-border-subtle p-5">
        <div>
          <h2 id={titleId} className="font-heading text-lg font-bold">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm text-text-secondary">
              {description}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          disabled={isPending}
          aria-label="Đóng hộp thoại"
          className="min-h-10 min-w-10 shrink-0 px-2"
        >
          <XIcon size={18} />
        </Button>
      </header>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export function DashboardDialogs({
  selection,
  data,
  isPending,
  onClose,
  onRescheduleAppointment,
  onConfirmDepositReceipt,
  onConfirmPaymentProof,
}: DashboardDialogsProps) {
  const [errorMessage, setErrorMessage] = useState('');
  const submittingRef = useRef(false);

  const appointment =
    selection.type === 'reschedule'
      ? data.todayAppointments.find((item) => item.id === selection.id)
      : undefined;
  const receipt =
    selection.type === 'reconcile'
      ? mergePendingReceipts(data.pendingReceipts).find(
          (item) => item.kind === selection.kind && item.id === selection.id,
        )
      : undefined;
  const room =
    selection.type === 'room'
      ? data.propertyPreview?.rooms.find((item) => item.roomCode === selection.code)
      : undefined;

  const titles: Record<typeof selection.type, string> = {
    reschedule: 'Đổi giờ lịch hẹn',
    reconcile:
      receipt?.kind === 'DEPOSIT'
        ? 'Xác nhận biên nhận tiền cọc'
        : 'Xác nhận biên nhận hóa đơn',
    room: `Chi tiết phòng ${room?.roomCode ?? selection.type}`,
  };

  const handleAction = async (action: () => Promise<void>) => {
    if (isPending || submittingRef.current) return;
    submittingRef.current = true;
    setErrorMessage('');
    try {
      await action();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể lưu thay đổi. Vui lòng thử lại.',
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const roomBadge = room ? mapRoomStatusBadge(room.occupancyStatus, room.adminLocked) : null;

  return (
    <DashboardDialogShell
      title={selection.type === 'room' ? `Chi tiết phòng ${room?.roomCode ?? ''}` : titles[selection.type]}
      description="Thao tác được cập nhật trực tiếp lên hệ thống."
      fallbackFocusId={
        selection.type === 'reconcile'
          ? dashboardSections.reconciliation
          : selection.type === 'reschedule'
            ? dashboardSections.appointments
            : undefined
      }
      isPending={isPending}
      onClose={onClose}
    >
      {errorMessage && (
        <p
          role="alert"
          className="mb-4 rounded-sm border border-danger-border bg-danger-soft p-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {selection.type === 'reschedule' && appointment && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            const iso = toVietnamIsoString(String(values.get('slotDateTime') ?? ''));
            if (!iso) {
              setErrorMessage('Vui lòng chọn ngày giờ hợp lệ.');
              return;
            }
            const note = String(values.get('note') ?? '').trim();
            void handleAction(() =>
              onRescheduleAppointment({
                id: appointment.id,
                slotStartAt: iso,
                ...(note ? { note } : {}),
              }),
            );
          }}
          className="space-y-4"
        >
          <p className="text-sm font-semibold">
            {appointment.roomCode} · {appointment.contactName}
          </p>
          <p className="text-sm text-text-secondary">
            SĐT liên hệ: {appointment.contactPhone || 'Chưa cập nhật'}
          </p>
          <Input
            label="Ngày giờ hẹn mới (giờ Việt Nam UTC+7)"
            name="slotDateTime"
            type="datetime-local"
            defaultValue={toVietnamDateTimeLocalValue(appointment.scheduledAt)}
            required
            disabled={isPending}
          />
          <label className="block space-y-1.5 text-sm font-semibold">
            <span>Ghi chú (tùy chọn)</span>
            <textarea
              name="note"
              rows={3}
              maxLength={500}
              disabled={isPending}
              placeholder="Ghi chú thay đổi lịch hẹn gửi tới khách…"
              className="w-full rounded-md border border-border-subtle bg-surface-card px-3 py-2 text-sm text-text-primary focus:outline-2 focus:outline-brand-500 disabled:opacity-50"
            />
          </label>
          <Button type="submit" isLoading={isPending} className="min-h-11 w-full">
            Lưu giờ hẹn mới
          </Button>
        </form>
      )}

      {selection.type === 'reschedule' && !appointment && (
        <p className="text-sm text-text-secondary">
          Không tìm thấy lịch hẹn này trong danh sách hôm nay.
        </p>
      )}

      {selection.type === 'reconcile' && receipt && (
        <div className="space-y-4">
          <dl className="space-y-3 rounded-lg border border-border-subtle bg-canvas p-4 text-sm">
            <div>
              <dt className="text-text-secondary">Loại biên nhận</dt>
              <dd className="mt-1 font-semibold">
                {receipt.kind === 'DEPOSIT' ? 'Tiền đặt cọc' : 'Thanh toán hóa đơn'}
              </dd>
            </div>
            <div>
              <dt className="text-text-secondary">Người nộp · Phòng</dt>
              <dd className="mt-1 font-semibold">
                {receipt.tenantName} · {receipt.roomCode}
              </dd>
            </div>
            <div>
              <dt className="text-text-secondary">Số tiền khai báo</dt>
              <dd className="mt-1 font-heading text-xl font-bold text-secondary-700">
                {currencyFormatter.format(receipt.amount)}
              </dd>
            </div>
          </dl>
          {receipt.safeProofUrl && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-text-secondary">Ảnh chứng từ chuyển khoản</p>
              <a
                href={receipt.safeProofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-lg border border-border-subtle bg-canvas"
              >
                <img
                  src={receipt.safeProofUrl}
                  alt={`Chứng từ của ${receipt.tenantName}`}
                  className="max-h-64 w-full object-contain"
                />
              </a>
            </div>
          )}
          <p className="text-sm text-text-secondary">
            Thao tác nhanh tại đây xác nhận <strong>đã nhận đủ</strong> toàn bộ số tiền. Nếu cần
            xác nhận một phần hoặc từ chối biên nhận, vui lòng mở trang chi tiết.
          </p>
          <Button
            type="button"
            isLoading={isPending}
            onClick={() =>
              void handleAction(() =>
                receipt.kind === 'DEPOSIT'
                  ? onConfirmDepositReceipt(receipt.id)
                  : onConfirmPaymentProof(receipt.id),
              )
            }
            className="min-h-11 w-full"
          >
            Xác nhận đã nhận đủ
          </Button>
          <Link
            to={
              receipt.kind === 'DEPOSIT'
                ? ROUTES.LANDLORD_CONTRACTS
                : ROUTES.LANDLORD_UTILITIES_INVOICES
            }
            onClick={onClose}
            className="block w-full rounded-md border border-border-subtle bg-canvas px-4 py-2.5 text-center text-sm font-medium text-brand-600 hover:bg-brand-50"
          >
            {receipt.kind === 'DEPOSIT'
              ? 'Mở quản lý hợp đồng để xử lý chi tiết →'
              : 'Mở quản lý hóa đơn để thu một phần / từ chối →'}
          </Link>
        </div>
      )}

      {selection.type === 'reconcile' && !receipt && (
        <p className="text-sm text-text-secondary">
          Biên nhận này không còn trong danh sách chờ duyệt.
        </p>
      )}

      {selection.type === 'room' && room && roomBadge && (
        <div className="space-y-4">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-text-secondary">Cơ sở</dt>
              <dd className="mt-1 font-semibold">{data.propertyPreview?.name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Tầng</dt>
              <dd className="mt-1">{room.floor !== null ? `Tầng ${room.floor}` : 'Chưa cập nhật'}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Trạng thái</dt>
              <dd
                className={`mt-1 inline-block rounded-pill border px-2.5 py-1 font-semibold ${roomBadge.className}`}
              >
                {roomBadge.label}
              </dd>
            </div>
            <div>
              <dt className="text-text-secondary">Giá thuê niêm yết</dt>
              <dd className="mt-1 font-semibold">{currencyFormatter.format(room.monthlyRent)} / tháng</dd>
            </div>
          </dl>
          <Link
            to={ROUTES.LANDLORD_PROPERTIES}
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-md bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-600 hover:bg-brand-100"
          >
            Quản lý khu trọ &amp; phòng →
          </Link>
        </div>
      )}

      {selection.type === 'room' && !room && (
        <p className="text-sm text-text-secondary">
          Không tìm thấy phòng này trong danh sách xem trước của khu trọ hiện tại.
        </p>
      )}
    </DashboardDialogShell>
  );
}

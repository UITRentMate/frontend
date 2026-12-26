import { Link, useNavigate } from 'react-router-dom';

import * as icons from '@/assets/owner-dashboard';
import { Button } from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { ROUTES } from '@/routes/paths';

import { dashboardSections } from '../constants';
import { countFormatter } from '../formatters';
import type { SummarySectionsProps } from '../types';
import {
  formatVietnamTime,
  mapRoomStatusBadge,
  mergePendingReceipts,
  sanitizeTelHref,
} from '../utils/dashboardMappers';

const appointmentStatusLabel: Record<string, { label: string; className: string }> = {
  PENDING: {
    label: 'Chờ xác nhận',
    className: 'bg-warning-soft text-amber-700',
  },
  CONFIRMED: {
    label: 'Đã xác nhận',
    className: 'bg-success-soft text-secondary-700',
  },
  COMPLETED: {
    label: 'Hoàn thành',
    className: 'bg-brand-50 text-brand-700',
  },
};

export function SummarySections({
  todayAppointments,
  pendingReceipts,
  propertyPreview,
  isPending,
  onConfirmAppointment,
  onRescheduleAppointment,
  onReconcileReceipt,
  onSelectRoom,
}: SummarySectionsProps) {
  const navigate = useNavigate();
  const receiptRows = mergePendingReceipts(pendingReceipts);
  const isReceiptPreviewTruncated =
    pendingReceipts.depositCount > pendingReceipts.deposits.length ||
    pendingReceipts.paymentProofCount > pendingReceipts.paymentProofs.length;

  return (
    <section aria-labelledby="dashboard-summary-title" className="dashboard-section">
      <div className="dashboard-section-heading">
        <div>
          <img src={icons.operations} alt="" />
          <h2 id="dashboard-summary-title">Nghiệp vụ vận hành tại chỗ</h2>
          <span className="dashboard-sync-badge">Đồng bộ trực tiếp</span>
        </div>
        <span className="dashboard-section-note">Số liệu thời gian thực từ máy chủ</span>
      </div>
      <div className="dashboard-panels">
        <section
          id={dashboardSections.appointments}
          tabIndex={-1}
          aria-labelledby="dashboard-appointments-title"
          className="dashboard-panel dashboard-surface"
        >
          <header className="dashboard-panel-heading">
            <img src={icons.calendar} alt="" />
            <div>
              <h3 id="dashboard-appointments-title">Lịch đón khách hôm nay</h3>
              <p>{countFormatter.format(todayAppointments.length)} lịch hẹn cần theo dõi</p>
            </div>
            <Link
              to={ROUTES.LANDLORD_APPOINTMENTS}
              className="dashboard-add-appointment inline-flex items-center justify-center rounded-md bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600"
            >
              <img src={icons.plus} alt="" />
              Thêm lịch
            </Link>
          </header>
          {todayAppointments.length === 0 ? (
            <EmptyState title="Hôm nay chưa có lịch hẹn xem phòng" />
          ) : (
            <ul className="dashboard-appointment-list">
              {todayAppointments.map((appointment) => {
                const time = formatVietnamTime(appointment.scheduledAt);
                const statusMeta = appointmentStatusLabel[appointment.status] ?? {
                  label: appointment.status,
                  className: 'bg-canvas text-text-muted',
                };
                const isCompleted = appointment.status === 'COMPLETED';
                const canConfirm =
                  appointment.status === 'PENDING' && Boolean(appointment.scheduledSlotId);
                const telHref = sanitizeTelHref(appointment.contactPhone);

                return (
                  <li
                    key={appointment.id}
                    className={`dashboard-appointment ${!isCompleted ? 'dashboard-appointment-upcoming' : ''}`}
                  >
                    <div className="dashboard-appointment-main">
                      <span
                        className={`dashboard-time ${isCompleted ? 'dashboard-time-completed' : 'dashboard-time-upcoming'}`}
                      >
                        <time dateTime={appointment.scheduledAt}>
                          {time.time}
                          <br />
                          {time.period}
                        </time>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-text-primary">
                          {appointment.roomCode} · {appointment.contactName}
                        </p>
                        <span className="text-[10px] font-medium text-text-muted">
                          {appointment.source === 'EXTERNAL' ? 'Khách ngoài' : 'RentMate'}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-sm px-2 py-0.5 text-[10px] font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="dashboard-appointment-footer">
                      {telHref ? (
                        <a
                          href={telHref}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline"
                        >
                          <img src={icons.phone} alt="" className="size-3.5" />
                          {appointment.contactPhone}
                        </a>
                      ) : (
                        <span className="text-xs text-text-muted">Chưa có SĐT</span>
                      )}
                      {!isCompleted && (
                        <div className="dashboard-appointment-actions">
                          {canConfirm && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isPending}
                              onClick={() =>
                                onConfirmAppointment({
                                  id: appointment.id,
                                  selectedSlotId: appointment.scheduledSlotId!,
                                })
                              }
                              className="dashboard-unlock"
                            >
                              Xác nhận đón
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isPending}
                            onClick={() => onRescheduleAppointment(appointment.id)}
                            className="dashboard-unlock"
                          >
                            Đổi giờ
                          </Button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Link to={ROUTES.LANDLORD_APPOINTMENTS} className="dashboard-panel-footer">
            Xem toàn bộ lịch hẹn →
          </Link>
        </section>

        <section
          id={dashboardSections.reconciliation}
          tabIndex={-1}
          aria-labelledby="dashboard-reconciliation-title"
          className="dashboard-panel dashboard-surface"
        >
          <header className="dashboard-panel-heading">
            <img src={icons.bank} alt="" />
            <div>
              <h3 id="dashboard-reconciliation-title">Đối soát biên nhận</h3>
              <p>
                {countFormatter.format(pendingReceipts.totalCount)} chờ duyệt (
                {countFormatter.format(pendingReceipts.depositCount)} cọc ·{' '}
                {countFormatter.format(pendingReceipts.paymentProofCount)} hóa đơn)
              </p>
            </div>
          </header>
          {isReceiptPreviewTruncated && (
            <p className="rounded-sm border border-border-subtle bg-canvas px-2.5 py-1.5 text-[11px] text-text-muted">
              Hiển thị {pendingReceipts.deposits.length}/{pendingReceipts.depositCount} cọc ·{' '}
              {pendingReceipts.paymentProofs.length}/{pendingReceipts.paymentProofCount} hóa đơn
              gần nhất.
            </p>
          )}
          {receiptRows.length === 0 ? (
            <EmptyState title="Chưa có biên nhận cần đối soát" />
          ) : (
            <ul className="dashboard-receipt-list">
              {receiptRows.map((receipt) => (
                <li key={`${receipt.kind}-${receipt.id}`} className="dashboard-receipt">
                  {receipt.safeProofUrl ? (
                    <button
                      type="button"
                      className="size-9 shrink-0 overflow-hidden rounded-sm border border-border-subtle bg-surface-card"
                      onClick={() => onReconcileReceipt(receipt.kind, receipt.id)}
                      aria-label={`Xem biên nhận ${receipt.tenantName}`}
                    >
                      <img
                        src={receipt.safeProofUrl}
                        alt={`Biên nhận ${receipt.tenantName}`}
                        className="size-full object-cover"
                      />
                    </button>
                  ) : (
                    <span className="dashboard-receipt-placeholder">
                      <img src={icons.bank} alt="" />
                    </span>
                  )}
                  <div className="dashboard-receipt-detail">
                    <div>
                      <strong title={receipt.tenantName}>{receipt.tenantName}</strong>
                      <span
                        className={`dashboard-receipt-room ${
                          receipt.kind === 'DEPOSIT'
                            ? 'bg-warning-soft text-amber-800'
                            : 'bg-info-soft text-info'
                        }`}
                      >
                        {receipt.kind === 'DEPOSIT' ? 'Cọc' : 'Hóa đơn'}
                      </span>
                    </div>
                    <p title={receipt.roomCode}>Phòng {receipt.roomCode}</p>
                  </div>
                  <div className="dashboard-receipt-action">
                    <strong>{countFormatter.format(receipt.amount)} đ</strong>
                    <Button
                      type="button"
                      variant="eco"
                      size="sm"
                      disabled={isPending}
                      onClick={() => onReconcileReceipt(receipt.kind, receipt.id)}
                      aria-label={`Duyệt biên nhận ${receipt.tenantName}`}
                      className="dashboard-approve"
                    >
                      <img src={icons.check} alt="" />
                      Duyệt
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link to={ROUTES.LANDLORD_DEBT_LEDGER} className="dashboard-panel-footer">
            Vào Sổ công nợ →
          </Link>
        </section>

        <section
          id={dashboardSections.roomMap}
          tabIndex={-1}
          aria-labelledby="dashboard-rooms-title"
          className="dashboard-panel dashboard-surface"
        >
          <header className="dashboard-panel-heading">
            <img src={icons.dashboard} alt="" />
            <div>
              <h3 id="dashboard-rooms-title">Sơ đồ nhanh khu trọ</h3>
              <p>
                {propertyPreview
                  ? `${propertyPreview.name} (${propertyPreview.totalRooms} phòng)`
                  : 'Chưa có khu trọ hoạt động'}
              </p>
            </div>
            <Link to={ROUTES.LANDLORD_PROPERTIES} className="dashboard-detail-link">
              Chi tiết
              <img src={icons.chevronRight} alt="" />
            </Link>
          </header>
          {!propertyPreview ? (
            <EmptyState
              title="Chưa có khu trọ nào"
              description="Tạo khu trọ đầu tiên để theo dõi trạng thái phòng và doanh thu."
              actionLabel="Tạo khu trọ đầu tiên"
              onAction={() => navigate(ROUTES.LANDLORD_PROPERTIES)}
            />
          ) : propertyPreview.rooms.length === 0 ? (
            <EmptyState
              title="Khu trọ chưa có phòng"
              actionLabel="Thêm phòng"
              onAction={() => navigate(ROUTES.LANDLORD_PROPERTIES)}
            />
          ) : (
            <>
              {propertyPreview.totalRooms > propertyPreview.rooms.length && (
                <p className="text-[11px] text-text-muted">
                  Đang xem trước {propertyPreview.rooms.length}/{propertyPreview.totalRooms} phòng.
                </p>
              )}
              <ul className="dashboard-room-grid">
                {propertyPreview.rooms.map((room) => {
                  const badge = mapRoomStatusBadge(room.occupancyStatus, room.adminLocked);
                  return (
                    <li key={room.id}>
                      <button
                        type="button"
                        onClick={() => onSelectRoom(room.roomCode)}
                        aria-label={`Xem phòng ${room.roomCode}, ${badge.label}`}
                        className={`dashboard-room ${badge.tileClassName}`}
                      >
                        <span className="dashboard-room-heading">
                          <strong>{room.roomCode}</strong>
                          {room.adminLocked ? (
                            <img src={icons.roomMaintenance} alt="" />
                          ) : badge.key === 'RENTED' ? (
                            <span className="dashboard-room-dot" />
                          ) : badge.key === 'MAINTENANCE' ? (
                            <img src={icons.roomMaintenance} alt="" />
                          ) : badge.key === 'HELD' ? (
                            <img src={icons.roomViewing} alt="" />
                          ) : (
                            <span className="dashboard-vacant-badge">Trống</span>
                          )}
                        </span>
                        <span className="dashboard-room-detail">
                          {countFormatter.format(room.monthlyRent)} đ
                        </span>
                        <span className="dashboard-room-caption">{badge.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <Link to={ROUTES.LANDLORD_PROPERTIES} className="dashboard-panel-footer">
            Quản lý toàn bộ khu trọ &amp; phòng →
          </Link>
        </section>
      </div>
    </section>
  );
}

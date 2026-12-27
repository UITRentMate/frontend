import { landlordAppointmentAssets } from '@/assets/landlord-appointments';
import { Button } from '@/components/ui';

import type { RentalRequestCardProps } from '../types';
import { formatMoneyVnd } from '../utils/helpers';

export function RentalRequestCard({
  request,
  isPending,
  isApproving,
  onApprove,
  onOpenReject,
  onMessageApplicant,
  onOpenAttachments,
}: RentalRequestCardProps) {
  const isActionable = request.status === 'pending';

  return (
    <div className="flex flex-col gap-3">
      <article
        className="flex flex-col gap-5 rounded-[16px] border border-border-subtle bg-surface-card
          p-[21px] shadow-soft-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-success-soft px-3 py-1
                font-sans text-[12px]/[16px] font-bold tracking-[0.18px] text-secondary-500"
            >
              <img
                src={landlordAppointmentAssets.roomDoorIcon}
                alt=""
                className="h-[12px] w-[12px] shrink-0"
              />
              <span>
                {request.roomCode} • {request.floorLabel} ({request.roomStatusLabel})
              </span>
            </span>
            <p className="font-heading text-[15px]/[22px] font-semibold text-text-primary">
              {formatMoneyVnd(request.monthlyRent)}
              <span className="font-sans text-[12px]/[16px] font-normal text-text-muted">
                /tháng
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {request.status === 'approved' && (
              <span className="rounded-pill border border-success-border bg-success-soft px-2.5 py-0.5 text-[11px] font-bold text-secondary-600">
                Đã duyệt
              </span>
            )}
            {request.status === 'rejected' && (
              <span className="rounded-pill border border-danger-border bg-danger-soft px-2.5 py-0.5 text-[11px] font-bold text-danger">
                Đã từ chối
              </span>
            )}
            <span
              className="inline-flex items-center gap-1.5 rounded-pill bg-canvas px-2.5 py-1
                font-sans text-[12px]/[16px] font-medium text-text-muted"
            >
              <img
                src={landlordAppointmentAssets.clockMutedIcon}
                alt=""
                className="h-[11.5px] w-[11.5px] shrink-0"
              />
              <span>{request.submittedAgo}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3.5 rounded-[12px] border border-border-subtle bg-canvas/80 p-[17px]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-brand-50
                  font-heading text-[16px]/[24px] font-bold text-brand-500"
              >
                {request.initials}
              </div>

              <div className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading text-[15px]/[22px] font-bold text-text-primary">
                    {request.applicantName}
                  </h3>
                  {request.verifiedCccd && (
                    <span
                      className="inline-flex items-center gap-1 rounded-pill border border-success-border
                        bg-success-soft px-2.5 py-0.5 text-[11px]/[14px] font-semibold text-secondary-500"
                    >
                      <img
                        src={landlordAppointmentAssets.shieldVerifiedIcon}
                        alt=""
                        className="h-[10.5px] w-[11px] shrink-0"
                      />
                      <span>CCCD Đã xác thực</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[13px]/[18px] text-text-muted">
                  {request.phone && request.phone !== '—' && (
                    <>
                      <span className="inline-flex items-center gap-1">
                        <img
                          src={landlordAppointmentAssets.phoneIcon}
                          alt=""
                          className="h-[11.25px] w-[11.25px] shrink-0"
                        />
                        <span>{request.phone}</span>
                      </span>
                      <span aria-hidden="true">•</span>
                    </>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <img
                      src={landlordAppointmentAssets.graduationCapIcon}
                      alt=""
                      className="h-[11.25px] w-[13.75px] shrink-0"
                    />
                    <span>{request.occupation}</span>
                  </span>
                </div>
              </div>
            </div>

            {request.reliabilityScore !== null && request.reliabilityScore !== undefined && (
              <div
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-brand-200
                  bg-surface-card px-2.5 py-1.5 text-[11px]/[14px] font-bold tracking-[0.3px] text-brand-500"
              >
                <img
                  src={landlordAppointmentAssets.starRatingIcon}
                  alt=""
                  className="h-[11px] w-[11.5px] shrink-0"
                />
                <span>Độ tin cậy: {request.reliabilityScore}%</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 border-t border-border-subtle/60 pt-2.5 sm:grid-cols-3">
            <div className="rounded-[8px] border border-border-subtle bg-surface-card p-3">
              <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted">
                Số người ở:
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <img
                  src={landlordAppointmentAssets.usersIcon}
                  alt=""
                  className="h-[10.5px] w-[14.5px] shrink-0"
                />
                {request.occupantsCount !== null && request.occupantsCount !== undefined && (
                  <span className="text-[12px]/[16px] font-semibold text-text-primary">
                    {request.occupantsCount} người
                  </span>
                )}
                <span className="rounded-[4px] bg-success-soft px-1.5 py-0.5 text-[10px]/[14px] font-semibold text-secondary-500">
                  {request.occupantsNote}
                </span>
              </div>
            </div>

            <div className="rounded-[8px] border border-border-subtle bg-surface-card p-3">
              <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted">
                Dự kiến dọn vào:
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <img
                  src={landlordAppointmentAssets.calendarSmallIcon}
                  alt=""
                  className="h-[13.5px] w-[12px] shrink-0"
                />
                <span className="text-[12px]/[16px] font-semibold text-text-primary">
                  {request.expectedMoveIn}
                </span>
              </div>
            </div>

            <div className="rounded-[8px] border border-border-subtle bg-surface-card p-3">
              <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted">
                Kỳ hạn hợp đồng:
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <img
                  src={landlordAppointmentAssets.contractTermIcon}
                  alt=""
                  className="h-[10.5px] w-[13px] shrink-0"
                />
                <span className="text-[12px]/[16px] font-semibold text-text-primary">
                  {request.leaseTermMonths} tháng
                </span>
              </div>
            </div>
          </div>

          <div className="relative rounded-[12px] border border-border-subtle bg-surface-card p-3.5">
            <img
              src={landlordAppointmentAssets.quoteIcon}
              alt=""
              className="absolute top-2.5 right-3 h-[10px] w-[14px]"
            />
            <p className="text-[11px]/[14px] font-bold tracking-[0.44px] text-text-muted uppercase">
              GHI CHÚ TỪ KHÁCH THUÊ:
            </p>
            <p className="mt-1 pr-6 text-[13px]/[18px] italic text-text-primary">{request.note}</p>
          </div>
        </div>

        {request.rejectionReason && (
          <div className="rounded-[10px] border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
            <strong>Lý do từ chối:</strong> {request.rejectionReason}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={isPending || !isActionable}
            onClick={() => onOpenReject(request)}
            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px]
              border border-danger-border bg-surface-card px-4 text-[12px]/[16px] font-semibold
              tracking-[0.18px] text-danger transition hover:bg-danger-soft focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed
              disabled:opacity-50"
          >
            <img
              src={landlordAppointmentAssets.closeRedIcon}
              alt=""
              className="h-[10.5px] w-[10.5px] shrink-0"
            />
            <span>Từ chối yêu cầu</span>
          </button>

          <button
            type="button"
            onClick={() => onMessageApplicant(request.applicantName)}
            className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-[12px]
              border border-brand-200 bg-surface-card px-4 text-[12px]/[16px] font-semibold
              tracking-[0.18px] text-brand-500 transition hover:bg-brand-50 focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <img
              src={landlordAppointmentAssets.chatBlueIcon}
              alt=""
              className="h-[15px] w-[15px] shrink-0"
            />
            <span>Nhắn tin trao đổi</span>
          </button>

          <Button
            type="button"
            variant="primary"
            isLoading={isApproving}
            disabled={isPending || !isActionable}
            onClick={() => onApprove(request.id)}
            className="h-[40px] cursor-pointer rounded-[12px] px-4 text-[12px]/[16px] font-bold tracking-[0.18px]"
          >
            <img
              src={landlordAppointmentAssets.checkCircleWhiteIcon}
              alt=""
              className="mr-2 h-[15.5px] w-[15.5px] shrink-0"
            />
            <span>{isActionable ? 'Phê duyệt yêu cầu' : 'Đã xử lý'}</span>
          </Button>
        </div>
      </article>

      {request.attachments.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border
            border-border-subtle bg-surface-card p-[15px] shadow-soft-xs"
        >
          <div className="flex items-center gap-2">
            <img
              src={landlordAppointmentAssets.lightbulbIcon}
              alt=""
              className="h-[16.5px] w-[12.5px] shrink-0"
            />
            <p className="text-[13px]/[18px] text-text-muted">
              Khách thuê đã đính kèm {request.attachments.length} tài liệu xác minh hợp lệ.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenAttachments(request)}
            className="cursor-pointer rounded-[6px] px-1 py-0.5 text-[12px]/[16px] font-semibold
              tracking-[0.18px] text-brand-500 hover:underline focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            Xem tài liệu đính kèm →
          </button>
        </div>
      )}
    </div>
  );
}

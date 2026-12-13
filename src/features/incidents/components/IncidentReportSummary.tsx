import { DoorClosed, Info, Phone, ShieldCheck } from 'lucide-react';

import { formatMemberInitials } from '@/utils/coResidentFormatters';

import { INCIDENT_SLA_NOTICE_TEXT, INCIDENT_VIEWER_ROLE_META } from '../constants';
import type { IncidentReportSummaryProps } from '../types';

const signedDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const summaryLabel = 'text-xs font-semibold uppercase tracking-wide text-text-muted';

export const IncidentReportSummary = ({ room, reporter }: IncidentReportSummaryProps) => {
  const signedDate = room.signedAt ? new Date(room.signedAt) : null;
  const hasSignedDate = signedDate && Number.isFinite(signedDate.getTime());

  return (
    <aside aria-labelledby="incident-context-heading" className="min-w-0 rounded-lg border border-border-subtle bg-surface-card p-5 sm:p-6">
      <h2 id="incident-context-heading" className="flex items-center gap-2 border-b border-brand-100 pb-3 text-base font-bold">
        <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-brand-50 text-brand-500">
          <DoorClosed className="size-4" aria-hidden="true" />
        </span>
        Thông tin phòng &amp; Người báo
      </h2>

      <dl className="divide-y divide-brand-100 text-sm">
        <div className="py-3">
          <dt className="flex flex-wrap items-center justify-between gap-2">
            <span className={summaryLabel}>Phòng thuê</span>
            <span className="rounded-xs border border-success-border bg-success-soft px-2 py-0.5 text-xs font-semibold text-secondary-700">
              Đang hiệu lực
            </span>
          </dt>
          <dd className="mt-1 font-heading text-lg font-bold text-brand-500">Phòng {room.roomCode}</dd>
        </div>

        <div className="py-3">
          <dt className={summaryLabel}>Hợp đồng liên kết</dt>
          <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <span className="min-w-0 break-all font-semibold">{room.contractCode || room.contractId}</span>
            {hasSignedDate && <span className="text-xs text-text-muted">Ký ngày {signedDateFormatter.format(signedDate)}</span>}
          </dd>
        </div>

        <div className="py-3">
          <dt className={summaryLabel}>{room.address ? 'Địa chỉ tài sản' : 'Khu trọ'}</dt>
          <dd className="mt-1 wrap-break-word">{room.address || room.propertyName}</dd>
        </div>

        <div className="py-3">
          <dt className={summaryLabel}>Người báo sự cố</dt>
          <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <span className="wrap-break-word font-semibold">{reporter.name}</span>
            <span className="text-xs font-medium text-brand-600">
              {room.reporterRole === 'CO_RESIDENT' ? 'Người ở cùng' : INCIDENT_VIEWER_ROLE_META.PRIMARY_TENANT.label}
            </span>
          </dd>
          {reporter.phoneNumber && (
            <dd className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
              <Phone className="size-3.5 shrink-0" aria-hidden="true" /> {reporter.phoneNumber}
            </dd>
          )}
        </div>

        <div className="py-3">
          <dt className={summaryLabel}>Chủ trọ tiếp nhận</dt>
          <dd className="mt-2 flex items-center gap-2.5 rounded-sm bg-canvas p-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-pill bg-accent-300 text-xs font-bold text-brand-900">
              {room.landlordName ? formatMemberInitials(room.landlordName) : <DoorClosed className="size-4" aria-hidden="true" />}
            </span>
            <span className="min-w-0 wrap-break-word">
              <strong className="block text-xs">{room.landlordName || 'Chủ trọ quản lý phòng'}</strong>
              <span className="block text-xs text-text-muted">{room.propertyName}</span>
            </span>
          </dd>
        </div>
      </dl>

      <div className="space-y-2 border-t border-brand-100 pt-3 text-xs leading-relaxed">
        <p className="flex items-start gap-2 rounded-sm bg-canvas p-2.5 text-text-secondary">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden="true" />
          Chủ hợp đồng và người ở cùng đang cư trú đều có thể gửi báo cáo sự cố.
        </p>
        <p className="flex items-start gap-2 rounded-sm border border-info-border bg-info-soft p-2.5 text-text-secondary">
          <Info className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden="true" />
          {INCIDENT_SLA_NOTICE_TEXT}
        </p>
      </div>
    </aside>
  );
};

import { CheckCircle2, ClipboardList, TrendingUp } from 'lucide-react';

import { formatRepairDate, getRepairDescription } from '../utils/incidentDetail';
import { IncidentEvidenceGallery } from './IncidentEvidenceGallery';
import type { IncidentTicketProps } from '../types';

const card = 'space-y-4 rounded-lg border border-brand-100 bg-surface-card p-5';
const sectionHeading = 'flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 pb-2.5';
const title = 'flex items-center gap-2 text-sm font-bold';
const moneyFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

export const IncidentDetailsCard = ({ ticket }: IncidentTicketProps) => {
  const { category, description } = getRepairDescription(ticket);

  return (
    <section aria-labelledby="incident-report-heading" className={card}>
      <div className={sectionHeading}>
        <h2 id="incident-report-heading" className={title}><ClipboardList className="size-4 text-brand-500" aria-hidden="true" /> Chi tiết sự cố</h2>
        {category && <span className="rounded-pill bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">{category}</span>}
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-text-muted">Thời gian tạo báo cáo</dt><dd className="font-medium">{formatRepairDate(ticket.createdAt, true)}</dd></div>
        <div><dt className="text-xs text-text-muted">Địa chỉ phòng trọ</dt><dd className="font-medium">{ticket.property.address || ticket.property.name || 'Đang cập nhật'}</dd></div>
      </dl>
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-text-muted">Mô tả chi tiết từ người báo</h3>
        <p className="whitespace-pre-wrap wrap-break-word rounded-sm border border-brand-100 bg-canvas p-3 text-sm leading-relaxed text-text-secondary">{description}</p>
      </div>
      <IncidentEvidenceGallery files={ticket.attachments} stage="INITIAL" />
    </section>
  );
};

export const IncidentRepairResult = ({ ticket }: IncidentTicketProps) => {
  if (!ticket.completedAt) return null;
  const repairCost =
    typeof ticket.repairCost === 'number' && Number.isFinite(ticket.repairCost)
      ? ticket.repairCost
      : null;

  return (
    <section aria-labelledby="incident-result-heading" className={card}>
      <div className={sectionHeading}>
        <h2 id="incident-result-heading" className={title}><CheckCircle2 className="size-4 text-secondary-600" aria-hidden="true" /> Kết quả xử lý</h2>
        <p className="text-xs font-medium text-text-muted">Chủ trọ hoàn tất {formatRepairDate(ticket.completedAt)}</p>
      </div>
      {(repairCost !== null || ticket.costBearer || ticket.keyHandoverNote) && (
        <dl className="grid gap-3 rounded-sm border border-brand-100 bg-canvas p-3 sm:grid-cols-3">
          {repairCost !== null && (
            <div><dt className="text-xs text-text-muted">Chi phí sửa chữa</dt><dd className="font-bold text-secondary-700">{moneyFormatter.format(repairCost)}</dd></div>
          )}
          {ticket.costBearer && (
            <div><dt className="text-xs text-text-muted">Bên chịu chi phí</dt><dd className="text-sm font-bold">{ticket.costBearer === 'LANDLORD' ? 'Chủ trọ chi trả' : 'Người thuê chi trả'}</dd></div>
          )}
          {ticket.keyHandoverNote && (
            <div><dt className="text-xs text-text-muted">Bàn giao chìa mới</dt><dd className="text-sm font-bold">{ticket.keyHandoverNote}</dd></div>
          )}
        </dl>
      )}
      {ticket.completionNote && <p className="rounded-sm border border-success-border bg-success-soft p-3 text-xs text-secondary-700">{ticket.completionNote}</p>}
      <IncidentEvidenceGallery files={ticket.attachments} stage="COMPLETION" />
    </section>
  );
};

export const IncidentProgress = ({ ticket }: IncidentTicketProps) => {
  const reopenHistory = Array.isArray(ticket.reopenHistory) ? ticket.reopenHistory : [];
  const events = [
    { id: 'created', title: 'Người thuê tạo báo cáo sự cố', date: ticket.createdAt, note: `Người báo: ${ticket.createdBy.fullName}` },
    ...(ticket.completedAt ? [{ id: 'complete', title: 'Chủ trọ đánh dấu hoàn thành sửa chữa', date: ticket.completedAt, note: ticket.completionNote }] : []),
    ...reopenHistory.map(({ reopenedAt, reason }, index) => ({
      id: `reopened-${index}`, title: 'Người thuê yêu cầu xử lý lại', date: reopenedAt, note: reason,
    })),
    ...(ticket.closedAt ? [{ id: 'closed', title: 'Phiếu sự cố đã đóng', date: ticket.closedAt }] : []),
  ].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

  return (
    <section aria-labelledby="incident-progress-heading" className={card}>
      <div className={sectionHeading}>
        <h2 id="incident-progress-heading" className={title}><TrendingUp className="size-4 text-brand-500" aria-hidden="true" /> Nhật ký tiến trình xử lý</h2>
      </div>
      {ticket.resolutionPlan && (
        <div className="space-y-1 rounded-sm border border-brand-100 bg-canvas p-3 text-sm">
          <p className="font-semibold">Phương án xử lý</p>
          <p className="whitespace-pre-wrap wrap-break-word text-text-secondary">{ticket.resolutionPlan}</p>
          {ticket.scheduledAt && <p className="text-xs text-text-muted">Lịch sửa chữa {formatRepairDate(ticket.scheduledAt, true)}</p>}
        </div>
      )}
      <ol className="ml-2 border-l border-brand-100">
        {events.map(({ id, title: eventTitle, date, ...event }) => (
          <li key={id} className="relative ml-5 pb-4">
            <span className="absolute -left-6 top-1.5 size-2.5 rounded-pill bg-secondary-600 ring-2 ring-surface-card" aria-hidden="true" />
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
              <strong>{eventTitle}</strong>
              <time dateTime={date} className="text-xs text-text-muted">{formatRepairDate(date, true)}</time>
            </div>
            {'note' in event && event.note && <p className="mt-1 whitespace-pre-wrap wrap-break-word text-xs text-text-secondary">{event.note}</p>}
          </li>
        ))}
        {ticket.status === 'AWAITING_CONFIRMATION' && (
          <li className="relative ml-5 text-sm font-semibold text-warning-text">
            <span className="absolute -left-6 top-1.5 size-2.5 rounded-pill bg-warning ring-2 ring-warning-border" aria-hidden="true" />
            <div className="flex flex-wrap justify-between gap-2">
              <span>Chờ người thuê nghiệm thu</span>
              {ticket.autoCloseAt && <time dateTime={ticket.autoCloseAt} className="text-xs">Hạn {formatRepairDate(ticket.autoCloseAt)}</time>}
            </div>
          </li>
        )}
      </ol>
      <IncidentEvidenceGallery files={ticket.attachments} stage="REOPEN_EVIDENCE" />
    </section>
  );
};

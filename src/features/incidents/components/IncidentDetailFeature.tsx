import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { User } from '@/types';

import { Button, EmptyState } from '@/components/ui';

import { INCIDENT_STATUS_VISUAL_META } from '../constants';
import { useIncidentDetail } from '../hooks/useIncidentDetail';
import { formatRepairDate } from '../utils/incidentDetail';
import { IncidentDetailSidebar } from './IncidentDetailSidebar';
import { IncidentDetailsCard, IncidentProgress, IncidentRepairResult } from './IncidentDetailSections';
import { IncidentInspectionPanel } from './IncidentInspectionPanel';
import type {
  IncidentDetailContentProps,
  IncidentDetailProps,
  IncidentStatus,
  RepairTicketDetail,
  RepairTicketStatus,
} from '../types';

const statusMap: Record<RepairTicketStatus, IncidentStatus> = {
  OPEN: 'NEW',
  IN_PROGRESS: 'IN_PROGRESS',
  AWAITING_CONFIRMATION: 'PENDING_INSPECTION',
  CLOSED: 'CLOSED',
};

function resolveCanInspectTicket(ticket: RepairTicketDetail, user: User): boolean {
  if (user.role !== 'tenant') return false;
  if (typeof ticket.canInspect === 'boolean') return ticket.canInspect;
  if (ticket.viewerRole) return ticket.viewerRole === 'PRIMARY_TENANT';
  if (ticket.contract?.tenantId) return ticket.contract.tenantId === user.id;
  return ticket.createdBy.id === user.id;
}

const IncidentDetailContent = ({ ticket, user }: IncidentDetailContentProps) => {
  const status = INCIDENT_STATUS_VISUAL_META[statusMap[ticket.status]];
  const deadline = formatRepairDate(ticket.autoCloseAt);
  const canInspect = resolveCanInspectTicket(ticket, user);

  return (
    <>
      <header className="space-y-2 border-b border-brand-100 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 wrap-break-word text-2xl font-bold tracking-tight sm:text-[30px]">{ticket.title}</h1>
          {status && (
            <span className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-semibold ${status.pillClassName}`}>
              <span className="size-1.5 rounded-pill bg-current" aria-hidden="true" /> {status.label}
            </span>
          )}
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-muted">
          <div className="flex min-w-0 gap-1"><dt>Mã sự cố</dt><dd className="break-all font-semibold text-text-primary">{ticket.incidentCode ?? ticket.id}</dd></div>
          <div className="flex gap-1"><dt>Phòng</dt><dd className="font-semibold text-brand-600">{ticket.room?.roomCode ?? 'Khu vực chung'}</dd></div>
          {ticket.contract && <div className="flex gap-1"><dt>Hợp đồng</dt><dd className="font-semibold text-text-primary">{ticket.contract.code}</dd></div>}
          {deadline && ticket.status === 'AWAITING_CONFIRMATION' && (
            <div className="flex gap-1"><dt>Hạn tự động đóng</dt><dd className="font-semibold text-danger">{deadline}</dd></div>
          )}
        </dl>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.06fr)_minmax(0,1fr)] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <IncidentInspectionPanel ticket={ticket} userId={user.id} canInspect={canInspect} />
          <IncidentDetailsCard ticket={ticket} />
          <IncidentRepairResult ticket={ticket} />
          <IncidentProgress ticket={ticket} />
        </div>
        <IncidentDetailSidebar ticket={ticket} />
      </div>
    </>
  );
};

export const IncidentDetailFeature = ({ incidentId }: IncidentDetailProps) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: ticket, isLoading, isFetching, error, refetch } = useIncidentDetail(user?.id ?? '', incidentId);

  return (
    <div className="mx-auto flex w-full flex-col gap-4 pb-8 sm:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
        <nav aria-label="Đường dẫn điều hướng">
          <ol className="flex flex-wrap items-center gap-1.5 text-text-muted">
            <li><Link to={ROUTES.HOME} className="hover:text-brand-500 hover:underline">Trang chủ</Link></li>
            <li aria-hidden="true"><ChevronRight className="size-3" /></li>
            <li><Link to={ROUTES.INCIDENTS} className="hover:text-brand-500 hover:underline">Sự cố</Link></li>
            <li aria-hidden="true"><ChevronRight className="size-3" /></li>
            <li aria-current="page" className="font-semibold text-text-primary">Chi tiết sự cố</li>
          </ol>
        </nav>
        <Link to={ROUTES.INCIDENTS} className="inline-flex min-h-8 items-center gap-1.5 rounded-xs font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Quay lại danh sách sự cố
        </Link>
      </div>

      {isAuthLoading || (Boolean(user?.id && incidentId) && isLoading) ? (
        <div role="status" className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.06fr)_minmax(0,1fr)]">
          <span className="sr-only">Đang tải chi tiết sự cố…</span>
          <div aria-hidden="true" className="h-96 animate-pulse rounded-lg border border-brand-100 bg-surface-card" />
          <div aria-hidden="true" className="hidden h-60 animate-pulse rounded-lg border border-brand-100 bg-surface-card lg:block" />
        </div>
      ) : ticket && user ? (
        <IncidentDetailContent key={ticket.id} ticket={ticket} user={user} />
      ) : (
        <div role={error ? 'alert' : undefined}>
          <EmptyState
            title={error ? 'Không thể tải chi tiết sự cố' : 'Không tìm thấy sự cố'}
            description={error?.message || 'Kiểm tra lại mã phiếu hoặc chọn một sự cố từ danh sách.'}
            actionElement={
              error ? (
                <Button type="button" isLoading={isFetching} onClick={() => void refetch()}>
                  Thử tải lại
                </Button>
              ) : (
                <Link
                  to={ROUTES.INCIDENTS}
                  className="rounded-xs text-sm font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
                >
                  Quay lại danh sách sự cố
                </Link>
              )
            }
          />
        </div>
      )}
    </div>
  );
};

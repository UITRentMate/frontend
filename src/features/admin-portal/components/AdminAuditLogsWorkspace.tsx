import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminAuditLogsList } from '../hooks/useAdminComplaintsAudit';
import type { AdminAuditLogDetailRecord } from '../types';
import {
  buildAdminAuditLogsCsv,
  triggerCsvDownload,
} from '../utils/complaintAuditHelpers';
import { AdminAuditLogDetailModal } from './AdminAuditLogDetailModal';
import { AdminAuditLogsView } from './AdminAuditLogsView';

function AdminAuditLogsContent({
  initialTarget,
  initialActor,
}: {
  initialTarget: string;
  initialActor: string;
}) {
  const navigate = useNavigate();
  const list = useAdminAuditLogsList(initialTarget, initialActor);
  const [selectedLog, setSelectedLog] = useState<AdminAuditLogDetailRecord | null>(null);

  if (list.isLoading && list.logs.length === 0) {
    return <Loading message="Đang tải nhật ký hệ thống..." />;
  }

  if (list.isError && list.logs.length === 0) {
    return (
      <EmptyState
        title="Không thể tải nhật ký hệ thống"
        description={
          list.error instanceof Error
            ? list.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void list.refetch();
        }}
      />
    );
  }

  const handleOpenTarget = (log: AdminAuditLogDetailRecord) => {
    if (!log.targetRouteId) return;
    const encoded = encodeURIComponent(log.targetRouteId);
    if (log.targetType === 'complaint') {
      navigate(ROUTES.ADMIN_COMPLAINT_DETAIL.replace(':complaintId', encoded));
      return;
    }
    if (log.targetType === 'listing') {
      navigate(ROUTES.ADMIN_LISTING_DETAIL.replace(':listingId', encoded));
      return;
    }
    if (log.targetType === 'user') {
      navigate(ROUTES.ADMIN_USER_DETAIL.replace(':userId', encoded));
    }
  };

  const handleViewActor = (actorId: string) => {
    navigate(
      ROUTES.ADMIN_AUDIT_ACTOR_DETAIL.replace(':actorId', encodeURIComponent(actorId)),
    );
  };

  const handleExportCsv = () => {
    const csv = buildAdminAuditLogsCsv(list.filteredLogs);
    triggerCsvDownload(csv, 'rentmate-audit-logs.csv');
  };

  return (
    <>
      <AdminAuditLogsView
        logs={list.filteredLogs}
        paginatedLogs={list.paginatedLogs}
        filters={list.filters}
        currentPage={list.currentPage}
        totalPages={list.totalPages}
        pageSize={list.pageSize}
        isRefreshing={list.isFetching}
        onChangeFilters={list.updateFilters}
        onResetFilters={list.resetFilters}
        onChangePage={list.setCurrentPage}
        onChangePageSize={list.setPageSize}
        onRefresh={() => {
          void list.refetch();
        }}
        onExportCsv={handleExportCsv}
        onOpenDetail={setSelectedLog}
        onViewActor={handleViewActor}
        onOpenTarget={handleOpenTarget}
      />

      <AdminAuditLogDetailModal
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
        onViewActor={handleViewActor}
        onOpenTarget={handleOpenTarget}
      />
    </>
  );
}

export function AdminAuditLogsWorkspace() {
  const [searchParams] = useSearchParams();
  const initialTarget = searchParams.get('target') ?? '';
  const initialActor = searchParams.get('actor') ?? '';

  return (
    <AdminAuditLogsContent
      key={`${initialTarget}|${initialActor}`}
      initialTarget={initialTarget}
      initialActor={initialActor}
    />
  );
}

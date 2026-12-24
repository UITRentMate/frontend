import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminAuditActorDetail } from '../hooks/useAdminComplaintsAudit';
import type { AdminAuditLogDetailRecord } from '../types';
import {
  buildActorProfileCsv,
  triggerCsvDownload,
} from '../utils/complaintAuditHelpers';
import { AdminAuditActorDetailView } from './AdminAuditActorDetailView';
import { AdminAuditLogDetailModal } from './AdminAuditLogDetailModal';

export function AdminAuditActorDetailWorkspace() {
  const { actorId = '' } = useParams<{ actorId: string }>();
  const navigate = useNavigate();
  const detailQuery = useAdminAuditActorDetail(actorId);
  const [selectedLog, setSelectedLog] = useState<AdminAuditLogDetailRecord | null>(null);

  if (detailQuery.isLoading && !detailQuery.profile) {
    return <Loading message="Đang tải hồ sơ hoạt động tài khoản..." />;
  }

  if (detailQuery.isError && !detailQuery.profile) {
    return (
      <EmptyState
        title="Không thể tải hồ sơ hoạt động"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Quay lại nhật ký hệ thống"
        onAction={() => navigate(ROUTES.ADMIN_AUDIT_LOGS)}
      />
    );
  }

  const profile = detailQuery.profile;
  if (!profile) {
    return (
      <EmptyState
        title="Không tìm thấy hồ sơ tài khoản"
        description="Mã tài khoản không tồn tại trong hệ thống nhật ký."
        actionLabel="Quay lại nhật ký hệ thống"
        onAction={() => navigate(ROUTES.ADMIN_AUDIT_LOGS)}
      />
    );
  }

  const handleOpenTarget = (log: AdminAuditLogDetailRecord) => {
    if (!log.targetRouteId) return;
    const encoded = encodeURIComponent(log.targetRouteId);
    if (log.targetType === 'complaint') {
      navigate(ROUTES.ADMIN_COMPLAINT_DETAIL.replace(':complaintId', encoded));
    } else if (log.targetType === 'listing') {
      navigate(ROUTES.ADMIN_LISTING_DETAIL.replace(':listingId', encoded));
    } else if (log.targetType === 'user') {
      navigate(ROUTES.ADMIN_USER_DETAIL.replace(':userId', encoded));
    }
  };

  const handleExportProfileCsv = () => {
    const csv = buildActorProfileCsv(profile, detailQuery.activities);
    triggerCsvDownload(csv, `rentmate-activity-${profile.actorId}.csv`);
  };

  return (
    <>
      <AdminAuditActorDetailView
        key={profile.actorId}
        profile={profile}
        activities={detailQuery.activities}
        isRefreshing={detailQuery.isFetching}
        onBackToLogs={() => navigate(ROUTES.ADMIN_AUDIT_LOGS)}
        onRefresh={() => {
          void detailQuery.refetch();
        }}
        onExportProfileCsv={handleExportProfileCsv}
        onOpenAuditLogDetail={setSelectedLog}
        onOpenFullActorLogs={(actorCode) =>
          navigate(`${ROUTES.ADMIN_AUDIT_LOGS}?actor=${encodeURIComponent(actorCode)}`)
        }
        onOpenComplaint={(complaintId) =>
          navigate(
            ROUTES.ADMIN_COMPLAINT_DETAIL.replace(
              ':complaintId',
              encodeURIComponent(complaintId),
            ),
          )
        }
        onOpenManagedUser={(userId) =>
          navigate(
            ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(userId)),
          )
        }
      />

      <AdminAuditLogDetailModal
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
        onViewActor={() => setSelectedLog(null)}
        onOpenTarget={handleOpenTarget}
      />
    </>
  );
}

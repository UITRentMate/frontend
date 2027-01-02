import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FilePlus2,
  Lock,
  Scale,
  XCircle,
} from 'lucide-react';

import { Badge, Button, EmptyState, Loading, useToast } from '@/components/ui';
import {
  useLockAdminRoom,
  useLockAdminUser,
  useWarnAdminUser,
} from '@/features/admin-api/hooks/useAdminApi';
import {
  useInvestigateComplaint,
  useManagedComplaintDetail,
  useRequestComplaintEvidence,
  useResolveComplaint,
} from '@/features/complaints-management/hooks/useComplaintsManagement';
import { ROUTES } from '@/routes/paths';

import type { AdminReasonModalKind } from '../types';
import {
  DANGER_BADGE_CLASS,
  DANGER_BUTTON_CLASS,
  extractAdminErrorMessage,
  formatAdminDateTime,
  getAdminComplaintReasonLabel,
  getAdminComplaintStatusLabel,
  getAdminRoleLabel,
  isSafeHttpUrl,
} from '../utils/liveFormatters';
import {
  AdminEvidenceRequestModal,
  AdminImageViewerModal,
  AdminReasonDialog,
  AdminResolveComplaintModal,
  AdminStatusBanner,
} from './AdminLiveShared';

type ComplaintZoomTarget =
  | { kind: 'initial'; title: string }
  | { kind: 'extra'; title: string }
  | { kind: 'history'; index: number; createdAt: string; title: string };

export function AdminComplaintDetailWorkspace() {
  const { complaintId = '' } = useParams<{ complaintId: string }>();
  const navigate = useNavigate();

  const detailQuery = useManagedComplaintDetail(complaintId);
  const investigateMutation = useInvestigateComplaint();
  const requestEvidenceMutation = useRequestComplaintEvidence();
  const resolveMutation = useResolveComplaint();
  const warnUserMutation = useWarnAdminUser();
  const lockUserMutation = useLockAdminUser();
  const lockRoomMutation = useLockAdminRoom();

  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);
  const [resolveStatus, setResolveStatus] = useState<'RESOLVED' | 'REJECTED' | null>(null);
  const [opsModal, setOpsModal] = useState<{
    kind: AdminReasonModalKind;
    targetId: string;
    targetLabel: string;
  } | null>(null);
  const [modalError, setModalError] = useState('');
  const [zoomTarget, setZoomTarget] = useState<ComplaintZoomTarget | null>(null);
  const toast = useToast();

  useEffect(() => {
    setModalError('');
    setIsEvidenceOpen(false);
    setResolveStatus(null);
    setOpsModal(null);
    setZoomTarget(null);
  }, [complaintId]);

  if (detailQuery.isLoading && !detailQuery.data) {
    return <Loading message="Đang tải chi tiết khiếu nại..." />;
  }

  if (!detailQuery.data) {
    return (
      <EmptyState
        title="Không tìm thấy khiếu nại"
        description={extractAdminErrorMessage(detailQuery.error, 'Mã khiếu nại không hợp lệ.')}
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_COMPLAINTS)}
      />
    );
  }

  const item = detailQuery.data;
  const activeZoomUrl = (() => {
    if (!zoomTarget) return null;
    if (zoomTarget.kind === 'initial') {
      return isSafeHttpUrl(item.evidenceUrl) ? item.evidenceUrl : null;
    }
    if (zoomTarget.kind === 'extra') {
      return isSafeHttpUrl(item.extraEvidenceUrl) ? item.extraEvidenceUrl : null;
    }
    const entry =
      item.evidenceHistory[zoomTarget.index]?.createdAt === zoomTarget.createdAt
        ? item.evidenceHistory[zoomTarget.index]
        : item.evidenceHistory.find((historyItem) => historyItem.createdAt === zoomTarget.createdAt);
    return entry && isSafeHttpUrl(entry.evidenceUrl) ? entry.evidenceUrl : null;
  })();
  const isClosed = item.status === 'RESOLVED' || item.status === 'REJECTED';
  const isMutating =
    investigateMutation.isPending ||
    requestEvidenceMutation.isPending ||
    resolveMutation.isPending;
  const isOpsPending =
    warnUserMutation.isPending || lockUserMutation.isPending || lockRoomMutation.isPending;

  const handleInvestigate = async () => {
    try {
      await investigateMutation.mutateAsync(item.id);
      toast.success('Đã chuyển sang trạng thái Đang thụ lý.');
    } catch (error) {
      toast.error(extractAdminErrorMessage(error, 'Không thể tiếp nhận thụ lý.'));
    }
  };

  const handleRequestEvidence = async (recipientUserId: string, message: string) => {
    setModalError('');
    try {
      await requestEvidenceMutation.mutateAsync({
        complaintId: item.id,
        payload: { recipientUserId, message },
      });
      setIsEvidenceOpen(false);
      toast.success('Đã gửi yêu cầu bổ sung bằng chứng.');
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Không thể gửi yêu cầu.'));
    }
  };

  const handleResolve = async (resolution: string) => {
    if (!resolveStatus) return;
    setModalError('');
    try {
      await resolveMutation.mutateAsync({
        complaintId: item.id,
        payload: { status: resolveStatus, resolution },
      });
      setResolveStatus(null);
      toast.success('Đã cập nhật kết luận xử lý khiếu nại.');
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Không thể cập nhật kết luận.'));
    }
  };

  const handleOpsAction = async (value: string) => {
    if (!opsModal) return;
    setModalError('');
    try {
      if (opsModal.kind === 'warn-user') {
        await warnUserMutation.mutateAsync({
          targetUserId: opsModal.targetId,
          payload: { message: value, relatedComplaintId: item.id },
        });
        toast.success('Đã gửi cảnh báo tới người dùng.');
      } else if (opsModal.kind === 'lock-user') {
        await lockUserMutation.mutateAsync({
          targetUserId: opsModal.targetId,
          payload: { reason: value },
        });
        toast.success('Đã khóa tài khoản vi phạm.');
      } else if (opsModal.kind === 'lock-room') {
        await lockRoomMutation.mutateAsync({
          roomId: opsModal.targetId,
          payload: { reason: value },
        });
        toast.success('Đã khóa phòng vi phạm.');
      }
      setOpsModal(null);
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Không thể thực hiện thao tác quản trị.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            to={ROUTES.ADMIN_COMPLAINTS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách khiếu nại
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-text-primary">{item.subject}</h1>
            <Badge
              variant={
                item.status === 'RESOLVED'
                  ? 'success'
                  : item.status === 'NEED_MORE_INFO'
                    ? 'warning'
                    : 'info'
              }
              className={item.status === 'REJECTED' ? DANGER_BADGE_CLASS : ''}
            >
              {getAdminComplaintStatusLabel(item.status)}
            </Badge>
          </div>
          <p className="text-xs text-text-muted">
            #{item.id.slice(0, 8).toUpperCase()} • {getAdminComplaintReasonLabel(item.reason)} • Gửi lúc{' '}
            {formatAdminDateTime(item.createdAt)}
          </p>
        </div>

        {!isClosed && (
          <div className="flex flex-wrap items-center gap-2">
            {item.status === 'SUBMITTED' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={investigateMutation.isPending}
                disabled={isMutating}
                onClick={() => {
                  void handleInvestigate();
                }}
              >
                <Scale className="mr-1.5 h-4 w-4" />
                Tiếp nhận thụ lý
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={() => {
                setModalError('');
                setIsEvidenceOpen(true);
              }}
            >
              <FilePlus2 className="mr-1.5 h-4 w-4" />
              Yêu cầu bổ sung
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className={DANGER_BUTTON_CLASS}
              disabled={isMutating}
              onClick={() => {
                setModalError('');
                setResolveStatus('REJECTED');
              }}
            >
              <XCircle className="mr-1.5 h-4 w-4" />
              Từ chối
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isMutating}
              onClick={() => {
                setModalError('');
                setResolveStatus('RESOLVED');
              }}
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" />
              Giải quyết
            </Button>
          </div>
        )}
      </div>

      {item.resolution && (
        <AdminStatusBanner
          tone={item.status === 'RESOLVED' ? 'success' : 'warning'}
          message={`Kết luận xử lý: ${item.resolution}`}
        />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs space-y-3 text-xs">
            <h2 className="text-sm font-bold text-text-primary">Nội dung khiếu nại</h2>
            <p className="whitespace-pre-wrap leading-relaxed text-text-secondary">
              {item.description || 'Không có mô tả chi tiết.'}
            </p>
            {(item.evidenceUrl || item.extraEvidenceUrl) && (
              <div className="flex flex-wrap gap-3 pt-2">
                {item.evidenceUrl && isSafeHttpUrl(item.evidenceUrl) && (
                  <button
                    type="button"
                    onClick={() =>
                      setZoomTarget({ kind: 'initial', title: 'Bằng chứng ban đầu' })
                    }
                    className="overflow-hidden rounded-xl border border-border-subtle bg-canvas"
                  >
                    <img
                      src={item.evidenceUrl}
                      alt="Bằng chứng ban đầu"
                      className="h-32 w-44 object-cover"
                    />
                  </button>
                )}
                {item.extraEvidenceUrl && isSafeHttpUrl(item.extraEvidenceUrl) && (
                  <button
                    type="button"
                    onClick={() =>
                      setZoomTarget({ kind: 'extra', title: 'Bằng chứng bổ sung' })
                    }
                    className="overflow-hidden rounded-xl border border-border-subtle bg-canvas"
                  >
                    <img
                      src={item.extraEvidenceUrl}
                      alt="Bằng chứng bổ sung"
                      className="h-32 w-44 object-cover"
                    />
                  </button>
                )}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs space-y-3">
            <h2 className="text-sm font-bold text-text-primary">
              Lịch sử trao đổi bằng chứng ({item.evidenceHistory.length})
            </h2>
            {item.evidenceHistory.length === 0 ? (
              <p className="text-xs text-text-muted">Chưa có yêu cầu hoặc bằng chứng bổ sung nào.</p>
            ) : (
              <div className="space-y-2.5 text-xs">
                {item.evidenceHistory.map((entry, idx) => {
                  const safeEvidenceUrl = isSafeHttpUrl(entry.evidenceUrl)
                    ? entry.evidenceUrl
                    : null;
                  return (
                    <div
                      key={`${entry.createdAt}-${idx}`}
                      className="rounded-xl border border-border-subtle/70 bg-canvas/40 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-text-primary">
                          {entry.type === 'EVIDENCE_REQUESTED'
                            ? 'Admin yêu cầu bổ sung'
                            : 'Người dùng gửi bằng chứng'}
                        </span>
                        <span className="text-[11px] text-text-muted">
                          {formatAdminDateTime(entry.createdAt)}
                        </span>
                      </div>
                      {entry.message && <p className="mt-1 text-text-secondary">{entry.message}</p>}
                      {safeEvidenceUrl && (
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setZoomTarget({
                                kind: 'history',
                                index: idx,
                                createdAt: entry.createdAt,
                                title: 'Ảnh bằng chứng bổ sung',
                              })
                            }
                            className="overflow-hidden rounded-lg border border-border-subtle bg-white"
                          >
                            <img
                              src={safeEvidenceUrl}
                              alt="Ảnh bằng chứng"
                              className="h-20 w-28 object-cover"
                            />
                          </button>
                          <a
                            href={safeEvidenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-brand-600 hover:underline"
                          >
                            Mở ảnh bằng chứng
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 text-xs">
          <section className="space-y-3 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
            <h2 className="text-sm font-bold text-text-primary">Các bên liên quan</h2>
            <div>
              <p className="text-text-muted">Người gửi khiếu nại</p>
              <Link
                to={ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(item.reporter.id))}
                className="font-semibold text-brand-600 hover:underline"
              >
                {item.reporter.fullName} ({getAdminRoleLabel(item.reporter.role)})
              </Link>
            </div>
            {item.targetUser && (
              <div>
                <p className="text-text-muted">Tài khoản bị khiếu nại</p>
                <Link
                  to={ROUTES.ADMIN_USER_DETAIL.replace(
                    ':userId',
                    encodeURIComponent(item.targetUser.id),
                  )}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  {item.targetUser.fullName} ({getAdminRoleLabel(item.targetUser.role)})
                </Link>
              </div>
            )}
            {item.targetRoom && (
              <div>
                <p className="text-text-muted">Phòng bị khiếu nại</p>
                <Link
                  to={ROUTES.ADMIN_LISTING_DETAIL.replace(
                    ':listingId',
                    encodeURIComponent(item.targetRoom.id),
                  )}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  {item.targetRoom.roomCode} — {item.targetRoom.property.name}
                </Link>
              </div>
            )}
            <p className="text-[11px] text-text-muted">
              * Chế độ bảo vệ quyền riêng tư: email, SĐT và CCCD không trả về trong API khiếu nại.
            </p>
          </section>

          {(item.targetUser || item.targetRoom) && (
            <section className="space-y-2 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
              <h2 className="text-sm font-bold text-text-primary">
                Chế tài quản trị độc lập
              </h2>
              {item.targetUser && item.targetUser.role !== 'ADMIN' && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => {
                      setModalError('');
                      setOpsModal({
                        kind: 'warn-user',
                        targetId: item.targetUser!.id,
                        targetLabel: item.targetUser!.fullName,
                      });
                    }}
                  >
                    <AlertTriangle className="mr-2 h-4 w-4 text-warning-text" />
                    Cảnh cáo người dùng
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-danger"
                    onClick={() => {
                      setModalError('');
                      setOpsModal({
                        kind: 'lock-user',
                        targetId: item.targetUser!.id,
                        targetLabel: item.targetUser!.fullName,
                      });
                    }}
                  >
                    <Lock className="mr-2 h-4 w-4" />
                    Khóa tài khoản vi phạm
                  </Button>
                </>
              )}
              {item.targetRoom && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-danger"
                  onClick={() => {
                    setModalError('');
                    setOpsModal({
                      kind: 'lock-room',
                      targetId: item.targetRoom!.id,
                      targetLabel: `Phòng ${item.targetRoom!.roomCode}`,
                    });
                  }}
                >
                  <Lock className="mr-2 h-4 w-4" />
                  Khóa phòng bị khiếu nại
                </Button>
              )}
            </section>
          )}
        </aside>
      </div>

      {isEvidenceOpen && (
        <AdminEvidenceRequestModal
          key={`evidence-${item.id}`}
          isOpen
          reporterId={item.reporter.id}
          reporterName={item.reporter.fullName}
          targetUserId={item.targetUser?.id ?? null}
          targetUserName={item.targetUser?.fullName ?? null}
          isPending={requestEvidenceMutation.isPending}
          errorMessage={modalError}
          onClose={() => {
            setIsEvidenceOpen(false);
            setModalError('');
          }}
          onSubmit={handleRequestEvidence}
        />
      )}

      {resolveStatus && (
        <AdminResolveComplaintModal
          key={`resolve-${resolveStatus}-${item.id}`}
          isOpen
          status={resolveStatus}
          isPending={resolveMutation.isPending}
          errorMessage={modalError}
          onClose={() => {
            setResolveStatus(null);
            setModalError('');
          }}
          onSubmit={handleResolve}
        />
      )}

      {opsModal && (
        <AdminReasonDialog
          key={`${opsModal.kind}-${opsModal.targetId}`}
          isOpen
          kind={opsModal.kind}
          targetLabel={opsModal.targetLabel}
          isPending={isOpsPending}
          errorMessage={modalError}
          onClose={() => {
            setOpsModal(null);
            setModalError('');
          }}
          onSubmit={handleOpsAction}
        />
      )}

      <AdminImageViewerModal
        isOpen={Boolean(zoomTarget)}
        title={zoomTarget?.title ?? ''}
        imageUrl={activeZoomUrl}
        isRetrying={detailQuery.isFetching}
        onRetry={async () => {
          const result = await detailQuery.refetch();
          if (result.isError) {
            throw result.error instanceof Error
              ? result.error
              : new Error('Không thể tải lại ảnh.');
          }
        }}
        onClose={() => setZoomTarget(null)}
      />
    </div>
  );
}

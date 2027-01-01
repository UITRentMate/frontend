import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Maximize2, Unlock } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, useToast } from '@/components/ui';
import {
  useAdminOperationsRoomDetail,
  useLockAdminRoom,
  useUnlockAdminRoom,
} from '@/features/admin-api/hooks/useAdminApi';
import { ROUTES } from '@/routes/paths';

import type { AdminReasonModalKind } from '../types';
import {
  DANGER_BADGE_CLASS,
  DANGER_BUTTON_CLASS,
  extractAdminErrorMessage,
  formatAdminDateTime,
  formatAdminVnd,
  getAdminOccupancyLabel,
  getAdminVisibilityLabel,
  isSafeHttpUrl,
  NEUTRAL_BADGE_CLASS,
} from '../utils/liveFormatters';
import {
  AdminImageViewerModal,
  AdminReasonDialog,
  AdminStatusBanner,
} from './AdminLiveShared';

export function AdminListingDetailWorkspace() {
  const { listingId = '' } = useParams<{ listingId: string }>();
  const navigate = useNavigate();

  const detailQuery = useAdminOperationsRoomDetail(listingId);
  const lockMutation = useLockAdminRoom();
  const unlockMutation = useUnlockAdminRoom();

  const [modalKind, setModalKind] = useState<AdminReasonModalKind | null>(null);
  const [modalError, setModalError] = useState('');
  const [zoomImageId, setZoomImageId] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    setModalKind(null);
    setModalError('');
    setZoomImageId(null);
  }, [listingId]);

  if (detailQuery.isLoading && !detailQuery.data) {
    return <Loading message="Đang tải chi tiết phòng kiểm duyệt..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <EmptyState
        title="Không tìm thấy phòng trọ"
        description={extractAdminErrorMessage(detailQuery.error, 'Mã phòng không hợp lệ.')}
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_LISTINGS)}
      />
    );
  }

  const room = detailQuery.data;
  const activeZoomImage = zoomImageId
    ? room.images.find((img) => img.id === zoomImageId) ?? null
    : null;
  const activeZoomUrl =
    activeZoomImage && isSafeHttpUrl(activeZoomImage.imageUrl)
      ? activeZoomImage.imageUrl
      : null;
  const isMutating = lockMutation.isPending || unlockMutation.isPending;

  const handleSubmitModal = async (value: string) => {
    if (!modalKind) return;
    setModalError('');
    try {
      if (modalKind === 'lock-room') {
        await lockMutation.mutateAsync({ roomId: room.id, payload: { reason: value } });
        toast.success('Đã khóa phòng kiểm duyệt.');
      } else {
        await unlockMutation.mutateAsync({
          roomId: room.id,
          payload: value ? { reason: value } : undefined,
        });
        toast.success('Đã mở khóa phòng kiểm duyệt.');
      }
      setModalKind(null);
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Thao tác thất bại.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <Link
            to={ROUTES.ADMIN_LISTINGS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách tin đăng
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Phòng {room.roomCode} — {room.property.name}
            </h1>
            <Badge variant="info">{getAdminOccupancyLabel(room.occupancyStatus)}</Badge>
            <Badge
              variant={room.visibilityStatus === 'VISIBLE' ? 'success' : 'info'}
              className={room.visibilityStatus === 'VISIBLE' ? '' : NEUTRAL_BADGE_CLASS}
            >
              {getAdminVisibilityLabel(room.visibilityStatus)}
            </Badge>
            {room.adminLocked && (
              <Badge variant="warning" className={DANGER_BADGE_CLASS}>
                Đang bị khóa
              </Badge>
            )}
          </div>
          <p className="text-xs text-text-muted">{room.property.address}</p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          className={room.adminLocked ? '' : DANGER_BUTTON_CLASS}
          disabled={isMutating}
          onClick={() => {
            setModalError('');
            setModalKind(room.adminLocked ? 'unlock-room' : 'lock-room');
          }}
        >
          {room.adminLocked ? (
            <>
              <Unlock className="mr-1.5 h-4 w-4" />
              Mở khóa phòng
            </>
          ) : (
            <>
              <Lock className="mr-1.5 h-4 w-4" />
              Khóa phòng vi phạm
            </>
          )}
        </Button>
      </div>

      {room.adminLocked && room.adminLockReason && (
        <AdminStatusBanner
          tone="error"
          message={`Lý do đang khóa (${formatAdminDateTime(room.adminLockedAt)}): ${room.adminLockReason}`}
        />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold text-text-primary">
            Hình ảnh phòng ({room.images.length})
          </h2>
          {room.images.length === 0 ? (
            <p className="py-10 text-center text-xs text-text-muted">Phòng chưa có ảnh nào.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {room.images.map((img) => {
                const safeUrl = isSafeHttpUrl(img.imageUrl) ? img.imageUrl : null;
                if (!safeUrl) return null;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setZoomImageId(img.id)}
                    className="group relative overflow-hidden rounded-xl border border-border-subtle bg-canvas"
                  >
                    <img
                      src={safeUrl}
                      alt={`Ảnh phòng ${room.roomCode}`}
                      className="h-36 w-full object-cover"
                    />
                    <span className="absolute right-2 top-2 rounded-lg bg-white/90 p-1 text-text-primary opacity-0 transition group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs text-xs">
          <div>
            <h2 className="text-sm font-bold text-text-primary">Thông số phòng</h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-text-muted">Giá thuê / tháng</dt>
                <dd className="font-semibold tabular-nums">{formatAdminVnd(room.monthlyRent)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Tiền cọc yêu cầu</dt>
                <dd className="font-semibold tabular-nums">{formatAdminVnd(room.depositRequired)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Diện tích / Tối đa</dt>
                <dd className="font-semibold">{room.areaM2} m² • {room.maxOccupants} người</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Điện / Nước</dt>
                <dd className="font-semibold tabular-nums">
                  {formatAdminVnd(room.electricityRate)} / {formatAdminVnd(room.waterRate)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Khiếu nại (mở / tổng)</dt>
                <dd className="font-semibold tabular-nums text-danger">
                  {room.activeComplaintsCount} / {room.complaintsCount}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-border-subtle pt-4">
            <h2 className="text-sm font-bold text-text-primary">Chủ trọ sở hữu</h2>
            <p className="mt-2 font-semibold text-text-primary">{room.property.landlord.fullName}</p>
            <p className="text-text-secondary">{room.property.landlord.email}</p>
            <p className="text-text-secondary">{room.property.landlord.phone}</p>
            <Link
              to={ROUTES.ADMIN_USER_DETAIL.replace(
                ':userId',
                encodeURIComponent(room.property.landlord.id),
              )}
              className="mt-2 inline-block font-semibold text-brand-600 hover:underline"
            >
              Xem hồ sơ chủ trọ →
            </Link>
          </div>
        </section>
      </div>

      <AdminImageViewerModal
        isOpen={Boolean(activeZoomImage)}
        title={`Ảnh phòng ${room.roomCode}`}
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
        onClose={() => setZoomImageId(null)}
      />

      {modalKind && (
        <AdminReasonDialog
          key={`${modalKind}-${room.id}`}
          isOpen
          kind={modalKind}
          targetLabel={`${room.roomCode} — ${room.property.name}`}
          isPending={isMutating}
          errorMessage={modalError}
          onClose={() => {
            setModalKind(null);
            setModalError('');
          }}
          onSubmit={handleSubmitModal}
        />
      )}
    </div>
  );
}

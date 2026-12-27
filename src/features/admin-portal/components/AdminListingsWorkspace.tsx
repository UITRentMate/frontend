import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Lock, RefreshCw, Search, Unlock } from 'lucide-react';

import { Badge, Button, EmptyState, Loading } from '@/components/ui';
import {
  useAdminOperationsRooms,
  useLockAdminRoom,
  useUnlockAdminRoom,
} from '@/features/admin-api/hooks/useAdminApi';
import type {
  AdminRoomListItemDTO,
  AdminRoomOccupancyStatus,
  AdminRoomVisibilityStatus,
} from '@/features/admin-api/types';
import { ROUTES } from '@/routes/paths';

import type { AdminReasonModalKind } from '../types';
import {
  DANGER_BADGE_CLASS,
  extractAdminErrorMessage,
  formatAdminVnd,
  getAdminOccupancyLabel,
  getAdminVisibilityLabel,
  isSafeHttpUrl,
  NEUTRAL_BADGE_CLASS,
} from '../utils/liveFormatters';
import {
  AdminPaginationBar,
  AdminReasonDialog,
  AdminStatusBanner,
} from './AdminLiveShared';

export function AdminListingsWorkspace() {
  const [lockedFilter, setLockedFilter] = useState<'ALL' | 'true' | 'false'>('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState<'ALL' | AdminRoomVisibilityStatus>(
    'ALL',
  );
  const [occupancyFilter, setOccupancyFilter] = useState<'ALL' | AdminRoomOccupancyStatus>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const [modalState, setModalState] = useState<{
    kind: AdminReasonModalKind;
    room: AdminRoomListItemDTO;
  } | null>(null);
  const [modalError, setModalError] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  const query = useAdminOperationsRooms({
    adminLocked: lockedFilter === 'ALL' ? undefined : lockedFilter,
    visibilityStatus: visibilityFilter === 'ALL' ? undefined : visibilityFilter,
    occupancyStatus: occupancyFilter === 'ALL' ? undefined : occupancyFilter,
    keyword,
    page,
    limit: 20,
  });

  const lockMutation = useLockAdminRoom();
  const unlockMutation = useUnlockAdminRoom();
  const isMutating = lockMutation.isPending || unlockMutation.isPending;

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setKeyword(trimmed.length > 0 ? trimmed : undefined);
    setPage(1);
  };

  const handleSubmitModal = async (value: string) => {
    if (!modalState) return;
    setModalError('');
    setFeedback(null);
    try {
      if (modalState.kind === 'lock-room') {
        await lockMutation.mutateAsync({
          roomId: modalState.room.id,
          payload: { reason: value },
        });
        setFeedback({ tone: 'success', message: `Đã khóa phòng ${modalState.room.roomCode}.` });
      } else {
        await unlockMutation.mutateAsync({
          roomId: modalState.room.id,
          payload: value ? { reason: value } : undefined,
        });
        setFeedback({ tone: 'success', message: `Đã mở khóa phòng ${modalState.room.roomCode}.` });
      }
      setModalState(null);
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Thao tác kiểm duyệt thất bại.'));
    }
  };

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Quản lý & Kiểm duyệt tin đăng
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Bao gồm cả các phòng đang bị Admin khóa kiểm duyệt (GET /api/v1/admin/rooms).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={query.isFetching}
          onClick={() => {
            void query.refetch();
          }}
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {feedback && (
        <AdminStatusBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs">
        <form onSubmit={handleSearch} className="flex min-w-[240px] flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              maxLength={200}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm mã phòng, khu trọ, địa chỉ hoặc tên chủ trọ..."
              className="h-9 w-full rounded-xl border border-border-subtle bg-white pl-9 pr-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
            />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Tìm
          </Button>
        </form>

        <select
          aria-label="Lọc trạng thái khóa"
          value={lockedFilter}
          onChange={(event) => {
            setLockedFilter(event.target.value as 'ALL' | 'true' | 'false');
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs"
        >
          <option value="ALL">Tất cả kiểm duyệt</option>
          <option value="true">Đang bị khóa</option>
          <option value="false">Bình thường</option>
        </select>

        <select
          aria-label="Lọc hiển thị"
          value={visibilityFilter}
          onChange={(event) => {
            setVisibilityFilter(event.target.value as 'ALL' | AdminRoomVisibilityStatus);
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs"
        >
          <option value="ALL">Mọi hiển thị</option>
          <option value="VISIBLE">Đang hiển thị</option>
          <option value="HIDDEN">Đang ẩn</option>
        </select>

        <select
          aria-label="Lọc tình trạng thuê"
          value={occupancyFilter}
          onChange={(event) => {
            setOccupancyFilter(event.target.value as 'ALL' | AdminRoomOccupancyStatus);
            setPage(1);
          }}
          className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs"
        >
          <option value="ALL">Mọi tình trạng</option>
          <option value="VACANT">Còn trống</option>
          <option value="HELD">Giữ chỗ</option>
          <option value="RENTED">Đang thuê</option>
          <option value="MAINTENANCE">Bảo trì</option>
        </select>
      </div>

      {query.isLoading && !query.data ? (
        <Loading message="Đang tải danh sách phòng kiểm duyệt..." />
      ) : query.isError && !query.data ? (
        <div className="space-y-3">
          <AdminStatusBanner
            tone="error"
            message={extractAdminErrorMessage(query.error, 'Không thể tải danh sách tin đăng.')}
          />
          <EmptyState
            title="Không thể tải danh sách tin đăng"
            description="Hãy điều chỉnh bộ lọc phía trên hoặc nhấn thử lại."
            actionLabel="Thử lại"
            onAction={() => {
              void query.refetch();
            }}
          />
        </div>
      ) : (
        <>
          {query.isError && (
            <AdminStatusBanner
              tone="error"
              message={extractAdminErrorMessage(query.error, 'Không thể làm mới danh sách tin đăng.')}
            />
          )}

          {items.length === 0 ? (
            <EmptyState
              title="Không có phòng trọ phù hợp"
              description="Thử thay đổi bộ lọc hoặc làm mới danh sách."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-white shadow-soft-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-canvas/60 text-text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Phòng / Khu trọ</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Chủ trọ</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Giá thuê</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Khiếu nại</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {items.map((room) => {
                    const thumb = isSafeHttpUrl(room.thumbnailUrl) ? room.thumbnailUrl : null;
                    return (
                      <tr key={room.id} className="hover:bg-canvas/40">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-canvas">
                              {thumb && (
                                <img src={thumb} alt={room.roomCode} className="h-full w-full object-cover" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-text-primary">
                                {room.roomCode} • {room.property.name}
                              </p>
                              <p className="truncate text-[11px] text-text-muted">
                                {room.property.address}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-text-primary">
                            {room.property.landlord.fullName}
                          </p>
                          <p className="text-[11px] text-text-muted">{room.property.landlord.phone}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-semibold tabular-nums text-text-primary">
                          {formatAdminVnd(room.monthlyRent)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex flex-wrap items-center gap-1">
                            <Badge variant="info">{getAdminOccupancyLabel(room.occupancyStatus)}</Badge>
                            <Badge
                              variant={room.visibilityStatus === 'VISIBLE' ? 'success' : 'info'}
                              className={room.visibilityStatus === 'VISIBLE' ? '' : NEUTRAL_BADGE_CLASS}
                            >
                              {getAdminVisibilityLabel(room.visibilityStatus)}
                            </Badge>
                            {room.adminLocked && (
                              <Badge variant="warning" className={DANGER_BADGE_CLASS}>
                                Đã khóa
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-text-secondary">
                          {room.complaintsCount}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={ROUTES.ADMIN_LISTING_DETAIL.replace(
                                ':listingId',
                                encodeURIComponent(room.id),
                              )}
                              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-2.5 py-1.5 text-xs font-semibold text-text-primary hover:bg-canvas"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Chi tiết
                            </Link>
                            {room.adminLocked ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setModalError('');
                                  setModalState({ kind: 'unlock-room', room });
                                }}
                                aria-label={`Mở khóa phòng ${room.roomCode}`}
                                className="rounded-lg border border-success-border bg-success-soft p-1.5 text-secondary-700 hover:brightness-95"
                              >
                                <Unlock className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setModalError('');
                                  setModalState({ kind: 'lock-room', room });
                                }}
                                aria-label={`Khóa phòng ${room.roomCode}`}
                                className="rounded-lg border border-danger-border bg-danger-soft p-1.5 text-danger hover:brightness-95"
                              >
                                <Lock className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <AdminPaginationBar
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            isFetching={query.isFetching}
            onChangePage={setPage}
          />
        </>
      )}

      {modalState && (
        <AdminReasonDialog
          key={`${modalState.kind}-${modalState.room.id}`}
          isOpen
          kind={modalState.kind}
          targetLabel={`${modalState.room.roomCode} — ${modalState.room.property.name}`}
          isPending={isMutating}
          errorMessage={modalError}
          onClose={() => {
            setModalState(null);
            setModalError('');
          }}
          onSubmit={handleSubmitModal}
        />
      )}
    </div>
  );
}

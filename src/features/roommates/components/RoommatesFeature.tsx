import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  MessageSquare,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';

import { Badge, Button, buttonClassName, EmptyState, Loading, UserAvatar, useToast } from '@/components/ui';
import { useConversationMutations } from '@/features/conversations-api/hooks/useConversations';
import {
  useMyRoommateProfileApi,
  useRoommateCandidatesApi,
  useRoommateConnectionMutations,
  useRoommateConnectionsApi,
} from '@/features/roommate-matching-api/hooks/useRoommateMatching';
import type {
  LiveRoommateConnectionTab,
  LiveRoommateMainTab,
  RoommateCandidatesQueryParams,
  RoommateConnectionsQueryParams,
  RoommateGender,
  SleepSchedule,
} from '@/features/roommate-matching-api/types';
import {
  formatBudgetVnd,
  getConnectionStatusLabel,
  getGenderLabel,
  getSleepLabel,
} from '@/features/roommate-matching-api/utils/liveFormatters';
import { ROUTES } from '@/routes/paths';
import { isApiNotFoundError } from '@/utils/contractValidators';

const CONNECTION_FILTER_TABS: ReadonlyArray<{
  value: LiveRoommateConnectionTab;
  label: string;
}> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'RECEIVED', label: 'Lời mời đến' },
  { value: 'SENT', label: 'Đã gửi' },
  { value: 'ACCEPTED', label: 'Đã kết nối' },
];

function buildConnectionsTabQuery(
  tab: LiveRoommateConnectionTab,
): RoommateConnectionsQueryParams {
  switch (tab) {
    case 'RECEIVED':
      return { direction: 'RECEIVED', page: 1, pageSize: 50 };
    case 'SENT':
      return { direction: 'SENT', page: 1, pageSize: 50 };
    case 'ACCEPTED':
      return { direction: 'ALL', status: 'ACCEPTED', page: 1, pageSize: 50 };
    default:
      return { direction: 'ALL', page: 1, pageSize: 50 };
  }
}

export function RoommatesFeature() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<LiveRoommateMainTab>('candidates');
  const [connectionTab, setConnectionTab] = useState<LiveRoommateConnectionTab>('ALL');
  const [districtInput, setDistrictInput] = useState('');
  const [universityInput, setUniversityInput] = useState('');
  const [minBudgetInput, setMinBudgetInput] = useState('');
  const [maxBudgetInput, setMaxBudgetInput] = useState('');
  const [preferredGender, setPreferredGender] = useState<'' | RoommateGender>('');
  const [sleepSchedule, setSleepSchedule] = useState<'' | SleepSchedule>('');
  const [smokingFilter, setSmokingFilter] = useState<'' | 'true' | 'false'>('');
  const [hasPetsFilter, setHasPetsFilter] = useState<'' | 'true' | 'false'>('');
  const [appliedFilters, setAppliedFilters] = useState<RoommateCandidatesQueryParams>({});
  const [page, setPage] = useState(1);
  const toast = useToast();

  const profileQuery = useMyRoommateProfileApi();
  const hasProfile = Boolean(profileQuery.data);

  const candidatesQuery = useRoommateCandidatesApi(
    { ...appliedFilters, page, pageSize: 12 },
    hasProfile,
  );
  const sentQuery = useRoommateConnectionsApi(
    { direction: 'SENT', page: 1, pageSize: 50 },
    hasProfile,
  );
  const allConnectionsQuery = useRoommateConnectionsApi(
    { direction: 'ALL', page: 1, pageSize: 50 },
    hasProfile,
  );
  const tabConnectionsQuery = useRoommateConnectionsApi(
    buildConnectionsTabQuery(connectionTab),
    hasProfile && activeTab === 'connections' && connectionTab !== 'ALL',
  );

  const activeConnectionsQuery =
    connectionTab === 'ALL' ? allConnectionsQuery : tabConnectionsQuery;

  const { createConnection, acceptConnection, rejectConnection, cancelConnection } =
    useRoommateConnectionMutations();
  const { openConversation } = useConversationMutations();

  const allConnectionItems = allConnectionsQuery.data?.items ?? [];
  const activeInboxCount = allConnectionItems.filter(
    (c) => c.status !== 'REJECTED' && c.status !== 'CANCELLED',
  ).length;
  const connectionByProfileId = new Map<
    string,
    { status: string; direction: string }
  >();
  for (const conn of allConnectionItems) {
    if (conn.status === 'PENDING' || conn.status === 'ACCEPTED') {
      connectionByProfileId.set(conn.counterpart.profileId, {
        status: conn.status,
        direction: conn.direction,
      });
    }
  }
  for (const conn of sentQuery.data?.items ?? []) {
    if (
      (conn.status === 'PENDING' || conn.status === 'ACCEPTED') &&
      !connectionByProfileId.has(conn.receiverProfileId)
    ) {
      connectionByProfileId.set(conn.receiverProfileId, {
        status: conn.status,
        direction: 'SENT',
      });
    }
  }
  const [districtError, setDistrictError] = useState<string | null>(null);

  const handleApplyFilters = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedDistrict = districtInput.trim();
    if (trimmedDistrict.length === 1) {
      setDistrictError('Vui lòng nhập ít nhất 2 ký tự cho khu vực (hoặc để trống).');
      return;
    }
    setDistrictError(null);
    const minNum = Number(minBudgetInput);
    const maxNum = Number(maxBudgetInput);
    const minBudget =
      minBudgetInput.trim() && Number.isFinite(minNum) && minNum >= 0
        ? minNum
        : undefined;
    const maxBudget =
      maxBudgetInput.trim() && Number.isFinite(maxNum) && maxNum > 0
        ? maxNum
        : undefined;

    if (minBudget !== undefined && maxBudget !== undefined && minBudget > maxBudget) {
      toast.error('Ngân sách tối thiểu không được lớn hơn ngân sách tối đa.');
      return;
    }

    setAppliedFilters({
      district: trimmedDistrict || undefined,
      university: universityInput.trim() || undefined,
      minBudget,
      maxBudget,
      preferredGender: preferredGender || undefined,
      sleepSchedule: sleepSchedule || undefined,
      smoking: smokingFilter === '' ? undefined : smokingFilter === 'true',
      hasPets: hasPetsFilter === '' ? undefined : hasPetsFilter === 'true',
    });
    setPage(1);
  };

  const handleConnect = async (receiverProfileId: string, name: string) => {
    try {
      await createConnection.mutateAsync({ receiverProfileId });
      toast.success(`Đã gửi lời mời kết nối tới ${name}.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể gửi lời mời kết nối.',
      );
    }
  };

  const handleConnectionAction = async (
    action: 'accept' | 'reject' | 'cancel',
    connectionId: string,
    counterpartName: string,
  ) => {
    try {
      if (action === 'accept') {
        await acceptConnection.mutateAsync(connectionId);
        toast.success(`Đã chấp nhận lời mời kết nối từ ${counterpartName}.`);
      } else if (action === 'reject') {
        await rejectConnection.mutateAsync(connectionId);
        toast.success(`Đã từ chối lời mời kết nối từ ${counterpartName}.`);
      } else {
        await cancelConnection.mutateAsync(connectionId);
        toast.success(`Đã hủy lời mời kết nối tới ${counterpartName}.`);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể cập nhật lời mời kết nối.',
      );
    }
  };

  const handleOpenChat = async (connectionId: string) => {
    try {
      const conv = await openConversation.mutateAsync({
        relatedType: 'ROOMMATE_CONNECTION',
        relatedId: connectionId,
      });
      navigate(ROUTES.MESSAGE_DETAIL.replace(':id', encodeURIComponent(conv.id)));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể mở cuộc trò chuyện.');
    }
  };

  if (profileQuery.isLoading) {
    return <Loading message="Đang tải hồ sơ ở ghép..." />;
  }

  if (profileQuery.isError && !isApiNotFoundError(profileQuery.error)) {
    return (
      <EmptyState
        title="Không thể tải hồ sơ ở ghép"
        description={
          profileQuery.error instanceof Error
            ? profileQuery.error.message
            : 'Đã xảy ra lỗi khi tải thông tin. Vui lòng thử lại.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void profileQuery.refetch();
        }}
      />
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Tìm bạn ở ghép
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Khám phá ứng viên phù hợp thói quen sinh hoạt và quản lý kết nối 1–1.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={ROUTES.ROOMMATE_GROUPS}
            className={buttonClassName({ variant: 'outline', size: 'md', className: 'gap-1.5' })}
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            Nhóm ở ghép
          </Link>
          <Link
            to={ROUTES.ROOMMATE_PROFILE}
            className={buttonClassName({ variant: 'primary', size: 'md', className: 'gap-1.5' })}
          >
            Hồ sơ ở ghép của tôi
          </Link>
        </div>
      </div>

      <div className="flex w-fit items-center gap-1.5 rounded-xl border border-border-subtle bg-white p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('candidates')}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === 'candidates'
              ? 'bg-brand-500 text-white'
              : 'text-text-secondary hover:bg-canvas'
          }`}
        >
          Khám phá ứng viên
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('connections')}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === 'connections'
              ? 'bg-brand-500 text-white'
              : 'text-text-secondary hover:bg-canvas'
          }`}
        >
          Hộp thư kết nối ({activeInboxCount})
        </button>
      </div>

      {activeTab === 'candidates' ? (
        !hasProfile ? (
          <div className="rounded-lg border border-zinc-200 bg-white px-6 py-10 text-center">
            <Users className="mx-auto mb-3 size-8 text-brand" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">
              Tạo hồ sơ ở ghép để bắt đầu lọc ứng viên
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
              Hệ thống so khớp hai chiều theo ngân sách, khu vực và thói quen nên cần hồ sơ cá
              nhân trước khi hiển thị ứng viên phù hợp.
            </p>
            <Link
              to={ROUTES.ROOMMATE_PROFILE}
              className="mt-5 inline-flex min-h-10 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white transition hover:bg-[#14229c]"
            >
              Tạo hồ sơ ở ghép →
            </Link>
          </div>
        ) : (
        <div className="space-y-4">
          <form
            onSubmit={handleApplyFilters}
            className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-1">
              <input
                type="text"
                value={districtInput}
                onChange={(event) => {
                  setDistrictInput(event.target.value);
                  if (districtError) setDistrictError(null);
                }}
                placeholder="Khu vực (vd: Thủ Đức)"
                aria-invalid={Boolean(districtError)}
                className={`h-9 w-full rounded-xl border px-3 text-xs focus:outline-none ${
                  districtError ? 'border-danger focus:border-danger' : 'border-border-subtle focus:border-brand-500'
                }`}
              />
              {districtError && (
                <p role="alert" className="text-[11px] font-medium text-danger">
                  {districtError}
                </p>
              )}
            </div>
            <input
              type="text"
              value={universityInput}
              onChange={(event) => setUniversityInput(event.target.value)}
              placeholder="Trường đại học"
              className="h-9 rounded-xl border border-border-subtle px-3 text-xs focus:border-brand-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={minBudgetInput}
              onChange={(event) => setMinBudgetInput(event.target.value)}
              placeholder="Ngân sách tối thiểu (VNĐ)"
              className="h-9 rounded-xl border border-border-subtle px-3 text-xs focus:border-brand-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxBudgetInput}
              onChange={(event) => setMaxBudgetInput(event.target.value)}
              placeholder="Ngân sách tối đa (VNĐ)"
              className="h-9 rounded-xl border border-border-subtle px-3 text-xs focus:border-brand-500 focus:outline-none"
            />
            <select
              aria-label="Lọc giới tính"
              value={preferredGender}
              onChange={(event) => setPreferredGender(event.target.value as '' | RoommateGender)}
              className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs"
            >
              <option value="">Mọi giới tính</option>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
            </select>
            <select
              aria-label="Lọc giờ ngủ"
              value={sleepSchedule}
              onChange={(event) => setSleepSchedule(event.target.value as '' | SleepSchedule)}
              className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs"
            >
              <option value="">Mọi giờ ngủ</option>
              <option value="EARLY">Ngủ sớm</option>
              <option value="FLEXIBLE">Linh hoạt</option>
              <option value="LATE">Thức khuya</option>
            </select>
            <select
              aria-label="Lọc hút thuốc"
              value={smokingFilter}
              onChange={(event) => setSmokingFilter(event.target.value as '' | 'true' | 'false')}
              className="h-9 rounded-xl border border-border-subtle bg-white px-3 text-xs"
            >
              <option value="">Hút thuốc: Bất kỳ</option>
              <option value="false">Không hút thuốc</option>
              <option value="true">Có hút thuốc</option>
            </select>
            <div className="flex items-center gap-2">
              <select
                aria-label="Lọc thú cưng"
                value={hasPetsFilter}
                onChange={(event) => setHasPetsFilter(event.target.value as '' | 'true' | 'false')}
                className="h-9 flex-1 rounded-xl border border-border-subtle bg-white px-3 text-xs"
              >
                <option value="">Thú cưng: Bất kỳ</option>
                <option value="false">Không nuôi thú</option>
                <option value="true">Có thú cưng</option>
              </select>
              <Button type="submit" variant="primary" size="sm" className="h-9 shrink-0">
                <Search className="mr-1.5 h-3.5 w-3.5" />
                Lọc
              </Button>
            </div>
          </form>

          {candidatesQuery.isLoading ? (
            <Loading message="Đang tìm kiếm ứng viên phù hợp..." />
          ) : candidatesQuery.isError ? (
            <EmptyState
              title="Không thể tải danh sách ứng viên"
              description={
                candidatesQuery.error instanceof Error
                  ? candidatesQuery.error.message
                  : 'Vui lòng thử lại sau.'
              }
              actionLabel="Thử lại"
              onAction={() => {
                void candidatesQuery.refetch();
              }}
            />
          ) : (candidatesQuery.data?.items ?? []).length === 0 ? (
            <EmptyState
              title="Chưa tìm thấy ứng viên phù hợp"
              description="Thử mở rộng khu vực hoặc ngân sách tìm kiếm."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(candidatesQuery.data?.items ?? []).map((candidate) => {
                const existingConn = connectionByProfileId.get(candidate.id);
                const isAccepted = existingConn?.status === 'ACCEPTED';
                const isIncoming = existingConn?.status === 'PENDING' && existingConn.direction === 'RECEIVED';
                const isSent = existingConn?.status === 'PENDING' && existingConn.direction === 'SENT';
                const connectDisabled = isAccepted || isSent || createConnection.isPending;
                const connectLabel = isAccepted
                  ? 'Đã kết nối'
                  : isIncoming
                    ? 'Chờ bạn duyệt'
                    : isSent
                      ? 'Đã gửi'
                      : 'Kết nối';
                return (
                  <article
                    key={candidate.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={candidate.displayName}
                            avatarUrl={candidate.avatarUrl ?? undefined}
                            sizeClassName="h-10 w-10 text-xs"
                          />
                          <div className="min-w-0">
                            <Link
                              to={ROUTES.ROOMMATE_DETAIL.replace(
                                ':candidateId',
                                encodeURIComponent(candidate.id),
                              )}
                              className="truncate font-heading text-sm font-bold text-text-primary hover:text-brand-600"
                            >
                              {candidate.displayName}
                            </Link>
                            <p className="truncate text-[11px] text-text-muted">
                              {candidate.university || 'Sinh viên'} • {getGenderLabel(candidate.gender)}
                            </p>
                          </div>
                        </div>
                        <Badge variant="success">{candidate.matchScore}% hợp</Badge>
                      </div>

                      <div className="space-y-1 text-xs text-text-secondary">
                        <p>Khu vực: <strong className="text-text-primary">{candidate.districtKeyword}</strong></p>
                        <p>Ngân sách: <strong className="text-text-primary">{formatBudgetVnd(candidate.maxBudget)}</strong></p>
                        <p>Thói quen: {getSleepLabel(candidate.sleepSchedule)} • {candidate.smoking ? 'Có hút thuốc' : 'Không hút thuốc'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <Link
                        to={ROUTES.ROOMMATE_DETAIL.replace(
                          ':candidateId',
                          encodeURIComponent(candidate.id),
                        )}
                        className="flex-1 rounded-xl border border-border-subtle px-3 py-2 text-center text-xs font-semibold text-text-primary hover:bg-canvas"
                      >
                        Chi tiết
                      </Link>
                      <Button
                        type="button"
                        variant={existingConn ? 'outline' : 'primary'}
                        size="sm"
                        disabled={connectDisabled}
                        onClick={() => {
                          if (isIncoming) {
                            setActiveTab('connections');
                            setConnectionTab('RECEIVED');
                            return;
                          }
                          void handleConnect(candidate.id, candidate.displayName);
                        }}
                      >
                        <UserPlus className="mr-1 h-3.5 w-3.5" />
                        {connectLabel}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {(candidatesQuery.data?.totalPages ?? 1) > 1 && (
            <div className="flex items-center justify-end gap-2 text-xs">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Trước
              </Button>
              <span>Trang {page}/{candidatesQuery.data?.totalPages}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= (candidatesQuery.data?.totalPages ?? 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                Sau
              </Button>
            </div>
          )}
        </div>
        )
      ) : !hasProfile ? (
        <EmptyState
          title="Cần tạo hồ sơ ở ghép trước"
          description="Hãy hoàn thiện hồ sơ ở ghép để xem và quản lý các lời mời kết nối."
          actionLabel="Tạo hồ sơ ở ghép"
          onAction={() => navigate(ROUTES.ROOMMATE_PROFILE)}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border-subtle bg-white p-1.5 w-fit">
            {CONNECTION_FILTER_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setConnectionTab(tab.value)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  connectionTab === tab.value
                    ? 'bg-brand-500 text-white'
                    : 'text-text-secondary hover:bg-canvas'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeConnectionsQuery.isLoading ? (
            <Loading message="Đang tải hộp thư kết nối..." />
          ) : activeConnectionsQuery.isError ? (
            <EmptyState
              title="Không thể tải danh sách kết nối"
              description={
                activeConnectionsQuery.error instanceof Error
                  ? activeConnectionsQuery.error.message
                  : 'Vui lòng thử lại sau.'
              }
              actionLabel="Thử lại"
              onAction={() => {
                void activeConnectionsQuery.refetch();
              }}
            />
          ) : (activeConnectionsQuery.data?.items ?? []).length === 0 ? (
            <EmptyState
              title="Chưa có lời mời kết nối nào"
              description="Khi bạn gửi hoặc nhận lời mời kết nối 1–1, danh sách sẽ hiển thị tại đây."
            />
          ) : (
            <div className="space-y-3">
              {(activeConnectionsQuery.data?.items ?? []).map((conn) => (
                <article
                  key={conn.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={conn.counterpart.displayName}
                      avatarUrl={conn.counterpart.avatarUrl ?? undefined}
                      sizeClassName="h-10 w-10 text-xs"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-text-primary">
                          {conn.counterpart.displayName}
                        </p>
                        <Badge variant={conn.status === 'ACCEPTED' ? 'success' : 'info'}>
                          {getConnectionStatusLabel(conn.status)}
                        </Badge>
                        <span className="text-[11px] text-text-muted">
                          {conn.direction === 'RECEIVED' ? 'Lời mời đến' : 'Đã gửi'}
                        </span>
                      </div>
                      <p className="text-xs text-text-muted">
                        {conn.counterpart.districtKeyword} • {formatBudgetVnd(conn.counterpart.maxBudget)}
                        {conn.counterpart.isPhoneUnlocked && conn.counterpart.phone
                          ? ` • SĐT: ${conn.counterpart.phone}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {conn.status === 'PENDING' && conn.direction === 'RECEIVED' && (
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={acceptConnection.isPending || rejectConnection.isPending}
                          onClick={() => {
                            void handleConnectionAction(
                              'accept',
                              conn.id,
                              conn.counterpart.displayName,
                            );
                          }}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" />
                          Chấp nhận
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={acceptConnection.isPending || rejectConnection.isPending}
                          onClick={() => {
                            void handleConnectionAction(
                              'reject',
                              conn.id,
                              conn.counterpart.displayName,
                            );
                          }}
                        >
                          Từ chối
                        </Button>
                      </>
                    )}
                    {conn.status === 'PENDING' && conn.direction === 'SENT' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={cancelConnection.isPending}
                        onClick={() => {
                          void handleConnectionAction(
                            'cancel',
                            conn.id,
                            conn.counterpart.displayName,
                          );
                        }}
                      >
                        Hủy lời mời
                      </Button>
                    )}
                    {conn.status === 'ACCEPTED' && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        isLoading={openConversation.isPending}
                        onClick={() => {
                          void handleOpenChat(conn.id);
                        }}
                      >
                        <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
                        Nhắn tin
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default RoommatesFeature;

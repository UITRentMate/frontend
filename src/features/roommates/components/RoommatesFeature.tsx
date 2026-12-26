import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  MessageSquare,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import { useConversationMutations } from '@/features/conversations-api/hooks/useConversations';
import {
  useMyRoommateProfileApi,
  useRoommateCandidatesApi,
  useRoommateConnectionMutations,
  useRoommateConnectionsApi,
} from '@/features/roommate-matching-api/hooks/useRoommateMatching';
import type {
  LiveRoommateMainTab,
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

export function RoommatesFeature() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<LiveRoommateMainTab>('candidates');
  const [districtInput, setDistrictInput] = useState('');
  const [universityInput, setUniversityInput] = useState('');
  const [maxBudgetInput, setMaxBudgetInput] = useState('');
  const [preferredGender, setPreferredGender] = useState<'' | RoommateGender>('');
  const [sleepSchedule, setSleepSchedule] = useState<'' | SleepSchedule>('');
  const [appliedFilters, setAppliedFilters] = useState<{
    district?: string;
    university?: string;
    maxBudget?: number;
    preferredGender?: RoommateGender;
    sleepSchedule?: SleepSchedule;
  }>({});
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  const profileQuery = useMyRoommateProfileApi();
  const hasProfile = Boolean(profileQuery.data);

  const candidatesQuery = useRoommateCandidatesApi(
    { ...appliedFilters, page, pageSize: 12 },
    hasProfile,
  );
  const sentQuery = useRoommateConnectionsApi({ direction: 'SENT', page: 1, pageSize: 50 });
  const allConnectionsQuery = useRoommateConnectionsApi({ direction: 'ALL', page: 1, pageSize: 50 });

  const { createConnection, acceptConnection, rejectConnection, cancelConnection } =
    useRoommateConnectionMutations();
  const { openConversation } = useConversationMutations();

  const sentProfileIds = new Set(
    (sentQuery.data?.items ?? [])
      .filter((c) => c.status === 'PENDING' || c.status === 'ACCEPTED')
      .map((c) => c.receiverProfileId),
  );

  const handleApplyFilters = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const budgetNum = Number(maxBudgetInput);
    setAppliedFilters({
      district: districtInput.trim() || undefined,
      university: universityInput.trim() || undefined,
      maxBudget: maxBudgetInput.trim() && Number.isFinite(budgetNum) && budgetNum > 0
        ? budgetNum
        : undefined,
      preferredGender: preferredGender || undefined,
      sleepSchedule: sleepSchedule || undefined,
    });
    setPage(1);
  };

  const handleConnect = async (receiverProfileId: string, name: string) => {
    setFeedback(null);
    try {
      await createConnection.mutateAsync({ receiverProfileId });
      setFeedback({ tone: 'success', message: `Đã gửi lời mời kết nối tới ${name}.` });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể gửi lời mời kết nối.',
      });
    }
  };

  const handleOpenChat = async (connectionId: string) => {
    setFeedback(null);
    try {
      const conv = await openConversation.mutateAsync({
        relatedType: 'ROOMMATE_CONNECTION',
        relatedId: connectionId,
      });
      navigate(ROUTES.MESSAGE_DETAIL.replace(':id', encodeURIComponent(conv.id)));
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể mở cuộc trò chuyện.',
      });
    }
  };

  if (profileQuery.isLoading) {
    return <Loading message="Đang tải hồ sơ ở ghép..." />;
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-canvas"
          >
            <Users className="h-4 w-4 text-brand-500" />
            Nhóm ở ghép
          </Link>
          <Link
            to={ROUTES.ROOMMATE_PROFILE}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
          >
            Hồ sơ ở ghép của tôi
          </Link>
        </div>
      </div>

      {!hasProfile && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-xs font-medium text-warning-text"
        >
          <span>Bạn chưa tạo hồ sơ ở ghép. Hãy hoàn thiện hồ sơ để xem độ tương thích và kết nối.</span>
          <Link to={ROUTES.ROOMMATE_PROFILE} className="font-bold underline">
            Tạo hồ sơ ngay →
          </Link>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.tone === 'error'
              ? 'border-danger-border bg-danger-soft text-danger'
              : 'border-success-border bg-success-soft text-secondary-700'
          }`}
        >
          <span>{feedback.message}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Đóng thông báo">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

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
          Hộp thư kết nối ({allConnectionsQuery.data?.totalItems ?? 0})
        </button>
      </div>

      {activeTab === 'candidates' ? (
        <div className="space-y-4">
          <form
            onSubmit={handleApplyFilters}
            className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs sm:grid-cols-2 lg:grid-cols-6"
          >
            <input
              type="text"
              value={districtInput}
              onChange={(event) => setDistrictInput(event.target.value)}
              placeholder="Khu vực (vd: Thủ Đức)"
              className="h-9 rounded-xl border border-border-subtle px-3 text-xs focus:border-brand-500 focus:outline-none"
            />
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
            <Button type="submit" variant="primary" size="sm" className="h-9">
              <Search className="mr-1.5 h-3.5 w-3.5" />
              Lọc
            </Button>
          </form>

          {!hasProfile ? null : candidatesQuery.isLoading ? (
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
                const alreadySent = sentProfileIds.has(candidate.id);
                return (
                  <article
                    key={candidate.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={candidate.displayName} sizeClassName="h-10 w-10 text-xs" />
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
                        variant={alreadySent ? 'outline' : 'primary'}
                        size="sm"
                        disabled={alreadySent || createConnection.isPending}
                        onClick={() => {
                          void handleConnect(candidate.id, candidate.displayName);
                        }}
                      >
                        <UserPlus className="mr-1 h-3.5 w-3.5" />
                        {alreadySent ? 'Đã gửi' : 'Kết nối'}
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
      ) : allConnectionsQuery.isLoading ? (
        <Loading message="Đang tải hộp thư kết nối..." />
      ) : (allConnectionsQuery.data?.items ?? []).length === 0 ? (
        <EmptyState
          title="Chưa có lời mời kết nối nào"
          description="Khi bạn gửi hoặc nhận lời mời kết nối 1–1, danh sách sẽ hiển thị tại đây."
        />
      ) : (
        <div className="space-y-3">
          {(allConnectionsQuery.data?.items ?? []).map((conn) => (
            <article
              key={conn.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-white p-4 shadow-soft-xs"
            >
              <div className="flex items-center gap-3">
                <UserAvatar name={conn.counterpart.displayName} sizeClassName="h-10 w-10 text-xs" />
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
                      disabled={acceptConnection.isPending}
                      onClick={() => {
                        void acceptConnection.mutateAsync(conn.id);
                      }}
                    >
                      <Check className="mr-1 h-3.5 w-3.5" />
                      Chấp nhận
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={rejectConnection.isPending}
                      onClick={() => {
                        void rejectConnection.mutateAsync(conn.id);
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
                      void cancelConnection.mutateAsync(conn.id);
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
    </section>
  );
}

export default RoommatesFeature;

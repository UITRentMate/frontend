import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Crown,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import {
  useMyRoommateGroupApi,
  useMyRoommateProfileApi,
  useRoommateConnectionsApi,
  useRoommateGroupInvitationsApi,
  useRoommateGroupMutations,
} from '@/features/roommate-matching-api/hooks/useRoommateMatching';
import type { LiveGroupConfirmAction } from '@/features/roommate-matching-api/types';
import {
  formatBudgetVnd,
  getGroupStatusLabel,
} from '@/features/roommate-matching-api/utils/liveFormatters';
import { ROUTES } from '@/routes/paths';
import { isApiNotFoundError } from '@/utils/contractValidators';

function getGroupConfirmText(action: LiveGroupConfirmAction): string {
  switch (action.kind) {
    case 'leave':
      return 'Xác nhận rời khỏi nhóm ở ghép này?';
    case 'dissolve':
      return 'Xác nhận giải tán nhóm ở ghép? Tất cả thành viên sẽ rời nhóm.';
    case 'remove':
      return `Xác nhận gỡ ${action.memberName} khỏi nhóm?`;
    case 'transfer':
      return `Xác nhận chuyển quyền trưởng nhóm cho ${action.memberName}?`;
  }
}

export function RoommateGroupsFeature() {
  const navigate = useNavigate();
  const profileQuery = useMyRoommateProfileApi();
  const hasProfile = Boolean(profileQuery.data);

  const groupQuery = useMyRoommateGroupApi(hasProfile);
  const myProfile = profileQuery.data;
  const group =
    groupQuery.error && isApiNotFoundError(groupQuery.error)
      ? null
      : (groupQuery.data ?? null);
  const isLeader = Boolean(group && myProfile && group.leaderProfileId === myProfile.id);
  const isLocked = group?.status === 'LOCKED_IN_RENTAL';
  const canInviteMembers = Boolean(
    group && isLeader && !isLocked && group.activeMemberCount < group.maxMembers,
  );

  const receivedInvitationsQuery = useRoommateGroupInvitationsApi(
    { direction: 'RECEIVED', status: 'PENDING', page: 1, pageSize: 20 },
    hasProfile,
  );
  const sentInvitationsQuery = useRoommateGroupInvitationsApi(
    { direction: 'SENT', status: 'PENDING', page: 1, pageSize: 20 },
    hasProfile,
  );
  const acceptedConnectionsQuery = useRoommateConnectionsApi(
    { status: 'ACCEPTED', direction: 'ALL', page: 1, pageSize: 50 },
    hasProfile && canInviteMembers,
  );

  const {
    createGroup,
    joinByCode,
    createInvitation,
    respondInvitation,
    transferLeader,
    leaveGroup,
    removeMember,
    dissolveGroup,
  } = useRoommateGroupMutations();

  const [name, setName] = useState('');
  const [districtKeyword, setDistrictKeyword] = useState('');
  const [budgetPerPerson, setBudgetPerPerson] = useState('3000000');
  const [maxMembers, setMaxMembers] = useState('2');
  const [description, setDescription] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [confirmAction, setConfirmAction] = useState<LiveGroupConfirmAction | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  if (profileQuery.isLoading || (hasProfile && groupQuery.isLoading)) {
    return <Loading message="Đang tải thông tin nhóm ở ghép..." />;
  }

  if (profileQuery.isError && !isApiNotFoundError(profileQuery.error)) {
    return (
      <EmptyState
        title="Không thể tải hồ sơ ở ghép"
        description={
          profileQuery.error instanceof Error
            ? profileQuery.error.message
            : 'Vui lòng thử lại sau.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void profileQuery.refetch();
        }}
      />
    );
  }

  if (hasProfile && groupQuery.isError && !isApiNotFoundError(groupQuery.error)) {
    return (
      <EmptyState
        title="Không thể tải thông tin nhóm ở ghép"
        description={
          groupQuery.error instanceof Error
            ? groupQuery.error.message
            : 'Vui lòng thử lại sau.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void groupQuery.refetch();
        }}
      />
    );
  }

  const pendingReceived = receivedInvitationsQuery.data?.items ?? [];
  const pendingSent = sentInvitationsQuery.data?.items ?? [];
  const memberProfileIds = new Set((group?.members ?? []).map((m) => m.profileId));
  const pendingInvitedProfileIds = new Set(pendingSent.map((inv) => inv.invitedProfileId));
  const invitableConnections = (acceptedConnectionsQuery.data?.items ?? []).filter(
    (conn) =>
      !memberProfileIds.has(conn.counterpart.profileId) &&
      !pendingInvitedProfileIds.has(conn.counterpart.profileId),
  );

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    const budgetNum = Number(budgetPerPerson);
    const maxNum = Number(maxMembers);
    try {
      await createGroup.mutateAsync({
        name: name.trim(),
        districtKeyword: districtKeyword.trim(),
        budgetPerPerson: budgetNum,
        maxMembers: maxNum,
        description: description.trim() || null,
      });
      setFeedback({ tone: 'success', message: 'Đã tạo nhóm ở ghép thành công.' });
      setName('');
      setDescription('');
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể tạo nhóm.',
      });
    }
  };

  const handleJoin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    const code = joinCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{8}$/.test(code)) {
      setFeedback({
        tone: 'error',
        message: 'Mã nhóm phải gồm đúng 8 ký tự chữ hoa hoặc số (vd: AB12CD34).',
      });
      return;
    }
    try {
      await joinByCode.mutateAsync({ groupCode: code });
      setJoinCode('');
      setFeedback({ tone: 'success', message: 'Đã tham gia nhóm ở ghép.' });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể tham gia nhóm bằng mã này.',
      });
    }
  };

  const handleInviteConnection = async (invitedProfileId: string, fullName: string) => {
    if (!group) return;
    setFeedback(null);
    try {
      await createInvitation.mutateAsync({
        groupId: group.id,
        payload: {
          invitedProfileId,
          message: inviteMessage.trim() || null,
        },
      });
      setInviteMessage('');
      setFeedback({
        tone: 'success',
        message: `Đã gửi lời mời vào nhóm tới ${fullName}.`,
      });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể gửi lời mời vào nhóm.',
      });
    }
  };

  const handleRespondInvitation = async (
    invitationId: string,
    status: 'ACCEPTED' | 'REJECTED' | 'CANCELLED',
    label: string,
  ) => {
    setFeedback(null);
    try {
      await respondInvitation.mutateAsync({
        invitationId,
        payload: { status },
      });
      const message =
        status === 'ACCEPTED'
          ? `Đã chấp nhận lời mời tham gia nhóm ${label}.`
          : status === 'REJECTED'
            ? `Đã từ chối lời mời tham gia nhóm ${label}.`
            : `Đã hủy lời mời gửi tới ${label}.`;
      setFeedback({ tone: 'success', message });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message:
          error instanceof Error ? error.message : 'Không thể xử lý lời mời tham gia nhóm.',
      });
    }
  };

  const runConfirmedAction = async () => {
    if (!confirmAction || !group) return;
    setFeedback(null);
    try {
      if (confirmAction.kind === 'leave') {
        await leaveGroup.mutateAsync(group.id);
        setFeedback({ tone: 'success', message: 'Bạn đã rời khỏi nhóm.' });
      } else if (confirmAction.kind === 'dissolve') {
        await dissolveGroup.mutateAsync(group.id);
        setFeedback({ tone: 'success', message: 'Đã giải tán nhóm ở ghép.' });
      } else if (confirmAction.kind === 'remove') {
        await removeMember.mutateAsync({ groupId: group.id, memberId: confirmAction.memberId });
        setFeedback({ tone: 'success', message: `Đã gỡ ${confirmAction.memberName} khỏi nhóm.` });
      } else if (confirmAction.kind === 'transfer') {
        await transferLeader.mutateAsync({
          groupId: group.id,
          payload: { targetProfileId: confirmAction.profileId },
        });
        setFeedback({
          tone: 'success',
          message: `Đã chuyển quyền trưởng nhóm cho ${confirmAction.memberName}.`,
        });
      }
    } catch (error) {
      setFeedback({
        tone: 'error',
        message: error instanceof Error ? error.message : 'Không thể thực hiện thao tác.',
      });
    } finally {
      setConfirmAction(null);
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-5 py-4 sm:py-6">
      <div className="space-y-1">
        <Link
          to={ROUTES.ROOMMATES}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại tìm bạn ở ghép
        </Link>
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          Nhóm ở ghép
        </h1>
      </div>

      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.tone === 'error'
              ? 'border-danger-border bg-danger-soft text-danger'
              : 'border-success-border bg-success-soft text-secondary-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {!myProfile ? (
        <EmptyState
          title="Cần tạo hồ sơ ở ghép trước"
          description="Hãy hoàn thiện hồ sơ ở ghép để tạo hoặc tham gia nhóm."
          actionLabel="Tạo hồ sơ ở ghép"
          onAction={() => navigate(ROUTES.ROOMMATE_PROFILE)}
        />
      ) : group ? (
        <div className="space-y-4">
          <section className="rounded-2xl border border-border-subtle bg-white p-6 shadow-soft-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-xl font-bold text-text-primary">{group.name}</h2>
                  <Badge variant={isLocked ? 'warning' : 'success'}>
                    {isLocked && <Lock className="mr-1 h-3 w-3" />}
                    {getGroupStatusLabel(group.status)}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  Mã nhóm: <strong className="font-mono text-text-primary">{group.groupCode}</strong> •{' '}
                  {group.districtKeyword} • {formatBudgetVnd(group.budgetPerPerson)}/người •{' '}
                  {group.activeMemberCount}/{group.maxMembers} thành viên
                </p>
                {group.description && (
                  <p className="mt-2 text-xs text-text-secondary">{group.description}</p>
                )}
              </div>

              {group.conversationId && (
                <Link
                  to={ROUTES.MESSAGE_DETAIL.replace(
                    ':id',
                    encodeURIComponent(group.conversationId),
                  )}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
                >
                  <MessageSquare className="h-4 w-4" />
                  Mở chat nhóm
                </Link>
              )}
            </div>

            {isLocked && (
              <div
                role="status"
                className="rounded-xl border border-warning-border bg-warning-soft px-4 py-2.5 text-xs font-medium text-warning-text"
              >
                Nhóm đang gắn với yêu cầu thuê/hợp đồng. Không thể rời, gỡ thành viên hoặc giải tán cho đến khi hợp đồng mở khóa.
              </div>
            )}

            <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle">
              {group.members.map((member) => {
                const isMemberLeader = member.role === 'LEADER';
                const isSelf = member.profileId === myProfile.id;
                return (
                  <div
                    key={member.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={member.fullName}
                        avatarUrl={member.avatarUrl ?? undefined}
                        sizeClassName="h-9 w-9 text-xs"
                      />
                      <div>
                        <p className="font-semibold text-text-primary">
                          {member.fullName}{' '}
                          {isMemberLeader && (
                            <span className="ml-1 inline-flex items-center gap-1 text-warning-text">
                              <Crown className="h-3 w-3" /> Trưởng nhóm
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-text-muted">
                          {member.university || 'Sinh viên'}
                          {member.phone ? ` • ${member.phone}` : ''}
                        </p>
                      </div>
                    </div>

                    {isLeader && !isSelf && !isLocked && (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setConfirmAction({
                              kind: 'transfer',
                              profileId: member.profileId,
                              memberName: member.fullName,
                            })
                          }
                        >
                          <Crown className="mr-1 h-3.5 w-3.5" />
                          Chuyển trưởng nhóm
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-danger"
                          onClick={() =>
                            setConfirmAction({
                              kind: 'remove',
                              memberId: member.id,
                              memberName: member.fullName,
                            })
                          }
                        >
                          <UserMinus className="mr-1 h-3.5 w-3.5" />
                          Gỡ
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!isLocked && (
              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                {confirmAction ? (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger">
                    <span>{getGroupConfirmText(confirmAction)}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmAction(null)}
                    >
                      Hủy
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      className="!bg-danger !border-danger !text-white"
                      onClick={() => {
                        void runConfirmedAction();
                      }}
                    >
                      Xác nhận
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmAction({ kind: 'leave' })}
                    >
                      <LogOut className="mr-1.5 h-4 w-4" />
                      Rời nhóm
                    </Button>
                    {isLeader && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className="!bg-danger !border-danger !text-white"
                        onClick={() => setConfirmAction({ kind: 'dissolve' })}
                      >
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Giải tán nhóm
                      </Button>
                    )}
                  </>
                )}
              </div>
            )}
          </section>

          {canInviteMembers && (
            <section className="space-y-3 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-xs text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold text-text-primary">
                  <UserPlus className="h-4 w-4 text-brand-500" />
                  Mời bạn đã kết nối vào nhóm
                </h2>
                <span className="text-[11px] text-text-muted">
                  Còn {group.maxMembers - group.activeMemberCount} vị trí trống
                </span>
              </div>

              <input
                type="text"
                maxLength={500}
                value={inviteMessage}
                onChange={(event) => setInviteMessage(event.target.value)}
                placeholder="Lời nhắn mời vào nhóm (tùy chọn)"
                className="h-9 w-full rounded-xl border border-border-subtle px-3"
              />

              {acceptedConnectionsQuery.isLoading ? (
                <p className="text-text-muted">Đang tải danh sách kết nối đã chấp nhận...</p>
              ) : acceptedConnectionsQuery.isError ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-2 text-danger">
                  <span>
                    {acceptedConnectionsQuery.error instanceof Error
                      ? acceptedConnectionsQuery.error.message
                      : 'Không thể tải danh sách kết nối để mời.'}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      void acceptedConnectionsQuery.refetch();
                    }}
                  >
                    Thử lại
                  </Button>
                </div>
              ) : invitableConnections.length === 0 ? (
                <p className="text-text-muted">
                  Chưa có kết nối 1–1 phù hợp để mời thêm. Bạn có thể chia sẻ mã nhóm{' '}
                  <strong className="font-mono text-text-primary">{group.groupCode}</strong> cho bạn bè.
                </p>
              ) : (
                <div className="space-y-2">
                  {invitableConnections.map((conn) => (
                    <div
                      key={conn.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/40 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={conn.counterpart.displayName}
                          avatarUrl={conn.counterpart.avatarUrl ?? undefined}
                          sizeClassName="h-8 w-8 text-xs"
                        />
                        <div>
                          <p className="font-semibold text-text-primary">
                            {conn.counterpart.displayName}
                          </p>
                          <p className="text-[11px] text-text-muted">
                            {conn.counterpart.districtKeyword} •{' '}
                            {formatBudgetVnd(conn.counterpart.maxBudget)}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={createInvitation.isPending}
                        onClick={() => {
                          void handleInviteConnection(
                            conn.counterpart.profileId,
                            conn.counterpart.displayName,
                          );
                        }}
                      >
                        <UserPlus className="mr-1 h-3.5 w-3.5" />
                        Mời vào nhóm
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <form
            onSubmit={handleCreate}
            className="space-y-3 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-xs text-xs"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-text-primary">
              <Plus className="h-4 w-4 text-brand-500" />
              Tạo nhóm ở ghép mới
            </h2>
            <input
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Tên nhóm (vd: Team Làng ĐH)"
              className="h-9 w-full rounded-xl border border-border-subtle px-3"
            />
            <input
              type="text"
              required
              value={districtKeyword}
              onChange={(event) => setDistrictKeyword(event.target.value)}
              placeholder="Khu vực (vd: Thủ Đức)"
              className="h-9 w-full rounded-xl border border-border-subtle px-3"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                min={1}
                value={budgetPerPerson}
                onChange={(event) => setBudgetPerPerson(event.target.value)}
                placeholder="Ngân sách/người"
                className="h-9 rounded-xl border border-border-subtle px-3"
              />
              <select
                aria-label="Số thành viên tối đa"
                value={maxMembers}
                onChange={(event) => setMaxMembers(event.target.value)}
                className="h-9 rounded-xl border border-border-subtle bg-white px-3"
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>Tối đa {n} người</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Mô tả ngắn (tùy chọn)"
              className="w-full rounded-xl border border-border-subtle p-3"
            />
            <Button type="submit" variant="primary" size="sm" isLoading={createGroup.isPending}>
              Tạo nhóm
            </Button>
          </form>

          <form
            onSubmit={handleJoin}
            className="space-y-3 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-xs text-xs"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-text-primary">
              <Users className="h-4 w-4 text-brand-500" />
              Tham gia bằng mã 8 ký tự
            </h2>
            <p className="text-text-muted">
              Nhập mã nhóm gồm 8 ký tự chữ hoa/số (ví dụ: AB12CD34) từ trưởng nhóm.
            </p>
            <input
              type="text"
              required
              maxLength={8}
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              placeholder="AB12CD34"
              className="h-10 w-full rounded-xl border border-border-subtle px-3 font-mono tracking-widest uppercase"
            />
            <Button type="submit" variant="outline" size="sm" isLoading={joinByCode.isPending}>
              Tham gia nhóm
            </Button>
          </form>
        </div>
      )}

      {hasProfile && receivedInvitationsQuery.isError && !isApiNotFoundError(receivedInvitationsQuery.error) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger"
        >
          <span>
            {receivedInvitationsQuery.error instanceof Error
              ? receivedInvitationsQuery.error.message
              : 'Không thể tải danh sách lời mời vào nhóm.'}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void receivedInvitationsQuery.refetch();
            }}
          >
            Thử lại
          </Button>
        </div>
      )}

      {pendingReceived.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">
            Lời mời tham gia nhóm đang chờ ({pendingReceived.length})
          </h2>
          <div className="space-y-2.5 text-xs">
            {pendingReceived.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/40 p-3"
              >
                <div>
                  <p className="font-semibold text-text-primary">
                    {inv.groupName} — mời bởi {inv.invitedByUser.fullName}
                  </p>
                  <p className="text-[11px] text-text-muted">
                    {inv.districtKeyword} • {formatBudgetVnd(inv.budgetPerPerson)}/người
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={respondInvitation.isPending}
                    onClick={() => {
                      void handleRespondInvitation(inv.id, 'ACCEPTED', inv.groupName);
                    }}
                  >
                    Chấp nhận
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={respondInvitation.isPending}
                    onClick={() => {
                      void handleRespondInvitation(inv.id, 'REJECTED', inv.groupName);
                    }}
                  >
                    Từ chối
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {hasProfile && sentInvitationsQuery.isError && !isApiNotFoundError(sentInvitationsQuery.error) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger"
        >
          <span>
            {sentInvitationsQuery.error instanceof Error
              ? sentInvitationsQuery.error.message
              : 'Không thể tải danh sách lời mời đã gửi.'}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void sentInvitationsQuery.refetch();
            }}
          >
            Thử lại
          </Button>
        </div>
      )}

      {pendingSent.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">
            Lời mời vào nhóm đã gửi ({pendingSent.length})
          </h2>
          <div className="space-y-2.5 text-xs">
            {pendingSent.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/40 p-3"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={inv.invitedUser.fullName}
                    avatarUrl={inv.invitedUser.avatarUrl ?? undefined}
                    sizeClassName="h-8 w-8 text-xs"
                  />
                  <div>
                    <p className="font-semibold text-text-primary">
                      {inv.invitedUser.fullName} — {inv.groupName}
                    </p>
                    <p className="text-[11px] text-text-muted">
                      {inv.message || 'Đang chờ phản hồi'}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={respondInvitation.isPending}
                  onClick={() => {
                    void handleRespondInvitation(
                      inv.id,
                      'CANCELLED',
                      inv.invitedUser.fullName,
                    );
                  }}
                >
                  Hủy lời mời
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

export default RoommateGroupsFeature;

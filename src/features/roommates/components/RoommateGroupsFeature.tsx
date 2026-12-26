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
  Users,
} from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import {
  useMyRoommateGroupApi,
  useMyRoommateProfileApi,
  useRoommateGroupInvitationsApi,
  useRoommateGroupMutations,
} from '@/features/roommate-matching-api/hooks/useRoommateMatching';
import type { LiveGroupConfirmAction } from '@/features/roommate-matching-api/types';
import {
  formatBudgetVnd,
  getGroupStatusLabel,
} from '@/features/roommate-matching-api/utils/liveFormatters';
import { ROUTES } from '@/routes/paths';

export function RoommateGroupsFeature() {
  const navigate = useNavigate();
  const profileQuery = useMyRoommateProfileApi();
  const groupQuery = useMyRoommateGroupApi();
  const invitationsQuery = useRoommateGroupInvitationsApi({
    direction: 'RECEIVED',
    status: 'PENDING',
    page: 1,
    pageSize: 20,
  });

  const {
    createGroup,
    joinByCode,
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
  const [confirmAction, setConfirmAction] = useState<LiveGroupConfirmAction | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  if (profileQuery.isLoading || groupQuery.isLoading) {
    return <Loading message="Đang tải thông tin nhóm ở ghép..." />;
  }

  const myProfile = profileQuery.data;
  const group = groupQuery.data;
  const pendingInvitations = invitationsQuery.data?.items ?? [];
  const isLeader = Boolean(group && myProfile && group.leaderProfileId === myProfile.id);
  const isLocked = group?.status === 'LOCKED_IN_RENTAL';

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
                      <UserAvatar name={member.fullName} sizeClassName="h-9 w-9 text-xs" />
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
                    <span>Xác nhận thực hiện thao tác này?</span>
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

      {pendingInvitations.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">
            Lời mời tham gia nhóm đang chờ ({pendingInvitations.length})
          </h2>
          <div className="space-y-2.5 text-xs">
            {pendingInvitations.map((inv) => (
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
                      void respondInvitation.mutateAsync({
                        invitationId: inv.id,
                        payload: { status: 'ACCEPTED' },
                      });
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
                      void respondInvitation.mutateAsync({
                        invitationId: inv.id,
                        payload: { status: 'REJECTED' },
                      });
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
    </section>
  );
}

export default RoommateGroupsFeature;

import { Check, GraduationCap, House, LockKeyhole, ShieldCheck, Target, UserPlus, Users, Wallet } from 'lucide-react';

import { formatCurrency } from '@/utils/formatCurrency';

import Button from '@/components/ui/Button';

import { ROOMMATE_HABITS } from '../constants';
import type { RoommateDetailSidebarProps } from '../types';

export function RoommateDetailSidebar({
  detail,
  isSendingConnection,
  isSendingGroupInvitation,
  onSendConnection,
  onInviteToGroup,
}: RoommateDetailSidebarProps) {
  const { candidate, groupInvitationSent, matchedHabits, room } = detail;
  const gender = candidate.gender === 'FEMALE' ? 'Nữ' : 'Nam';
  const compatibility = matchedHabits === null
    ? `Độ phù hợp ${candidate.matchScore}%`
    : `Tương đồng ${matchedHabits}/${ROOMMATE_HABITS.length} tiêu chí sinh hoạt`;
  const ConnectionIcon = candidate.connectionSent ? Check : UserPlus;
  const GroupIcon = groupInvitationSent ? Check : Users;

  return (
    <aside aria-label="Kết nối và quyền riêng tư" className="min-w-0 space-y-4 lg:sticky lg:top-24">
      <section className="rounded-lg border border-border-subtle bg-surface-card p-4 shadow-soft-xs sm:p-5">
        <h2 className="border-b border-border-subtle pb-3 font-heading text-base font-bold">Kết nối với ứng viên</h2>
        <div className="mt-3 rounded-sm border border-border-subtle bg-canvas/60 p-3">
          <div className="flex items-center gap-2.5 border-b border-border-subtle pb-2.5">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-pill bg-surface-muted px-1 text-[10px] font-bold text-brand-500">
              {candidate.code}
            </span>
            <div>
              <p className="text-sm font-bold">{candidate.displayName}</p>
              <p className="text-xs text-text-muted">{gender} · {candidate.age} tuổi</p>
            </div>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-text-secondary">
            <li className="flex items-start gap-1.5">
              <GraduationCap aria-hidden="true" className="size-3.5 shrink-0 text-brand-500" />
              {candidate.university}
            </li>
            <li className="flex items-start gap-1.5">
              <House aria-hidden="true" className="size-3.5 shrink-0 text-brand-500" />
              {room ? 'Đã có phòng' : 'Khu vực tìm phòng'} · {candidate.districtLabel}
            </li>
            <li className="flex items-start gap-1.5">
              <Wallet aria-hidden="true" className="size-3.5 shrink-0 text-warning-text" />
              {room ? 'Tiền phòng chia sẻ' : 'Ngân sách'} {formatCurrency(candidate.monthlyBudgetVnd)}/tháng
            </li>
          </ul>
        </div>
        <div className="mt-3 rounded-sm border border-settled-border bg-settled-soft p-3">
          <h3 className="flex items-start gap-2 text-sm font-bold text-text-primary">
            <Target aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-settled-text" />
            {compatibility}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-settled-text">
            Đối chiếu thói quen sinh hoạt trước khi kết nối.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <Button
            type="button"
            variant={candidate.connectionSent ? 'secondary' : 'primary'}
            disabled={candidate.connectionSent}
            isLoading={isSendingConnection}
            onClick={onSendConnection}
            className="min-h-10 w-full gap-2"
          >
            {!isSendingConnection && <ConnectionIcon aria-hidden="true" className="size-4" />}
            {candidate.connectionSent ? 'Đã gửi lời mời kết nối' : 'Gửi lời mời kết nối'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={groupInvitationSent}
            isLoading={isSendingGroupInvitation}
            onClick={onInviteToGroup}
            className="min-h-10 w-full gap-2"
          >
            {!isSendingGroupInvitation && <GroupIcon aria-hidden="true" className="size-4" />}
            {groupInvitationSent ? 'Đã mời tham gia nhóm' : 'Mời tham gia nhóm'}
          </Button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-text-muted">
          Gửi lời mời để ứng viên xem xét kết nối hoặc tham gia nhóm ở ghép của bạn.
        </p>
      </section>

      <section className="rounded-lg border border-border-subtle bg-surface-card/60 p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-secondary-700" />
          Danh tính được bảo vệ
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-text-secondary">
          Email luôn được ẩn. Số điện thoại chỉ mở khóa sau khi kết nối được chấp nhận hoặc khi hai bạn cùng tham gia một nhóm ở ghép đang hoạt động.
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border-subtle pt-2 text-xs text-text-muted">
          Quyền riêng tư của ứng viên
          <LockKeyhole aria-hidden="true" className="size-3.5 text-secondary-700" />
        </div>
      </section>
    </aside>
  );
}

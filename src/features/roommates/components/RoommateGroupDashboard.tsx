import { useState } from 'react';
import { CalendarDays, Copy, Crown, Flag, MapPin, MessagesSquare, Pencil, ShieldCheck, UserRoundCheck, Users, Wallet } from 'lucide-react';

import { formatCurrency } from '@/utils/formatCurrency';

import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

import type { RoommateGroupDashboardProps, RoommateGroupMember } from '../types';
import { RoommateGroupDiscussion } from './RoommateGroupDiscussion';
import { RoommateGroupForm } from './RoommateGroupForm';

const CARD_CLASS = 'min-w-0 rounded-lg border border-border-subtle bg-surface-card p-4 shadow-soft-xs sm:p-6';
const GROUP_DATE = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(-2).map((part) => part.charAt(0)).join('').toLocaleUpperCase('vi-VN');
}

function formatGroupDate(value: string): string {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? GROUP_DATE.format(date) : 'Không rõ ngày';
}

export function RoommateGroupDashboard({ group, userId, isPending, pendingAction, onSubmit, error, onClearError }: RoommateGroupDashboardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDiscussing, setIsDiscussing] = useState(false);
  const [transferTarget, setTransferTarget] = useState<RoommateGroupMember | null>(null);
  const [copyMessage, setCopyMessage] = useState('');
  const isLeader = group.leaderId === userId;
  const isFull = group.members.length >= group.capacity;
  const vacancies = Math.max(0, group.capacity - group.members.length);
  const members = [...group.members].sort((a, b) => Number(b.id === group.leaderId) - Number(a.id === group.leaderId));

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(group.code);
      setCopyMessage('Đã sao chép mã mời.');
    } catch {
      setCopyMessage('Bạn có thể bôi đen và sao chép mã mời bên trên.');
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(18rem,1fr)] lg:gap-6">
      <div className="min-w-0 space-y-5">
        <section className={CARD_CLASS}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center rounded-pill border border-success-border bg-success-soft px-2.5 py-1 text-xs font-semibold text-secondary-700">
                Đang tìm phòng
              </span>
              <h2 className="mt-2 font-heading text-lg font-bold wrap-anywhere sm:text-xl">{group.name}</h2>
            </div>
            {isLeader && (
              <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={() => setIsEditing(true)} className="min-h-9 gap-1.5">
                <Pencil aria-hidden="true" className="size-3.5" /> Chỉnh sửa nhóm
              </Button>
            )}
          </div>
          <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-text-secondary">
            <Flag aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
            <span className="wrap-anywhere"><strong className="text-text-primary">Mục tiêu</strong> · {group.goal || 'Chưa có mô tả mục tiêu.'}</span>
          </p>
          <dl className="mt-4 grid gap-x-3 gap-y-3 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
              <dt className="sr-only">Khu vực mục tiêu</dt><dd className="wrap-anywhere text-text-secondary">{group.area}</dd>
            </div>
            <div className="flex items-start gap-2">
              <Wallet aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
              <dt className="sr-only">Ngân sách mỗi người</dt><dd className="text-text-secondary">{formatCurrency(Number(group.budget))}/người/tháng</dd>
            </div>
            <div className="flex items-start gap-2">
              <Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
              <dt className="sr-only">Quy mô</dt><dd className="font-semibold">{group.members.length}/{group.capacity} thành viên</dd>
            </div>
            <div className="flex items-start gap-2">
              <CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
              <dt className="sr-only">Ngày thành lập</dt>
              <dd className="text-text-secondary">Thành lập {formatGroupDate(group.createdAt)}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <button type="button" onClick={() => setIsDiscussing(true)} disabled={isPending}
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-sm text-sm font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50">
              <MessagesSquare aria-hidden="true" className="size-4" /> Trao đổi trong nhóm
            </button>
            <span className="text-xs text-text-muted">Mã nhóm {group.code}</span>
          </div>
        </section>

        <section className={CARD_CLASS} aria-labelledby="roommate-group-members">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <h2 id="roommate-group-members" className="font-heading text-base font-bold">Thành viên nhóm</h2>
            <span className="rounded-pill bg-canvas px-2.5 py-1 text-xs font-semibold text-text-secondary">
              {isFull ? 'Đã đủ thành viên' : `Còn ${vacancies} chỗ`}
            </span>
          </div>
          <ul className="divide-y divide-border-subtle">
            {members.map((member) => {
              const isMemberLeader = member.id === group.leaderId;
              const isCurrentUser = member.id === userId;
              return (
                <li key={member.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3.5 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-pill bg-brand-50 text-xs font-bold text-brand-600">
                      {getInitials(member.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold wrap-anywhere">
                        {member.name}
                        {isCurrentUser && <span className="ml-2 text-xs font-semibold text-brand-500">Bạn</span>}
                      </p>
                      {member.affiliation && <p className="mt-1 text-xs text-text-muted">{member.affiliation}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isMemberLeader ? (
                      <span className="inline-flex items-center gap-1.5 rounded-pill border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">
                        <Crown aria-hidden="true" className="size-3.5" /> Trưởng nhóm
                      </span>
                    ) : (
                      <span className="rounded-pill bg-canvas px-2.5 py-1 text-xs text-text-secondary">Thành viên</span>
                    )}
                    {isLeader && !isCurrentUser && (
                      <Button type="button" variant="outline" size="sm" disabled={isPending}
                        onClick={() => setTransferTarget(member)} className="min-h-9 gap-1.5">
                        <UserRoundCheck aria-hidden="true" className="size-3.5" /> Chỉ định làm trưởng nhóm
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <aside className="min-w-0 space-y-5" aria-label="Mã mời và vai trò trưởng nhóm">
        <section className={CARD_CLASS}>
          <h2 className="font-heading text-base font-bold">Mời bạn vào nhóm</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {isFull ? 'Nhóm đã đủ thành viên.' : 'Chia sẻ mã này để bạn bè tham gia nhóm.'}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border-subtle bg-canvas p-2.5">
            <code className="select-all text-sm font-bold tracking-wide text-brand-600">{group.code}</code>
            <Button type="button" variant="outline" size="sm" onClick={() => void handleCopyCode()} className="min-h-9 gap-1.5">
              <Copy aria-hidden="true" className="size-3.5" /> Sao chép mã mời
            </Button>
          </div>
          <p role="status" className={copyMessage ? 'mt-2 text-sm text-text-secondary' : 'sr-only'}>{copyMessage}</p>
        </section>
        <section className="rounded-lg border border-brand-100 bg-brand-50 p-4 sm:p-5">
          <h2 className="flex items-center gap-2 font-heading text-sm font-bold">
            <ShieldCheck aria-hidden="true" className="size-4 text-brand-500" /> Vai trò trưởng nhóm
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary">
            <li>Thống nhất nhu cầu tìm phòng với các thành viên.</li>
            <li>Đại diện liên hệ chủ trọ và sắp xếp lịch xem phòng.</li>
            <li>Trao đổi với cả nhóm trước khi ký hợp đồng hoặc đặt cọc.</li>
          </ul>
        </section>
      </aside>

      {isEditing && (
        <Modal isOpen title="Chỉnh sửa nhóm" onClose={() => { if (!isPending) { onClearError?.(); setIsEditing(false); } }} size="lg">
          <RoommateGroupForm initialFields={group} isPending={isPending}
            error={pendingAction?.type === 'edit' ? error : undefined}
            onClearError={onClearError}
            onCancel={() => { onClearError?.(); setIsEditing(false); }}
            onSave={(fields) => onSubmit({ type: 'edit', fields }, () => setIsEditing(false))} />
        </Modal>
      )}
      {transferTarget && (
        <Modal isOpen title="Chuyển vai trò trưởng nhóm" onClose={() => { if (!isPending) { onClearError?.(); setTransferTarget(null); } }}
          footer={(
            <>
              <Button type="button" variant="outline" disabled={isPending} onClick={() => { onClearError?.(); setTransferTarget(null); }}>Hủy</Button>
              <Button type="button" isLoading={isPending}
                onClick={() => onSubmit({ type: 'transfer', memberId: transferTarget.id }, () => setTransferTarget(null))}>
                Xác nhận chuyển
              </Button>
            </>
          )}>
          <p>Bạn muốn chỉ định <strong>{transferTarget.name}</strong> làm trưởng nhóm? Bạn sẽ tiếp tục ở trong nhóm với vai trò thành viên.</p>
          {pendingAction?.type === 'transfer' && error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        </Modal>
      )}
      {isDiscussing && (
        <RoommateGroupDiscussion group={group} userId={userId} isPending={isPending}
          error={pendingAction?.type === 'message' ? error : undefined}
          onClearError={onClearError}
          onClose={() => { if (!isPending) { onClearError?.(); setIsDiscussing(false); } }}
          onSend={(text, onSuccess) => onSubmit({ type: 'message', text }, onSuccess)} />
      )}
    </div>
  );
}

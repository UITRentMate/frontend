import { CalendarDays, CigaretteOff, CookingPot, GraduationCap, House, MapPin, Moon, PawPrint, Pin, Sparkles, Users } from 'lucide-react';

import { formatCurrency } from '@/utils/formatCurrency';

import { ROOMMATE_BIO_LIMIT, ROOMMATE_HABIT_LABELS, ROOMMATE_HABITS } from '../constants';
import type { RoommateDetailSectionsProps } from '../types';

const HABIT_ICONS = {
  SLEEP: Moon,
  SMOKING: CigaretteOff,
  COOKING: CookingPot,
  GUESTS: Users,
  PETS: PawPrint,
  CLEANLINESS: Sparkles,
} as const;

const CARD_CLASS = 'rounded-lg border border-border-subtle bg-surface-card p-4 shadow-soft-xs sm:p-6';
const TITLE_CLASS = 'font-heading text-base font-bold text-text-primary';
const INSET_CLASS = 'rounded-sm border border-border-subtle bg-canvas/60 px-3 py-2.5';

export function RoommateDetailSections({ detail }: RoommateDetailSectionsProps) {
  const { candidate, room, habits, bio } = detail;
  const gender = candidate.gender === 'FEMALE' ? 'Nữ' : 'Nam';
  const vacancies = room ? Math.max(0, room.capacity - room.occupants) : 0;

  return (
    <div className="min-w-0 space-y-5">
      <section className={CARD_CLASS} aria-label="Thông tin ứng viên">
        <div className="flex items-center gap-3.5 border-b border-border-subtle pb-4">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-pill bg-surface-muted px-1 font-heading text-xs font-bold text-brand-500">
            {candidate.code}
          </span>
          <div>
            <h2 className="font-heading text-lg font-bold text-text-primary sm:text-xl">{candidate.displayName}</h2>
            <p className="mt-1 text-sm text-text-muted">{gender} · {candidate.age} tuổi</p>
          </div>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <p className={`${INSET_CLASS} flex items-start gap-2 text-sm font-medium`}>
            <GraduationCap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
            {candidate.university}
          </p>
          <p className={`${INSET_CLASS} flex items-start gap-2 text-sm font-medium`}>
            <Pin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-danger" />
            {candidate.hometown || 'Chưa cập nhật quê quán'}
          </p>
        </div>
      </section>

      <section className={CARD_CLASS} aria-labelledby="roommate-room-title">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 id="roommate-room-title" className={TITLE_CLASS}>Điều kiện tìm người ở ghép</h2>
            <p className="mt-1 text-sm text-text-muted">Thông tin chỗ ở, thời gian vào ở và chi phí chia sẻ.</p>
          </div>
          <span className="rounded-pill border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
            {room ? 'Đã có phòng · Cần tìm bạn ở ghép' : 'Đang tìm phòng ở ghép'}
          </span>
        </div>
        <div className={`mt-4 ${INSET_CLASS} space-y-1.5`}>
          <p className="flex items-start gap-2 text-sm font-bold">
            <House aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
            {room?.name ?? 'Chưa chia sẻ thông tin phòng'}
          </p>
          <p className="flex items-start gap-2 text-sm text-text-secondary">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-text-muted" />
            {room?.address ?? candidate.districtLabel}
          </p>
        </div>
        <div className="mt-4 grid gap-4 border-t border-border-subtle pt-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-text-muted">
              {room ? 'Tiền phòng chia sẻ dự kiến' : 'Ngân sách dự kiến'}
            </p>
            <p className="mt-1 font-heading text-xl font-bold text-settled-text">
              {formatCurrency(candidate.monthlyBudgetVnd)}
              <span className="ml-1 text-xs font-medium text-text-secondary">/ {room ? 'người' : 'tháng'}</span>
            </p>
            {room && (
              <p className="mt-2.5 text-xs leading-relaxed text-text-muted">
                Tiền phòng {formatCurrency(room.monthlyRentVnd)}/tháng chia theo sức chứa {room.capacity} người.
                Chi phí trên chưa gồm điện, nước và dịch vụ.
              </p>
            )}
          </div>
          {room && (
            <dl className={`${INSET_CLASS} space-y-2 text-sm`}>
              <div className="grid grid-cols-[auto_1fr] gap-x-2">
                <CalendarDays aria-hidden="true" className="row-span-2 mt-0.5 size-4 text-text-muted" />
                <dt className="text-xs text-text-muted">Thời gian có thể vào ở</dt>
                <dd className="font-semibold">{room.moveInLabel}</dd>
              </div>
              <div className="grid grid-cols-[auto_1fr] gap-x-2">
                <Users aria-hidden="true" className="row-span-2 mt-0.5 size-4 text-text-muted" />
                <dt className="text-xs text-text-muted">Tình trạng sức chứa</dt>
                <dd className="font-semibold">Đang ở {room.occupants}/{room.capacity} người (còn {vacancies} chỗ)</dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section className={CARD_CLASS} aria-labelledby="roommate-habits-title">
        <h2 id="roommate-habits-title" className={TITLE_CLASS}>Thói quen sinh hoạt</h2>
        <p className="mt-1 text-sm text-text-muted">Thông tin ứng viên chia sẻ theo {ROOMMATE_HABITS.length} tiêu chí của RentMate.</p>
        <dl className="mt-3 divide-y divide-border-subtle/70">
          {ROOMMATE_HABITS.map((habit) => {
            const Icon = HABIT_ICONS[habit];
            const value = habits[habit];
            return (
              <div key={habit} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2.5">
                <dt className="flex items-center gap-2 text-sm font-medium text-text-primary">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-text-secondary" />
                  {ROOMMATE_HABIT_LABELS[habit]}
                </dt>
                <dd className={value
                  ? 'rounded-sm border border-settled-border bg-settled-soft px-2.5 py-1 text-xs font-semibold text-settled-text'
                  : 'text-xs text-text-muted'}>
                  {value ?? 'Chưa cập nhật'}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className={CARD_CLASS} aria-labelledby="roommate-bio-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="roommate-bio-title" className={TITLE_CLASS}>Giới thiệu về bản thân</h2>
          {bio && (
            <span className="rounded-sm border border-border-subtle bg-canvas px-2 py-1 text-xs text-text-muted">
              {bio.length}/{ROOMMATE_BIO_LIMIT} ký tự
            </span>
          )}
        </div>
        {bio ? (
          <blockquote className={`mt-3 ${INSET_CLASS} text-sm italic leading-relaxed text-text-secondary`}>
            “{bio}”
          </blockquote>
        ) : (
          <p className="mt-3 text-sm text-text-muted">Ứng viên chưa viết lời giới thiệu.</p>
        )}
      </section>
    </div>
  );
}

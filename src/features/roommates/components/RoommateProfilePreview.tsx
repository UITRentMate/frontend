import { Eye, GraduationCap, House, MapPin, ShieldCheck, Wallet } from 'lucide-react';

import { formatCurrency } from '@/utils/formatCurrency';

import { PROFILE_AREAS } from '../profileOptions';
import type { RoommateProfilePreviewProps } from '../types';

export function RoommateProfilePreview({ draft }: RoommateProfilePreviewProps) {
  const location = draft.areas.map((value) => PROFILE_AREAS.find((area) => area.value === value)?.label)
    .filter(Boolean).join(' · ');
  const gender = draft.gender === 'MALE' ? 'Nam' : draft.gender === 'FEMALE' ? 'Nữ' : '';
  const budget = Number(draft.budgetMin) > 0 && Number(draft.budgetMax) >= Number(draft.budgetMin)
    ? `${formatCurrency(Number(draft.budgetMin))} – ${formatCurrency(Number(draft.budgetMax))}/tháng`
    : 'Chưa có khoảng ngân sách';
  const description = [draft.personality.trim(), draft.interests.trim()].filter(Boolean).join(' · ');

  return (
    <aside id="roommate-profile-preview" className="min-w-0 scroll-mt-24 space-y-4 lg:sticky lg:top-24" aria-label="Xem trước và quyền riêng tư">
      <section className="rounded-lg border border-border-subtle bg-surface-card p-4 shadow-soft-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <Eye aria-hidden="true" className="size-5 text-brand-500" />
            Xem trước hồ sơ
          </h2>
          <span className="rounded-pill border border-success-border bg-success-soft px-2.5 py-1 text-xs font-semibold text-secondary-700">
            Trực tiếp
          </span>
        </div>
        <div className="mt-4 rounded-md border border-border-subtle bg-canvas/50 p-4">
          <div className="flex items-center gap-3 border-b border-border-subtle pb-3">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-pill bg-brand-500 text-xs font-bold text-white">RM</span>
            <div>
              <h3 className="font-heading text-sm font-bold">Ứng viên của bạn</h3>
              <p className="mt-0.5 text-xs text-text-muted">
                {[gender, draft.isMatchingEnabled ? 'Đang tìm bạn ở ghép' : 'Hồ sơ đang ẩn'].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm text-text-secondary">
            {draft.schoolOrWork.trim() && (
              <li className="flex items-start gap-2 wrap-anywhere"><GraduationCap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />{draft.schoolOrWork.trim()}</li>
            )}
            <li className="flex items-start gap-2">
              <House aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />
              <span className="wrap-anywhere">{draft.roomStatus === 'HAS_ROOM'
                ? `Đã có phòng${draft.roomName.trim() ? ` · ${draft.roomName.trim()}` : ''}`
                : 'Tìm bạn cùng thuê phòng mới'}</span>
            </li>
            {location && <li className="flex items-start gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-500" />{location}</li>}
            <li className="flex items-start gap-2 font-semibold text-brand-600"><Wallet aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{budget}</li>
          </ul>
          {description && <p className="mt-3 border-t border-border-subtle pt-3 text-sm leading-relaxed wrap-anywhere text-text-secondary">{description}</p>}
        </div>
      </section>
      <section className="rounded-lg border border-brand-200 bg-brand-50 p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold"><ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-brand-500" />Thông tin cá nhân được ẩn</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Bản xem trước dùng tên ứng viên thay cho họ tên tài khoản và không hiển thị số điện thoại.
        </p>
      </section>
    </aside>
  );
}

import { ROOMMATE_BIO_LIMIT, ROOMMATE_HABIT_LABELS, ROOMMATE_HABITS } from '../constants';
import { PROFILE_HABIT_OPTIONS, PROFILE_SHORT_TEXT_LIMIT } from '../profileOptions';
import type { RoommateProfileFieldsProps } from '../types';

const TEXT_FIELD_CLASS = 'mt-2 min-h-11 w-full rounded-sm border border-border-subtle bg-surface-card px-3 py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-brand-400 focus:ring-2 focus:ring-brand-100 aria-invalid:border-danger';

export function RoommateProfileHabitFields({ draft, errors, onChange }: RoommateProfileFieldsProps) {
  return (
    <div className="divide-y divide-border-subtle">
      {errors.habits && (
        <p role="alert" className="py-2 text-sm text-danger">{errors.habits}</p>
      )}
      {ROOMMATE_HABITS.map((habit) => (
        <div key={habit} role="group" aria-label={ROOMMATE_HABIT_LABELS[habit]} className="grid items-center gap-2 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto]">
          <p className="text-sm font-semibold">{ROOMMATE_HABIT_LABELS[habit]}</p>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            {PROFILE_HABIT_OPTIONS[habit].map((option) => {
              const selected = draft.habits[habit] === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    const habits = { ...draft.habits };
                    if (selected) delete habits[habit];
                    else habits[habit] = option;
                    onChange('habits', habits);
                  }}
                  className={`min-h-10 cursor-pointer rounded-sm border px-3 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                    selected
                      ? 'border-brand-400 bg-brand-50 font-semibold text-brand-600'
                      : 'border-border-subtle text-text-secondary hover:bg-canvas'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function RoommateProfileIntroduction({ draft, errors, onChange }: RoommateProfileFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="roommate-interests" className="text-sm font-semibold">Sở thích</label>
          <input id="roommate-interests" className={TEXT_FIELD_CLASS}
            maxLength={PROFILE_SHORT_TEXT_LIMIT} placeholder="Ví dụ đọc sách, chạy bộ, nấu ăn"
            value={draft.interests}
            aria-invalid={errors.interests ? true : undefined}
            aria-describedby={errors.interests ? 'roommate-interests-error' : undefined}
            onChange={(event) => onChange('interests', event.target.value)} />
          {errors.interests && <p id="roommate-interests-error" className="mt-1 text-sm text-danger">{errors.interests}</p>}
        </div>
        <div>
          <label htmlFor="roommate-personality" className="text-sm font-semibold">Tính cách</label>
          <input id="roommate-personality" className={TEXT_FIELD_CLASS}
            maxLength={PROFILE_SHORT_TEXT_LIMIT} placeholder="Ví dụ hòa đồng, thích yên tĩnh"
            value={draft.personality}
            aria-invalid={errors.personality ? true : undefined}
            aria-describedby={errors.personality ? 'roommate-personality-error' : undefined}
            onChange={(event) => onChange('personality', event.target.value)} />
          {errors.personality && <p id="roommate-personality-error" className="mt-1 text-sm text-danger">{errors.personality}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="roommate-bio" className="text-sm font-semibold">Giới thiệu bản thân</label>
        <textarea
          id="roommate-bio"
          rows={4}
          className={`${TEXT_FIELD_CLASS} resize-y leading-relaxed`}
          maxLength={ROOMMATE_BIO_LIMIT}
          placeholder="Bạn muốn người ở chung biết điều gì về mình?"
          value={draft.bio}
          onChange={(event) => onChange('bio', event.target.value)}
          aria-invalid={errors.bio ? true : undefined}
          aria-describedby={errors.bio ? 'roommate-bio-error roommate-bio-help roommate-bio-count' : 'roommate-bio-help roommate-bio-count'}
        />
        {errors.bio && <p id="roommate-bio-error" className="mt-1 text-sm text-danger">{errors.bio}</p>}
        <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-text-muted">
          <p id="roommate-bio-help">Tránh ghi họ tên đầy đủ, số điện thoại hoặc địa chỉ riêng.</p>
          <p id="roommate-bio-count" className="tabular-nums">{draft.bio.length}/{ROOMMATE_BIO_LIMIT} ký tự</p>
        </div>
      </div>
    </div>
  );
}

import { CalendarDays, GraduationCap, House, MapPin, Search } from 'lucide-react';

import { ROOMMATE_BUDGET_STEP, ROOMMATE_MAX_BUDGET, ROOMMATE_MIN_BUDGET } from '../constants';
import { MAX_PROFILE_AREAS, PROFILE_AREAS, PROFILE_HOUSING_OPTIONS, PROFILE_SHORT_TEXT_LIMIT } from '../profileOptions';
import type { RoommateProfileFieldsProps } from '../types';

const FIELD_CLASS = 'mt-2 block min-h-11 w-full rounded-sm border border-border-subtle bg-surface-card px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-brand-400 focus:ring-2 focus:ring-brand-100 aria-invalid:border-danger';
const CHOICE_CLASS = 'inline-flex min-h-10 cursor-pointer items-center justify-center rounded-sm border border-border-subtle px-3 py-2 text-sm text-text-secondary has-checked:border-brand-400 has-checked:bg-brand-50 has-checked:font-semibold has-checked:text-brand-600 has-focus-visible:ring-2 has-focus-visible:ring-brand-400';

export function RoommateProfileBasicFields({ draft, errors, onChange }: RoommateProfileFieldsProps) {
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-semibold">Tình trạng phòng hiện tại</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className={`${CHOICE_CLASS} justify-start gap-2`}>
            <input type="radio" className="sr-only" name="room-status" checked={draft.roomStatus === 'LOOKING'} onChange={() => onChange('roomStatus', 'LOOKING')} />
            <Search aria-hidden="true" className="size-4 shrink-0" />
            Chưa có phòng
          </label>
          <label className={`${CHOICE_CLASS} justify-start gap-2`}>
            <input type="radio" className="sr-only" name="room-status" checked={draft.roomStatus === 'HAS_ROOM'} onChange={() => onChange('roomStatus', 'HAS_ROOM')} />
            <House aria-hidden="true" className="size-4 shrink-0" />
            Đã có phòng
          </label>
        </div>
      </fieldset>
      {draft.roomStatus === 'HAS_ROOM' && (
        <div>
          <label htmlFor="roommate-room-name" className="text-sm font-semibold">Tên hoặc mã phòng</label>
          <input id="roommate-room-name" className={FIELD_CLASS} maxLength={PROFILE_SHORT_TEXT_LIMIT}
            value={draft.roomName} onChange={(event) => onChange('roomName', event.target.value)}
            placeholder="Ví dụ AG-302" aria-invalid={errors.roomName ? true : undefined}
            aria-describedby={errors.roomName ? 'roommate-room-name-error' : undefined} />
          {errors.roomName && <p id="roommate-room-name-error" className="mt-1 text-sm text-danger">{errors.roomName}</p>}
        </div>
      )}

      <div>
        <label htmlFor="roommate-profile-gender" className="text-sm font-semibold">Giới tính</label>
        <select
          id="roommate-profile-gender"
          className={`${FIELD_CLASS} sm:max-w-60`}
          value={draft.gender}
          onChange={(event) => {
            const value = event.target.value;
            onChange('gender', value === 'MALE' || value === 'FEMALE' ? value : '');
          }}
          aria-invalid={errors.gender ? true : undefined}
          aria-describedby={errors.gender ? 'roommate-profile-gender-error' : undefined}
        >
          <option value="">Chọn giới tính</option>
          <option value="MALE">Nam</option>
          <option value="FEMALE">Nữ</option>
        </select>
        {errors.gender && <p id="roommate-profile-gender-error" className="mt-1 text-sm text-danger">{errors.gender}</p>}
      </div>

      <fieldset>
        <legend className="text-sm font-semibold">Ngân sách dự kiến mỗi người / tháng</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(['budgetMin', 'budgetMax'] as const).map((field) => (
            <div key={field}>
              <label htmlFor={field} className="text-sm text-text-secondary">
                {field === 'budgetMin' ? 'Từ (VND)' : 'Đến (VND)'}
              </label>
              <input
                id={field}
                type="number"
                inputMode="numeric"
                className={FIELD_CLASS}
                min={ROOMMATE_MIN_BUDGET}
                max={ROOMMATE_MAX_BUDGET}
                step={ROOMMATE_BUDGET_STEP}
                placeholder={field === 'budgetMin' ? '2000000' : '2500000'}
                value={draft[field]}
                onChange={(event) => onChange(field, event.target.value)}
                aria-invalid={errors[field] ? true : undefined}
                aria-describedby={errors[field] ? `${field}-error` : undefined}
              />
              {errors[field] && <p id={`${field}-error`} className="mt-1 text-sm text-danger">{errors[field]}</p>}
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset data-invalid={Boolean(errors.areas)} aria-describedby={errors.areas ? 'roommate-areas-error' : 'roommate-areas-help'}>
        <legend className="text-sm font-semibold">Khu vực mong muốn</legend>
        <p id="roommate-areas-help" className="mt-1 text-xs text-text-muted">
          Đã chọn {draft.areas.length}/{MAX_PROFILE_AREAS}. Khu vực chọn đầu tiên là bộ lọc mặc định.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PROFILE_AREAS.map((area) => {
            const checked = draft.areas.includes(area.value);
            const disabled = !checked && draft.areas.length >= MAX_PROFILE_AREAS;
            return (
              <label key={area.value} className={`${CHOICE_CLASS} has-disabled:cursor-not-allowed has-disabled:opacity-50`}>
                <input
                  className="sr-only"
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onChange('areas', checked
                    ? draft.areas.filter((value) => value !== area.value)
                    : [...draft.areas, area.value])}
                />
                {area.label}
              </label>
            );
          })}
        </div>
        {errors.areas && <p id="roommate-areas-error" className="mt-1 text-sm text-danger">{errors.areas}</p>}
      </fieldset>

      <div>
        <label htmlFor="roommate-move-in" className="inline-flex items-center gap-2 text-sm font-semibold">
          <CalendarDays aria-hidden="true" className="size-4 text-brand-500" />
          Thời điểm dự kiến vào ở
        </label>
        <input id="roommate-move-in" type="month" className={`${FIELD_CLASS} max-w-60`}
          value={draft.moveInMonth} onChange={(event) => onChange('moveInMonth', event.target.value)}
          aria-invalid={errors.moveInMonth ? true : undefined}
          aria-describedby={errors.moveInMonth ? 'roommate-move-in-error' : undefined} />
        {errors.moveInMonth && <p id="roommate-move-in-error" className="mt-1 text-sm text-danger">{errors.moveInMonth}</p>}
      </div>

      <fieldset aria-describedby={errors.housingType ? 'roommate-housing-error' : undefined}>
        <legend className="text-sm font-semibold">Loại chỗ ở mong muốn</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PROFILE_HOUSING_OPTIONS.map((option) => (
            <label key={option} className={CHOICE_CLASS}>
              <input type="radio" className="sr-only" name="housing-type" checked={draft.housingType === option}
                onChange={() => onChange('housingType', option)} />
              {option}
            </label>
          ))}
        </div>
        {errors.housingType && <p id="roommate-housing-error" className="mt-1 text-sm text-danger">{errors.housingType}</p>}
      </fieldset>

      <div className="grid gap-4 border-t border-border-subtle pt-5 sm:grid-cols-2">
        <div>
          <label htmlFor="roommate-school" className="inline-flex items-center gap-2 text-sm font-semibold">
            <GraduationCap aria-hidden="true" className="size-4 text-brand-500" />
            Trường học / Nơi làm việc
          </label>
          <input id="roommate-school" className={FIELD_CLASS} maxLength={PROFILE_SHORT_TEXT_LIMIT}
            placeholder="Ví dụ ĐH Bách Khoa TP.HCM" value={draft.schoolOrWork}
            aria-invalid={errors.schoolOrWork ? true : undefined}
            aria-describedby={errors.schoolOrWork ? 'roommate-school-error' : undefined}
            onChange={(event) => onChange('schoolOrWork', event.target.value)} />
          {errors.schoolOrWork && <p id="roommate-school-error" className="mt-1 text-sm text-danger">{errors.schoolOrWork}</p>}
        </div>
        <div>
          <label htmlFor="roommate-hometown" className="inline-flex items-center gap-2 text-sm font-semibold">
            <MapPin aria-hidden="true" className="size-4 text-brand-500" />
            Quê quán
          </label>
          <input id="roommate-hometown" className={FIELD_CLASS} maxLength={PROFILE_SHORT_TEXT_LIMIT}
            placeholder="Ví dụ Đồng Nai" value={draft.hometown}
            aria-invalid={errors.hometown ? true : undefined}
            aria-describedby={errors.hometown ? 'roommate-hometown-error' : undefined}
            onChange={(event) => onChange('hometown', event.target.value)} />
          {errors.hometown && <p id="roommate-hometown-error" className="mt-1 text-sm text-danger">{errors.hometown}</p>}
        </div>
      </div>
    </div>
  );
}

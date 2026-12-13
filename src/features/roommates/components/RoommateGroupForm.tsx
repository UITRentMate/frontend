import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Save, Users } from 'lucide-react';

import Button from '@/components/ui/Button';

import {
  EMPTY_GROUP_FIELDS,
  ROOMMATE_GROUP_AREA_LIMIT,
  ROOMMATE_GROUP_BUDGET_LIMIT,
  ROOMMATE_GROUP_CAPACITY,
  ROOMMATE_GROUP_GOAL_LIMIT,
  ROOMMATE_GROUP_NAME_LIMIT,
} from '../groupConstants';
import type { RoommateGroupFields, RoommateGroupFormProps } from '../types';
import { normalizeGroupFields, validateGroupFields } from '../utils/groupValidation';

const FIELD_CLASS = 'mt-1.5 min-h-11 w-full rounded-sm border border-border-subtle bg-surface-card px-3 py-2 text-sm outline-none placeholder:text-text-muted focus:border-brand-400 focus:ring-2 focus:ring-brand-100 aria-invalid:border-danger';

export function RoommateGroupForm({ initialFields, isPending, isSaving = isPending, error, onSave, onCancel, onClearError }: RoommateGroupFormProps) {
  const formId = useId();
  const [fields, setFields] = useState(() => normalizeGroupFields(initialFields ?? EMPTY_GROUP_FIELDS));
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const errors = hasSubmitted ? validateGroupFields(fields) : {};
  const isEditing = Boolean(initialFields);
  const SubmitIcon = isEditing ? Save : Plus;

  function handleChange(key: keyof RoommateGroupFields, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
    onClearError?.();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);
    if (isPending || Object.keys(validateGroupFields(fields)).length) return;
    onSave(normalizeGroupFields(fields));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-4">
      <fieldset disabled={isPending} className="min-w-0 space-y-3.5">
        <div>
          <label htmlFor={`${formId}-name`} className="text-sm font-semibold">Tên nhóm</label>
          <input id={`${formId}-name`} className={FIELD_CLASS} maxLength={ROOMMATE_GROUP_NAME_LIMIT}
            placeholder="Ví dụ Nhóm sinh viên Bách Khoa" value={fields.name} required
            aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? `${formId}-name-error` : undefined}
            onChange={(event) => handleChange('name', event.target.value)} />
          {errors.name && <p id={`${formId}-name-error`} className="mt-1 text-xs text-danger">{errors.name}</p>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-area`} className="text-sm font-semibold">Khu vực mục tiêu</label>
            <input id={`${formId}-area`} className={FIELD_CLASS} maxLength={ROOMMATE_GROUP_AREA_LIMIT}
              placeholder="Ví dụ Quận 10, TP.HCM" value={fields.area} required
              aria-invalid={errors.area ? true : undefined} aria-describedby={errors.area ? `${formId}-area-error` : undefined}
              onChange={(event) => handleChange('area', event.target.value)} />
            {errors.area && <p id={`${formId}-area-error`} className="mt-1 text-xs text-danger">{errors.area}</p>}
          </div>
          <div>
            <label htmlFor={`${formId}-budget`} className="text-sm font-semibold">Ngân sách/người (VND)</label>
            <input id={`${formId}-budget`} type="number" inputMode="numeric" min={1} max={ROOMMATE_GROUP_BUDGET_LIMIT}
              className={FIELD_CLASS} placeholder="3500000" value={fields.budget} required
              aria-invalid={errors.budget ? true : undefined} aria-describedby={errors.budget ? `${formId}-budget-error` : undefined}
              onChange={(event) => handleChange('budget', event.target.value)} />
            {errors.budget && <p id={`${formId}-budget-error`} className="mt-1 text-xs text-danger">{errors.budget}</p>}
          </div>
        </div>
        <div>
          <label htmlFor={`${formId}-goal`} className="text-sm font-semibold">Mục tiêu <span className="font-normal text-text-muted">(tùy chọn)</span></label>
          <textarea id={`${formId}-goal`} rows={2} className={`${FIELD_CLASS} resize-y`} maxLength={ROOMMATE_GROUP_GOAL_LIMIT}
            placeholder="Ví dụ tìm studio gần trường, có chỗ để xe" value={fields.goal}
            aria-invalid={errors.goal ? true : undefined} aria-describedby={errors.goal ? `${formId}-goal-error` : undefined}
            onChange={(event) => handleChange('goal', event.target.value)} />
          {errors.goal && <p id={`${formId}-goal-error`} className="mt-1 text-xs text-danger">{errors.goal}</p>}
        </div>
      </fieldset>
      {!isEditing && (
        <p className="flex items-center gap-2 text-xs text-text-muted">
          <Users aria-hidden="true" className="size-4 text-brand-500" />
          Nhóm mới có tối đa {ROOMMATE_GROUP_CAPACITY} thành viên.
        </p>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="mt-auto flex flex-wrap justify-end gap-2 pt-1">
        {onCancel && <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>Hủy</Button>}
        <Button type="submit" isLoading={isSaving} disabled={isPending} className={`min-h-11 gap-2 ${isEditing ? '' : 'w-full'}`}>
          {!isSaving && <SubmitIcon aria-hidden="true" className="size-4" />}
          {isEditing ? 'Lưu thay đổi' : 'Tạo nhóm mới'}
        </Button>
      </div>
    </form>
  );
}

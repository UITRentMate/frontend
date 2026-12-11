import { ROOMMATE_BUDGET_STEP, ROOMMATE_MAX_BUDGET, ROOMMATE_MIN_BUDGET } from '../constants';
import { MAX_PROFILE_AREAS, PROFILE_AREAS } from '../profileOptions';
import type { RoommateProfileErrors, RoommateProfileForm } from '../types';

export function validateRoommateProfile(draft: RoommateProfileForm): RoommateProfileErrors {
  const errors: RoommateProfileErrors = {};
  const min = Number(draft.budgetMin);
  const max = Number(draft.budgetMax);
  const isValidBudget = (value: number) => Number.isInteger(value) &&
    value >= ROOMMATE_MIN_BUDGET && value <= ROOMMATE_MAX_BUDGET && value % ROOMMATE_BUDGET_STEP === 0;
  const budgetError = 'Nhập từ 1.500.000 đến 8.000.000 đ, theo bước 100.000 đ.';

  if (!isValidBudget(min)) errors.budgetMin = budgetError;
  if (!isValidBudget(max)) errors.budgetMax = budgetError;
  else if (isValidBudget(min) && max < min) errors.budgetMax = 'Mức tối đa phải lớn hơn hoặc bằng mức tối thiểu.';
  if (!draft.gender) errors.gender = 'Chọn giới tính để hoàn thiện hồ sơ.';
  if (draft.roomStatus === 'HAS_ROOM' && !draft.roomName.trim()) errors.roomName = 'Nhập tên hoặc mã phòng.';
  if (draft.areas.length < 1 || draft.areas.length > MAX_PROFILE_AREAS ||
      draft.areas.some((value) => !PROFILE_AREAS.some((area) => area.value === value))) {
    errors.areas = `Chọn từ 1 đến ${MAX_PROFILE_AREAS} khu vực.`;
  }
  if (draft.moveInMonth && !/^\d{4}-(0[1-9]|1[0-2])$/.test(draft.moveInMonth)) {
    errors.moveInMonth = 'Chọn tháng và năm hợp lệ.';
  }
  return errors;
}

import {
  DEFAULT_ROOMMATE_FILTERS,
  ROOMMATES_PAGE_SIZE,
  ROOMMATE_BUDGET_STEP,
  ROOMMATE_MAX_BUDGET,
  ROOMMATE_MIN_BUDGET,
} from './utils/validation';
import type {
  RoommateAreaOption,
  RoommateHabit,
  RoommateLifestyleOption,
  RoommateScenarioOption,
  RoommateSortSelectOption,
} from './types';

export const ROOMMATE_BIO_LIMIT = 2000;
export const ROOMMATE_HABITS: readonly RoommateHabit[] = ['SLEEP', 'SMOKING', 'COOKING', 'GUESTS', 'PETS', 'CLEANLINESS'];

export const ROOMMATE_HABIT_LABELS: Readonly<Record<RoommateHabit, string>> = {
  SLEEP: 'Giờ giấc sinh hoạt và đi ngủ',
  SMOKING: 'Hút thuốc và thuốc điện tử',
  COOKING: 'Nấu ăn tại phòng',
  GUESTS: 'Bạn bè đến chơi phòng',
  PETS: 'Nuôi thú cưng',
  CLEANLINESS: 'Mức độ sạch sẽ và yên tĩnh',
};

export {
  DEFAULT_ROOMMATE_FILTERS,
  ROOMMATES_PAGE_SIZE,
  ROOMMATE_BUDGET_STEP,
  ROOMMATE_MAX_BUDGET,
  ROOMMATE_MIN_BUDGET,
};

/** Preferred living area dropdown options. */
export const ROOMMATE_AREA_OPTIONS: readonly RoommateAreaOption[] = [
  { value: 'QUAN_10', label: 'Quận 10, TP. Hồ Chí Minh' },
  { value: 'QUAN_5', label: 'Quận 5, TP. Hồ Chí Minh' },
  { value: 'QUAN_3', label: 'Quận 3, TP. Hồ Chí Minh' },
  { value: 'TAN_BINH', label: 'Tân Bình, TP. Hồ Chí Minh' },
  { value: 'BINH_THANH', label: 'Bình Thạnh, TP. Hồ Chí Minh' },
  { value: 'THU_DUC', label: 'TP. Thủ Đức, TP. Hồ Chí Minh' },
  { value: 'ALL', label: 'Tất cả khu vực TP.HCM' },
];

/** Priority lifestyle checkbox options. */
export const ROOMMATE_LIFESTYLE_OPTIONS: readonly RoommateLifestyleOption[] = [
  { value: 'NO_SMOKING', label: 'Không hút thuốc' },
  { value: 'SLEEP_BEFORE_23_30', label: 'Ngủ trước 23h30' },
  { value: 'QUIET_SHARED_SPACE', label: 'Giữ yên tĩnh chung' },
  { value: 'ENJOY_COOKING', label: 'Thích nấu ăn' },
];

/** Candidate result sort options. */
export const ROOMMATE_SORT_OPTIONS: readonly RoommateSortSelectOption[] = [
  { value: 'MATCH_DESC', label: 'Độ phù hợp (Cao - thấp)' },
  { value: 'MATCH_ASC', label: 'Độ phù hợp (Thấp - cao)' },
  { value: 'BUDGET_ASC', label: 'Ngân sách (Thấp - cao)' },
];

/** Dev-only mock scenario switcher options. */
export const ROOMMATE_DEV_SCENARIO_OPTIONS: readonly RoommateScenarioOption[] = [
  { value: 'DEFAULT', label: 'Có ứng viên' },
  { value: 'NO_PROFILE', label: 'Chưa có hồ sơ' },
  { value: 'MATCHING_DISABLED', label: 'Chưa bật tìm bạn' },
  { value: 'EMPTY_RESULTS', label: 'Không có kết quả' },
];

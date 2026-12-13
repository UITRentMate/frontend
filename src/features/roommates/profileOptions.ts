import { ROOMMATE_AREA_OPTIONS } from './constants';
import type { RoommateHabit, RoommateProfileForm } from './types';

export const MAX_PROFILE_AREAS = 3;
export const PROFILE_SHORT_TEXT_LIMIT = 100;

export const PROFILE_AREAS = ROOMMATE_AREA_OPTIONS
  .filter(({ value }) => value !== 'ALL')
  .map(({ value, label }) => ({ value, label: label.split(',')[0] }));

export const PROFILE_HOUSING_OPTIONS: readonly string[] = ['Studio', 'Ký túc xá', 'Căn hộ', 'Phòng trọ'];

export const PROFILE_HABIT_OPTIONS: Readonly<Record<RoommateHabit, readonly string[]>> = {
  SLEEP: ['Ngủ sớm trước 23h30', 'Linh hoạt', 'Hay thức khuya'],
  SMOKING: ['Không hút thuốc', 'Chỉ hút ngoài ban công'],
  COOKING: ['Thường xuyên nấu ăn', 'Ít nấu hoặc ăn ngoài'],
  GUESTS: ['Hạn chế dẫn khách về', 'Thoải mái nếu báo trước'],
  PETS: ['Không nuôi thú cưng', 'Có nuôi hoặc thích thú cưng'],
  CLEANLINESS: ['Ưu tiên yên tĩnh, gọn gàng', 'Sinh hoạt thoải mái'],
};

export const EMPTY_ROOMMATE_PROFILE: RoommateProfileForm = {
  isMatchingEnabled: false,
  roomStatus: 'LOOKING',
  roomName: '',
  gender: '',
  budgetMin: '',
  budgetMax: '',
  areas: [],
  moveInMonth: '',
  housingType: '',
  schoolOrWork: '',
  hometown: '',
  habits: {},
  interests: '',
  personality: '',
  bio: '',
};

import { DEFAULT_ROOMMATE_FILTERS, ROOMMATE_HABITS } from '../constants';
import { PROFILE_HABIT_OPTIONS, PROFILE_HOUSING_OPTIONS } from '../profileOptions';
import type { RoommateLifestyleTag, RoommateMyProfile, RoommateProfileForm } from '../types';
import { validateRoommateProfile } from '../utils/profileValidation';

const PROFILE_STORAGE_PREFIX = 'rentmate.roommate-profile.v1:';
const TEXT_FIELDS = [
  'roomName', 'budgetMin', 'budgetMax', 'moveInMonth', 'housingType',
  'schoolOrWork', 'hometown', 'interests', 'personality', 'bio',
] as const;

function isRoommateProfile(value: unknown): value is RoommateProfileForm {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const profile = value as Record<string, unknown>;
  const habits = profile.habits;

  return typeof profile.isMatchingEnabled === 'boolean' &&
    (profile.roomStatus === 'LOOKING' || profile.roomStatus === 'HAS_ROOM') &&
    (profile.gender === 'MALE' || profile.gender === 'FEMALE') &&
    TEXT_FIELDS.every((key) => typeof profile[key] === 'string') &&
    Array.isArray(profile.areas) && profile.areas.every((area) => typeof area === 'string') &&
    Boolean(habits && typeof habits === 'object' && !Array.isArray(habits) &&
      Object.entries(habits).every(([key, option]) =>
        typeof option === 'string' &&
        ROOMMATE_HABITS.some((habit) => habit === key && PROFILE_HABIT_OPTIONS[habit].includes(option))
      ));
}

export function readMockRoommateProfile(userId: string): RoommateProfileForm | null {
  try {
    const stored = sessionStorage.getItem(PROFILE_STORAGE_PREFIX + userId);
    const profile: unknown = stored ? JSON.parse(stored) : null;
    return isRoommateProfile(profile) ? profile : null;
  } catch {
    return null;
  }
}

export function writeMockRoommateProfile(userId: string, draft: RoommateProfileForm): RoommateProfileForm {
  const profile = { ...draft };
  for (const key of TEXT_FIELDS) profile[key] = draft[key].trim();
  if (profile.roomStatus === 'LOOKING') profile.roomName = '';
  if (!isRoommateProfile(profile) || Object.keys(validateRoommateProfile(profile)).length ||
      (profile.housingType && !PROFILE_HOUSING_OPTIONS.includes(profile.housingType))) {
    throw new Error('Kiểm tra lại thông tin trong hồ sơ.');
  }
  try {
    sessionStorage.setItem(PROFILE_STORAGE_PREFIX + userId, JSON.stringify(profile));
  } catch {
    throw new Error('Trình duyệt không lưu được hồ sơ demo. Vui lòng thử lại.');
  }
  return profile;
}

export function readMockRoommateSearchProfile(userId: string): RoommateMyProfile | null {
  const profile = readMockRoommateProfile(userId);
  if (!profile || Object.keys(validateRoommateProfile(profile)).length) return null;

  const lifestyles: RoommateLifestyleTag[] = [];
  if (profile.habits.SLEEP === PROFILE_HABIT_OPTIONS.SLEEP[0]) lifestyles.push('SLEEP_BEFORE_23_30');
  if (profile.habits.SMOKING === PROFILE_HABIT_OPTIONS.SMOKING[0]) lifestyles.push('NO_SMOKING');
  if (profile.habits.COOKING === PROFILE_HABIT_OPTIONS.COOKING[0]) lifestyles.push('ENJOY_COOKING');
  if (profile.habits.CLEANLINESS === PROFILE_HABIT_OPTIONS.CLEANLINESS[0]) lifestyles.push('QUIET_SHARED_SPACE');

  return {
    hasProfile: true,
    isMatchingEnabled: profile.isMatchingEnabled,
    defaultFilters: {
      gender: profile.gender || DEFAULT_ROOMMATE_FILTERS.gender,
      maxBudget: Number(profile.budgetMax),
      area: profile.areas[0],
      lifestyles,
    },
  };
}

import type { RoommateCandidate, RoommateMyProfile, RoommateProfileDetails } from '../types/roommates.types';

/** Default mock profile representing the logged-in tenant's roommate preferences. */
export const MOCK_ROOMMATE_MY_PROFILE: RoommateMyProfile = {
  hasProfile: true,
  isMatchingEnabled: true,
  defaultFilters: {
    gender: 'MALE',
    maxBudget: 3500000,
    area: 'QUAN_10',
    lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30'],
  },
};

/** Demo candidates for the roommate list and profile screens. */
export const MOCK_ROOMMATE_CANDIDATES: RoommateCandidate[] = [
  {
    id: 'rm-01',
    code: 'RM-01',
    displayName: 'Ứng viên RM-01',
    age: 21,
    gender: 'MALE',
    university: 'ĐH Bách Khoa TP.HCM',
    hometown: 'Đà Nẵng',
    districtLabel: 'Quận 10',
    areaKey: 'QUAN_10',
    monthlyBudgetMillion: 2.5,
    monthlyBudgetVnd: 2500000,
    matchScore: 92,
    lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30', 'QUIET_SHARED_SPACE'],
    connectionSent: false,
  },
  {
    id: 'rm-02',
    code: 'RM-02',
    displayName: 'Ứng viên RM-02',
    age: 22,
    gender: 'MALE',
    university: 'ĐH Khoa học Tự nhiên',
    hometown: 'Khánh Hòa',
    districtLabel: 'Quận 5',
    areaKey: 'QUAN_5',
    monthlyBudgetMillion: 3.0,
    monthlyBudgetVnd: 3000000,
    matchScore: 85,
    lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30'],
    connectionSent: false,
  },
  {
    id: 'rm-03',
    code: 'RM-03',
    displayName: 'Ứng viên RM-03',
    age: 20,
    gender: 'MALE',
    university: 'ĐH Kinh tế TP.HCM',
    hometown: 'Lâm Đồng',
    districtLabel: 'Quận 10',
    areaKey: 'QUAN_10',
    monthlyBudgetMillion: 2.8,
    monthlyBudgetVnd: 2800000,
    matchScore: 78,
    lifestyles: ['NO_SMOKING', 'ENJOY_COOKING'],
    connectionSent: false,
  },
  {
    id: 'rm-04',
    code: 'RM-04',
    displayName: 'Ứng viên RM-04',
    age: 21,
    gender: 'FEMALE',
    university: 'ĐH Y Dược TP.HCM',
    hometown: 'Cần Thơ',
    districtLabel: 'Quận 10',
    areaKey: 'QUAN_10',
    monthlyBudgetMillion: 3.2,
    monthlyBudgetVnd: 3200000,
    matchScore: 90,
    lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30', 'QUIET_SHARED_SPACE'],
    connectionSent: false,
  },
  {
    id: 'rm-09',
    code: 'RM-09',
    displayName: 'Ứng viên RM-09',
    age: 21,
    gender: 'MALE',
    university: 'ĐH Bách Khoa TP.HCM',
    hometown: 'Đồng Nai',
    districtLabel: 'Quận 10',
    areaKey: 'QUAN_10',
    monthlyBudgetMillion: 2.25,
    monthlyBudgetVnd: 2250000,
    matchScore: 83,
    lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30', 'QUIET_SHARED_SPACE', 'ENJOY_COOKING'],
    connectionSent: false,
  },
];

export function getMockRoommateProfileDetails(candidate: RoommateCandidate): RoommateProfileDetails {
  if (candidate.id === 'rm-09') {
    return {
      room: {
        name: 'Phòng Studio gác lửng ban công AG-302',
        address: '285/12 Cách Mạng Tháng 8, P. 12, Quận 10, TP.HCM',
        monthlyRentVnd: 4500000,
        moveInLabel: 'Có thể vào ở ngay',
        capacity: 2,
        occupants: 1,
      },
      habits: {
        SLEEP: 'Ngủ sớm trước 23h30',
        SMOKING: 'Không hút thuốc',
        COOKING: 'Thường xuyên nấu ăn',
        GUESTS: 'Hạn chế dẫn khách về',
        PETS: 'Không nuôi thú cưng',
        CLEANLINESS: 'Ưu tiên yên tĩnh, gọn gàng',
      },
      matchedHabits: 5,
      bio: 'Sinh viên năm 3 Bách Khoa, tính tình vui vẻ, hòa đồng nhưng cần không gian yên tĩnh sau 22h để học bài. Mong muốn tìm bạn cùng phòng giữ vệ sinh chung.',
    };
  }

  const habits: RoommateProfileDetails['habits'] = {};
  if (candidate.lifestyles.includes('SLEEP_BEFORE_23_30')) habits.SLEEP = 'Ngủ sớm trước 23h30';
  if (candidate.lifestyles.includes('NO_SMOKING')) habits.SMOKING = 'Không hút thuốc';
  if (candidate.lifestyles.includes('ENJOY_COOKING')) habits.COOKING = 'Thích nấu ăn';
  if (candidate.lifestyles.includes('QUIET_SHARED_SPACE')) habits.CLEANLINESS = 'Ưu tiên không gian yên tĩnh';

  return { room: null, habits, matchedHabits: null, bio: '' };
}

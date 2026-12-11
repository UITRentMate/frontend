export type RoommateGender = 'MALE' | 'FEMALE';

export type RoommateLifestyleTag =
  | 'NO_SMOKING'
  | 'SLEEP_BEFORE_23_30'
  | 'QUIET_SHARED_SPACE'
  | 'ENJOY_COOKING';

export type RoommateSortOption = 'MATCH_DESC' | 'MATCH_ASC' | 'BUDGET_ASC';

export type RoommateDemoScenario =
  | 'DEFAULT'
  | 'NO_PROFILE'
  | 'MATCHING_DISABLED'
  | 'EMPTY_RESULTS';

export type RoommateViewState =
  | 'HAS_CANDIDATES'
  | 'NO_PROFILE'
  | 'MATCHING_DISABLED'
  | 'EMPTY_RESULTS';

export interface RoommateFilterValues {
  gender: RoommateGender;
  maxBudget: number;
  area: string;
  lifestyles: RoommateLifestyleTag[];
}

export interface RoommateMyProfile {
  hasProfile: boolean;
  isMatchingEnabled: boolean;
  defaultFilters: RoommateFilterValues;
}

export interface RoommateCandidate {
  id: string;
  code: string;
  displayName: string;
  age: number;
  gender: RoommateGender;
  university: string;
  hometown: string;
  districtLabel: string;
  areaKey: string;
  monthlyBudgetMillion: number;
  monthlyBudgetVnd: number;
  matchScore: number;
  lifestyles: RoommateLifestyleTag[];
  connectionSent: boolean;
}

export type RoommateHabit = 'SLEEP' | 'SMOKING' | 'COOKING' | 'GUESTS' | 'PETS' | 'CLEANLINESS';

export interface RoommateSharedRoom {
  name: string;
  address: string;
  monthlyRentVnd: number;
  moveInLabel: string;
  capacity: number;
  occupants: number;
}

export interface RoommateProfileDetails {
  room: RoommateSharedRoom | null;
  habits: Partial<Record<RoommateHabit, string>>;
  matchedHabits: number | null;
  bio: string;
}

export interface RoommateDetail extends RoommateProfileDetails {
  candidate: RoommateCandidate;
  groupInvitationSent: boolean;
}

export interface RoommateListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  gender?: RoommateGender;
  maxBudget?: number;
  area?: string;
  lifestyles?: readonly RoommateLifestyleTag[];
  sort?: RoommateSortOption;
  scenario?: RoommateDemoScenario;
}

export interface RoommateListResponse {
  items: RoommateCandidate[];
  page: number;
  limit: number;
  total: number;
  myProfile: RoommateMyProfile;
}

export interface RoommateConnectionResponse {
  candidateId: string;
  connectionSent: boolean;
  sentAt: string;
}

export interface RoommateLifestyleOption {
  value: RoommateLifestyleTag;
  label: string;
}

export interface RoommateAreaOption {
  value: string;
  label: string;
}

export interface RoommateSortSelectOption {
  value: RoommateSortOption;
  label: string;
}

export interface RoommateScenarioOption {
  value: RoommateDemoScenario;
  label: string;
}

export type RoommatePaginationEntry =
  | { kind: 'page'; page: number }
  | { kind: 'ellipsis'; key: string };

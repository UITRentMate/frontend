export type RoommateGender = 'MALE' | 'FEMALE';
export type PreferredGender = 'MALE' | 'FEMALE' | 'ANY';
export type SleepSchedule = 'EARLY' | 'FLEXIBLE' | 'LATE';
export type CookingFrequency = 'RARELY' | 'OCCASIONALLY' | 'FREQUENTLY';
export type NoiseLevel = 'QUIET' | 'MODERATE' | 'LIVELY';
export type RoommateProfileStatus = 'SEARCHING' | 'PAUSED';

export type CompatibilityFactorKey =
  | 'districtKeyword'
  | 'maxBudget'
  | 'smoking'
  | 'sleepSchedule'
  | 'hasPets'
  | 'cookingFrequency'
  | 'noiseLevel';

export interface UpsertRoommateProfileRequest {
  gender: RoommateGender;
  preferredGender: PreferredGender;
  districtKeyword: string;
  maxBudget: number;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  hasPets: boolean;
  cookingFrequency: CookingFrequency;
  noiseLevel: NoiseLevel;
  university?: string | null;
  major?: string | null;
  hometown?: string | null;
  bio?: string | null;
  status?: RoommateProfileStatus;
}

export interface UpdateRoommateVisibilityRequest {
  status: RoommateProfileStatus;
}

export interface MyRoommateProfile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  gender: RoommateGender;
  preferredGender: PreferredGender;
  districtKeyword: string;
  maxBudget: number;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  hasPets: boolean;
  cookingFrequency: CookingFrequency;
  noiseLevel: NoiseLevel;
  university: string | null;
  major: string | null;
  hometown: string | null;
  bio: string | null;
  status: RoommateProfileStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CompatibilityFactor {
  key: CompatibilityFactorKey;
  label: string;
  score: number;
  maxScore: number;
  matched: boolean;
}

export interface RoommateCandidateSummary {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  gender: RoommateGender;
  preferredGender: PreferredGender;
  districtKeyword: string;
  maxBudget: number;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  hasPets: boolean;
  cookingFrequency: CookingFrequency;
  noiseLevel: NoiseLevel;
  university: string | null;
  major: string | null;
  hometown: string | null;
  bio: string | null;
  status: RoommateProfileStatus;
  matchScore: number;
  isPhoneUnlocked: false;
  phone: null;
  email: null;
  updatedAt: string;
}

export interface RoommateCandidateDetail {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  gender: RoommateGender;
  preferredGender: PreferredGender;
  districtKeyword: string;
  maxBudget: number;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  hasPets: boolean;
  cookingFrequency: CookingFrequency;
  noiseLevel: NoiseLevel;
  university: string | null;
  major: string | null;
  hometown: string | null;
  bio: string | null;
  status: RoommateProfileStatus;
  matchScore: number;
  factors: CompatibilityFactor[];
  isPhoneUnlocked: boolean;
  phone: string | null;
  email: null;
  createdAt: string;
  updatedAt: string;
}

export interface RoommateCompatibilityResponse {
  targetProfileId: string;
  matchScore: number;
  factors: CompatibilityFactor[];
}

export interface RoommateCandidatesQueryParams {
  page?: number;
  pageSize?: number;
  district?: string;
  university?: string;
  minBudget?: number;
  maxBudget?: number;
  preferredGender?: RoommateGender;
  sleepSchedule?: SleepSchedule;
  smoking?: boolean;
  hasPets?: boolean;
}

export interface PaginatedRoommateCandidates {
  items: RoommateCandidateSummary[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export type RoommateConnectionDirection = 'SENT' | 'RECEIVED' | 'ALL';
export type RoommateConnectionItemDirection = 'SENT' | 'RECEIVED';
export type RoommateConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface CreateRoommateConnectionRequest {
  receiverProfileId: string;
  message?: string | null;
}

export interface RoommateConnectionCounterpart {
  profileId: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  gender: RoommateGender;
  preferredGender: PreferredGender;
  districtKeyword: string;
  maxBudget: number;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  hasPets: boolean;
  cookingFrequency: CookingFrequency;
  noiseLevel: NoiseLevel;
  university: string | null;
  major: string | null;
  hometown: string | null;
  bio: string | null;
  profileStatus: RoommateProfileStatus;
  isPhoneUnlocked: boolean;
  phone: string | null;
  email: null;
}

export interface RoommateConnection {
  id: string;
  senderProfileId: string;
  receiverProfileId: string;
  direction: RoommateConnectionItemDirection;
  status: RoommateConnectionStatus;
  matchScore: number | null;
  message: string | null;
  counterpart: RoommateConnectionCounterpart;
  createdAt: string;
  respondedAt: string | null;
  acceptedAt: string | null;
}

export interface RoommateConnectionsQueryParams {
  direction?: RoommateConnectionDirection;
  status?: RoommateConnectionStatus;
  page?: number;
  pageSize?: number;
}

export interface PaginatedRoommateConnections {
  items: RoommateConnection[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export type RoommateGroupStatus = 'OPEN' | 'FULL' | 'LOCKED_IN_RENTAL' | 'DISSOLVED';
export type RoommateGroupRole = 'LEADER' | 'MEMBER';
export type GroupInvitationDirection = 'RECEIVED' | 'SENT' | 'ALL';
export type GroupInvitationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
export type GroupRentalRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface CreateRoommateGroupRequest {
  name: string;
  description?: string | null;
  districtKeyword: string;
  budgetPerPerson: number;
  maxMembers: number;
}

export interface JoinGroupByCodeRequest {
  groupCode: string;
}

export interface CreateGroupInvitationRequest {
  invitedProfileId: string;
  message?: string | null;
}

export interface RespondGroupInvitationRequest {
  status: 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
}

export interface TransferGroupLeaderRequest {
  targetProfileId: string;
}

export interface RoommateGroupMemberDTO {
  id: string;
  profileId: string;
  userId: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  gender: RoommateGender;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  hasPets: boolean;
  university: string | null;
  major: string | null;
  hometown: string | null;
  role: RoommateGroupRole;
  joinedAt: string;
}

export interface RoommateGroupRentalRequestDTO {
  id: string;
  roomId: string;
  roomCode: string;
  maxOccupants: number;
  propertyId: string;
  propertyName: string;
  status: GroupRentalRequestStatus;
  desiredStartDate: string;
  durationMonths: number | null;
  createdAt: string;
}

export interface RoommateGroupDTO {
  id: string;
  name: string;
  description: string | null;
  groupCode: string;
  leaderProfileId: string;
  districtKeyword: string;
  budgetPerPerson: number;
  maxMembers: number;
  activeMemberCount: number;
  status: RoommateGroupStatus;
  conversationId: string | null;
  members: RoommateGroupMemberDTO[];
  rentalRequests: RoommateGroupRentalRequestDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface RoommateGroupInvitationUserDTO {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface RoommateGroupInvitationDTO {
  id: string;
  groupId: string;
  groupName: string;
  groupCode: string | null;
  districtKeyword: string;
  budgetPerPerson: number;
  maxMembers: number;
  groupStatus: RoommateGroupStatus;
  invitedProfileId: string;
  invitedByProfileId: string;
  invitedUser: RoommateGroupInvitationUserDTO;
  invitedByUser: RoommateGroupInvitationUserDTO;
  message: string | null;
  status: GroupInvitationStatus;
  createdAt: string;
  respondedAt: string | null;
}

export interface RoommateGroupInvitationsQueryParams {
  direction?: GroupInvitationDirection;
  status?: GroupInvitationStatus;
  page?: number;
  pageSize?: number;
}

export interface PaginatedGroupInvitationsDTO {
  items: RoommateGroupInvitationDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface RespondGroupInvitationResponse {
  invitation: RoommateGroupInvitationDTO;
  group?: RoommateGroupDTO;
}

export interface LeaveGroupResultDTO {
  groupId: string;
  leftAt: string;
  dissolved: boolean;
  groupStatus: RoommateGroupStatus;
}

export interface RemoveGroupMemberResultDTO {
  groupId: string;
  memberId: string;
  removedProfileId: string;
  leftAt: string;
  groupStatus: RoommateGroupStatus;
}

export * from './live';

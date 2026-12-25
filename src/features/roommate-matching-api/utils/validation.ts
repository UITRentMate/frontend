import {
  isValidRoommateGroupCode,
  isValidUuid,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  CreateGroupInvitationRequest,
  CreateRoommateConnectionRequest,
  CreateRoommateGroupRequest,
  JoinGroupByCodeRequest,
  RespondGroupInvitationRequest,
  RoommateCandidatesQueryParams,
  RoommateConnectionsQueryParams,
  RoommateGroupInvitationsQueryParams,
  TransferGroupLeaderRequest,
  UpdateRoommateVisibilityRequest,
  UpsertRoommateProfileRequest,
} from '../types';

const MAX_BUDGET_LIMIT = 999_999_999_999;
const MAX_BIO_LENGTH = 2000;
const MAX_OPTIONAL_SHORT_TEXT = 150;
const MAX_DISTRICT_LENGTH = 180;
const MAX_MESSAGE_LENGTH = 500;
const MAX_GROUP_NAME_LENGTH = 150;
const MAX_GROUP_DESC_LENGTH = 1000;

function validateNullableMaxLength(
  value: string | null | undefined,
  maxLength: number,
  label: string,
): string | null {
  if (value === undefined || value === null) return null;
  if (value.trim().length > maxLength) {
    return `${label} không được vượt quá ${maxLength} ký tự.`;
  }
  return null;
}

export function validateUpsertRoommateProfilePayload(
  payload: UpsertRoommateProfileRequest,
): string | null {
  const district = payload.districtKeyword.trim();
  const hasValidDistrictToken = district
    .split(',')
    .some((token) => token.replace(/[^\p{L}\p{N}]/gu, '').length >= 2);
  if (district.length < 2 || district.length > MAX_DISTRICT_LENGTH || !hasValidDistrictToken) {
    return `Khu vực mong muốn phải từ 2 đến ${MAX_DISTRICT_LENGTH} ký tự và chứa ít nhất 1 địa danh hợp lệ.`;
  }
  if (
    !Number.isFinite(payload.maxBudget) ||
    payload.maxBudget <= 0 ||
    payload.maxBudget > MAX_BUDGET_LIMIT
  ) {
    return 'Ngân sách tối đa phải lớn hơn 0 và nằm trong phạm vi hợp lệ.';
  }
  return (
    validateNullableMaxLength(payload.university, MAX_OPTIONAL_SHORT_TEXT, 'Trường đại học') ??
    validateNullableMaxLength(payload.major, MAX_OPTIONAL_SHORT_TEXT, 'Ngành học') ??
    validateNullableMaxLength(payload.hometown, MAX_OPTIONAL_SHORT_TEXT, 'Quê quán') ??
    validateNullableMaxLength(payload.bio, MAX_BIO_LENGTH, 'Giới thiệu bản thân')
  );
}

export function validateVisibilityPayload(
  payload: UpdateRoommateVisibilityRequest,
): string | null {
  if (payload.status !== 'SEARCHING' && payload.status !== 'PAUSED') {
    return 'Trạng thái hiển thị chỉ nhận SEARCHING hoặc PAUSED.';
  }
  return null;
}

export function buildRoommateCandidatesParams(
  params?: RoommateCandidatesQueryParams,
): RoommateCandidatesQueryParams {
  if (!params) return {};
  const paginationError = validatePagination(params.page, params.pageSize, 50);
  if (paginationError) throw new Error(paginationError);

  const result: RoommateCandidatesQueryParams = {};
  if (params.page !== undefined) result.page = params.page;
  if (params.pageSize !== undefined) result.pageSize = params.pageSize;

  if (params.district !== undefined) {
    const trimmed = params.district.trim();
    if (trimmed.length < 2 || trimmed.length > MAX_DISTRICT_LENGTH) {
      throw new Error(`Từ khóa khu vực phải từ 2 đến ${MAX_DISTRICT_LENGTH} ký tự.`);
    }
    result.district = trimmed;
  }

  if (params.university !== undefined) {
    const trimmed = params.university.trim();
    if (trimmed.length < 1 || trimmed.length > MAX_OPTIONAL_SHORT_TEXT) {
      throw new Error(`Tên trường đại học phải từ 1 đến ${MAX_OPTIONAL_SHORT_TEXT} ký tự.`);
    }
    result.university = trimmed;
  }

  if (params.minBudget !== undefined) {
    if (!Number.isFinite(params.minBudget) || params.minBudget < 0 || params.minBudget > MAX_BUDGET_LIMIT) {
      throw new Error('Ngân sách tối thiểu không hợp lệ.');
    }
    result.minBudget = params.minBudget;
  }

  if (params.maxBudget !== undefined) {
    if (!Number.isFinite(params.maxBudget) || params.maxBudget <= 0 || params.maxBudget > MAX_BUDGET_LIMIT) {
      throw new Error('Ngân sách tối đa phải lớn hơn 0.');
    }
    result.maxBudget = params.maxBudget;
  }

  if (
    result.minBudget !== undefined &&
    result.maxBudget !== undefined &&
    result.minBudget > result.maxBudget
  ) {
    throw new Error('Ngân sách tối thiểu không được lớn hơn ngân sách tối đa.');
  }

  if (params.preferredGender !== undefined) result.preferredGender = params.preferredGender;
  if (params.sleepSchedule !== undefined) result.sleepSchedule = params.sleepSchedule;
  if (params.smoking !== undefined) result.smoking = params.smoking;
  if (params.hasPets !== undefined) result.hasPets = params.hasPets;

  return result;
}

export function buildRoommateConnectionsParams(
  params?: RoommateConnectionsQueryParams,
): RoommateConnectionsQueryParams {
  if (!params) return {};
  const paginationError = validatePagination(params.page, params.pageSize, 50);
  if (paginationError) throw new Error(paginationError);

  const result: RoommateConnectionsQueryParams = {};
  if (params.direction !== undefined) result.direction = params.direction;
  if (params.status !== undefined) result.status = params.status;
  if (params.page !== undefined) result.page = params.page;
  if (params.pageSize !== undefined) result.pageSize = params.pageSize;
  return result;
}

export function validateCreateRoommateConnectionPayload(
  payload: CreateRoommateConnectionRequest,
): string | null {
  if (!isValidUuid(payload.receiverProfileId)) {
    return 'Mã hồ sơ ứng viên không đúng định dạng UUID.';
  }
  return validateNullableMaxLength(payload.message, MAX_MESSAGE_LENGTH, 'Lời nhắn');
}

export function validateCreateRoommateGroupPayload(
  payload: CreateRoommateGroupRequest,
): string | null {
  const name = payload.name.trim();
  if (name.length < 1 || name.length > MAX_GROUP_NAME_LENGTH) {
    return `Tên nhóm phải từ 1 đến ${MAX_GROUP_NAME_LENGTH} ký tự.`;
  }
  const district = payload.districtKeyword.trim();
  if (district.length < 1 || district.length > MAX_DISTRICT_LENGTH) {
    return `Khu vực mục tiêu phải từ 1 đến ${MAX_DISTRICT_LENGTH} ký tự.`;
  }
  if (!Number.isFinite(payload.budgetPerPerson) || payload.budgetPerPerson <= 0) {
    return 'Ngân sách mỗi người phải lớn hơn 0.';
  }
  if (!Number.isInteger(payload.maxMembers) || payload.maxMembers < 2 || payload.maxMembers > 6) {
    return 'Quy mô nhóm phải là số nguyên từ 2 đến 6 thành viên.';
  }
  return validateNullableMaxLength(payload.description, MAX_GROUP_DESC_LENGTH, 'Mô tả nhóm');
}

export function validateJoinGroupByCodePayload(
  payload: JoinGroupByCodeRequest,
): string | null {
  if (!isValidRoommateGroupCode(payload.groupCode)) {
    return 'Mã mời nhóm phải gồm đúng 8 ký tự chữ hoa hoặc số.';
  }
  return null;
}

export function validateCreateGroupInvitationPayload(
  payload: CreateGroupInvitationRequest,
): string | null {
  if (!isValidUuid(payload.invitedProfileId)) {
    return 'Mã hồ sơ ứng viên được mời không đúng định dạng UUID.';
  }
  return validateNullableMaxLength(payload.message, MAX_MESSAGE_LENGTH, 'Lời nhắn mời nhóm');
}

export function buildRoommateGroupInvitationsParams(
  params?: RoommateGroupInvitationsQueryParams,
): RoommateGroupInvitationsQueryParams {
  if (!params) return {};
  const paginationError = validatePagination(params.page, params.pageSize, 50);
  if (paginationError) throw new Error(paginationError);

  const result: RoommateGroupInvitationsQueryParams = {};
  if (params.direction !== undefined) result.direction = params.direction;
  if (params.status !== undefined) result.status = params.status;
  if (params.page !== undefined) result.page = params.page;
  if (params.pageSize !== undefined) result.pageSize = params.pageSize;
  return result;
}

export function validateRespondGroupInvitationPayload(
  payload: RespondGroupInvitationRequest,
): string | null {
  if (
    payload.status !== 'ACCEPTED' &&
    payload.status !== 'REJECTED' &&
    payload.status !== 'CANCELLED'
  ) {
    return 'Trạng thái phản hồi chỉ nhận ACCEPTED, REJECTED hoặc CANCELLED.';
  }
  return null;
}

export function validateTransferGroupLeaderPayload(
  payload: TransferGroupLeaderRequest,
): string | null {
  if (!isValidUuid(payload.targetProfileId)) {
    return 'Mã hồ sơ thành viên nhận quyền không đúng định dạng UUID.';
  }
  return null;
}

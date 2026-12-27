import {
  isValidIsoDate,
  isValidIsoDateTimeWithOffset,
  isValidUuid,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  AdminAuditLogsListParams,
  AdminDashboardOverviewParams,
  AdminDashboardTrendsParams,
  AdminRoomsListParams,
  AdminUsersListParams,
  WarnAdminUserPayload,
} from '../types';

const MAX_RANGE_DAYS = 365;
const MAX_LOCATION_KEYWORD_LENGTH = 100;
const MAX_LIMIT = 100;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function validateLocationKeyword(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_LOCATION_KEYWORD_LENGTH) {
    throw new Error(
      `Từ khóa khu vực phải từ 1 đến ${MAX_LOCATION_KEYWORD_LENGTH} ký tự.`,
    );
  }
  return trimmed;
}

function validatePairedDateRange(
  from?: string,
  to?: string,
): { from?: string; to?: string } {
  const hasFrom = from !== undefined;
  const hasTo = to !== undefined;
  if (hasFrom !== hasTo) {
    throw new Error('Phải truyền đồng thời cả ngày bắt đầu (from) và ngày kết thúc (to).');
  }
  if (!hasFrom || !hasTo || !from || !to) {
    return {};
  }
  const f = from.trim();
  const t = to.trim();
  if (!isValidIsoDate(f) || !isValidIsoDate(t)) {
    throw new Error('Ngày from/to phải đúng định dạng YYYY-MM-DD.');
  }
  if (f > t) {
    throw new Error('Ngày bắt đầu (from) không được lớn hơn ngày kết thúc (to).');
  }
  const diffDaysInclusive =
    Math.round(
      (Date.parse(`${t}T00:00:00Z`) - Date.parse(`${f}T00:00:00Z`)) / MS_PER_DAY,
    ) + 1;
  if (diffDaysInclusive > MAX_RANGE_DAYS) {
    throw new Error(`Khoảng thời gian thống kê tối đa ${MAX_RANGE_DAYS} ngày.`);
  }
  return { from: f, to: t };
}

export function buildAdminDashboardOverviewParams(
  params: AdminDashboardOverviewParams = {},
): AdminDashboardOverviewParams {
  const query: AdminDashboardOverviewParams = {
    ...validatePairedDateRange(params.from, params.to),
  };
  if (params.locationKeyword !== undefined) {
    query.locationKeyword = validateLocationKeyword(params.locationKeyword);
  }
  return query;
}

export function buildAdminDashboardTrendsParams(
  params: AdminDashboardTrendsParams = {},
): AdminDashboardTrendsParams {
  const hasRange = params.from !== undefined || params.to !== undefined;
  if (params.period !== undefined && hasRange) {
    throw new Error('Không thể truyền đồng thời period và from/to.');
  }

  const query: AdminDashboardTrendsParams = {};
  if (params.period !== undefined) {
    query.period = params.period;
  } else {
    Object.assign(query, validatePairedDateRange(params.from, params.to));
  }
  if (params.locationKeyword !== undefined) {
    query.locationKeyword = validateLocationKeyword(params.locationKeyword);
  }
  return query;
}

export function validateAdminRequiredReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length < 5 || trimmed.length > 1000) {
    return 'Lý do bắt buộc phải từ 5 đến 1000 ký tự.';
  }
  return null;
}

export function validateAdminOptionalReason(reason?: string): string | null {
  if (reason === undefined) return null;
  if (reason.trim().length > 1000) {
    return 'Lý do không được vượt quá 1000 ký tự.';
  }
  return null;
}

export function validateWarnAdminUserPayload(
  payload: WarnAdminUserPayload,
): string | null {
  const message = payload.message.trim();
  if (message.length < 5 || message.length > 1000) {
    return 'Nội dung cảnh báo phải từ 5 đến 1000 ký tự.';
  }
  if (
    payload.relatedComplaintId !== undefined &&
    !isValidUuid(payload.relatedComplaintId)
  ) {
    return 'Mã khiếu nại liên quan không đúng định dạng UUID.';
  }
  return null;
}

export function buildAdminUsersParams(
  params: AdminUsersListParams = {},
): AdminUsersListParams {
  const err = validatePagination(params.page, params.limit, MAX_LIMIT);
  if (err) throw new Error(err);

  const query: AdminUsersListParams = {};
  if (params.role) query.role = params.role;
  if (params.accountStatus) query.accountStatus = params.accountStatus;
  if (params.hasBadDebt) query.hasBadDebt = params.hasBadDebt;
  if (params.keyword !== undefined) {
    const trimmed = params.keyword.trim();
    if (trimmed.length > 200) {
      throw new Error('Từ khóa tìm kiếm tối đa 200 ký tự.');
    }
    if (trimmed.length > 0) {
      query.keyword = trimmed;
    }
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  return query;
}

export function buildAdminRoomsParams(
  params: AdminRoomsListParams = {},
): AdminRoomsListParams {
  const err = validatePagination(params.page, params.limit, MAX_LIMIT);
  if (err) throw new Error(err);

  const query: AdminRoomsListParams = {};
  if (params.adminLocked) query.adminLocked = params.adminLocked;
  if (params.visibilityStatus) query.visibilityStatus = params.visibilityStatus;
  if (params.occupancyStatus) query.occupancyStatus = params.occupancyStatus;
  if (params.keyword !== undefined) {
    const trimmed = params.keyword.trim();
    if (trimmed.length > 200) {
      throw new Error('Từ khóa tìm kiếm tối đa 200 ký tự.');
    }
    if (trimmed.length > 0) {
      query.keyword = trimmed;
    }
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  return query;
}

function validateAuditDateBound(raw: string, label: string): string {
  const trimmed = raw.trim();
  if (!isValidIsoDate(trimmed) && !isValidIsoDateTimeWithOffset(trimmed)) {
    throw new Error(`${label} phải theo định dạng YYYY-MM-DD hoặc ISO 8601 có múi giờ.`);
  }
  return trimmed;
}

export function buildAdminAuditLogsParams(
  params: AdminAuditLogsListParams = {},
): AdminAuditLogsListParams {
  const err = validatePagination(params.page, params.limit, MAX_LIMIT);
  if (err) throw new Error(err);

  const query: AdminAuditLogsListParams = {};
  if (params.entityType !== undefined) {
    const trimmed = params.entityType.trim();
    if (trimmed.length > 60) {
      throw new Error('entityType không được vượt quá 60 ký tự.');
    }
    if (trimmed.length > 0) query.entityType = trimmed;
  }
  if (params.entityId) {
    if (!isValidUuid(params.entityId)) {
      throw new Error('entityId không đúng định dạng UUID.');
    }
    query.entityId = params.entityId.trim();
  }
  if (params.action !== undefined) {
    const trimmed = params.action.trim();
    if (trimmed.length > 60) {
      throw new Error('action không được vượt quá 60 ký tự.');
    }
    if (trimmed.length > 0) query.action = trimmed;
  }
  if (params.actorId) {
    if (!isValidUuid(params.actorId)) {
      throw new Error('actorId không đúng định dạng UUID.');
    }
    query.actorId = params.actorId.trim();
  }
  if (params.from !== undefined) {
    query.from = validateAuditDateBound(params.from, 'Ngày bắt đầu (from)');
  }
  if (params.to !== undefined) {
    query.to = validateAuditDateBound(params.to, 'Ngày kết thúc (to)');
  }
  if (query.from && query.to) {
    const fromMs = Date.parse(isValidIsoDate(query.from) ? `${query.from}T00:00:00Z` : query.from);
    const toMs = Date.parse(isValidIsoDate(query.to) ? `${query.to}T23:59:59.999Z` : query.to);
    if (!Number.isNaN(fromMs) && !Number.isNaN(toMs) && fromMs > toMs) {
      throw new Error('Ngày bắt đầu (from) không được lớn hơn ngày kết thúc (to).');
    }
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  return query;
}

import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import { ENDPOINTS } from '@/api/endpoints';
import {
  MockHttpError,
  installMockAdapter,
  registerMockHandler,
  type MockRouteHandler,
} from '@/api/mockAdapter';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { mockAdminAuditLogsService } from '../services/mockAdminAuditLogsService';
import { mockAdminComplaintsService } from '../services/mockAdminComplaintsService';
import { mockAdminListingsService } from '../services/mockAdminListingsService';
import { mockAdminPortalService } from '../services/mockAdminPortalService';
import { mockAdminUsersService } from '../services/mockAdminUsersService';
import type {
  AdminComplaintActionInput,
  AdminComplaintSanctionId,
  AdminKycChecklistState,
  AdminListingModerationInput,
  AdminListingModerationMode,
  AdminListingReportReviewInput,
  AdminUserActionInput,
  AdminUserActionMode,
  AdminUserLockType,
  ApproveKycInput,
  RejectKycInput,
  SaveKycDraftInput,
} from '../types';

function assertNotAborted(config: InternalAxiosRequestConfig): void {
  if (config.signal?.aborted) {
    throw new AxiosError('Request canceled', AxiosError.ERR_CANCELED, config);
  }
}

function toPayloadRecord(payload: unknown): Record<string, unknown> {
  if (payload === undefined) {
    return {};
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    throw new MockHttpError('Dữ liệu gửi lên không hợp lệ.', 400, 'Bad Request');
  }
  return payload as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, key: string, fallback = ''): string {
  const value = record[key];
  return typeof value === 'string' ? value : fallback;
}

function readChecklist(record: Record<string, unknown>): AdminKycChecklistState {
  const raw = record.checklist;
  if (typeof raw !== 'object' || raw === null) {
    return {
      idCardAuthentic: false,
      identityMatchesAccount: false,
      ownershipValid: false,
    };
  }
  const entry = raw as Record<string, unknown>;
  return {
    idCardAuthentic: entry.idCardAuthentic === true,
    identityMatchesAccount: entry.identityMatchesAccount === true,
    ownershipValid: entry.ownershipValid === true,
  };
}

function toSuccessResponse<T>(
  data: T,
  message: string,
  config: InternalAxiosRequestConfig,
): AxiosResponse<ApiResponse<T>> {
  return {
    data: {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
}

function readActionMode(raw: string): AdminUserActionMode {
  if (raw === 'lock') return 'lock';
  if (raw === 'unlock') return 'unlock';
  return 'warn';
}

function readLockType(raw: string): AdminUserLockType | undefined {
  if (raw === 'temp_locked_7d') return 'temp_locked_7d';
  if (raw === 'temp_locked_review') return 'temp_locked_review';
  if (raw === 'permanently_locked') return 'permanently_locked';
  return undefined;
}

function readSanctions(raw: unknown): AdminComplaintSanctionId[] {
  if (!Array.isArray(raw)) return [];
  const allowed: AdminComplaintSanctionId[] = [
    'temp_lock_account',
    'perm_lock_account',
    'hide_listing',
    'revoke_landlord',
  ];
  return raw.filter((item): item is AdminComplaintSanctionId =>
    typeof item === 'string' && allowed.includes(item as AdminComplaintSanctionId),
  );
}

export const adminPortalMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.ADMIN_PORTAL.OVERVIEW;
  const draftMatch = /^\/admin\/kyc\/([^/]+)\/draft$/.exec(path);
  const approveMatch = /^\/admin\/kyc\/([^/]+)\/approve$/.exec(path);
  const rejectMatch = /^\/admin\/kyc\/([^/]+)\/reject$/.exec(path);
  const isUsersList = method === 'get' && path === ENDPOINTS.ADMIN_PORTAL.USERS;
  const userDetailMatch =
    method === 'get' ? /^\/admin\/users\/([^/]+)$/.exec(path) : null;
  const userActionMatch =
    method === 'post' ? /^\/admin\/users\/([^/]+)\/actions$/.exec(path) : null;
  const isListingsList = method === 'get' && path === ENDPOINTS.ADMIN_PORTAL.LISTINGS;
  const listingDetailMatch =
    method === 'get' ? /^\/admin\/listings\/([^/]+)$/.exec(path) : null;
  const listingModerateMatch =
    method === 'post' ? /^\/admin\/listings\/([^/]+)\/moderate$/.exec(path) : null;
  const listingReportReviewMatch =
    method === 'post'
      ? /^\/admin\/listings\/([^/]+)\/reports\/([^/]+)\/review$/.exec(path)
      : null;
  const isComplaintsList = method === 'get' && path === ENDPOINTS.ADMIN_PORTAL.COMPLAINTS;
  const complaintDetailMatch =
    method === 'get' ? /^\/admin\/complaints\/([^/]+)$/.exec(path) : null;
  const complaintResolveMatch =
    method === 'post' ? /^\/admin\/complaints\/([^/]+)\/resolve$/.exec(path) : null;
  const isAuditLogsList = method === 'get' && path === ENDPOINTS.ADMIN_PORTAL.AUDIT_LOGS;
  const auditActorMatch =
    method === 'get' ? /^\/admin\/audit-logs\/actors\/([^/]+)$/.exec(path) : null;

  const isMatched =
    isOverview ||
    Boolean(method === 'post' && draftMatch) ||
    Boolean(method === 'post' && approveMatch) ||
    Boolean(method === 'post' && rejectMatch) ||
    isUsersList ||
    Boolean(userDetailMatch) ||
    Boolean(userActionMatch) ||
    isListingsList ||
    Boolean(listingDetailMatch) ||
    Boolean(listingModerateMatch) ||
    Boolean(listingReportReviewMatch) ||
    isComplaintsList ||
    Boolean(complaintDetailMatch) ||
    Boolean(complaintResolveMatch) ||
    isAuditLogsList ||
    Boolean(auditActorMatch);

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  if (isComplaintsList) {
    const data = await mockAdminComplaintsService.getComplaints();
    return toSuccessResponse(data, 'Tải danh sách khiếu nại thành công.', config);
  }

  if (complaintDetailMatch) {
    const data = await mockAdminComplaintsService.getComplaintById(
      decodeURIComponent(complaintDetailMatch[1]),
    );
    return toSuccessResponse(data, 'Tải hồ sơ khiếu nại thành công.', config);
  }

  if (complaintResolveMatch) {
    const record = toPayloadRecord(payload);
    const input: AdminComplaintActionInput = {
      complaintId: decodeURIComponent(complaintResolveMatch[1]),
      decision: readString(record, 'decision') === 'reject' ? 'reject' : 'resolve',
      sanctions: readSanctions(record.sanctions),
      conclusionNote: readString(record, 'conclusionNote'),
      isDraft: record.isDraft === true,
    };
    const data = await mockAdminComplaintsService.resolveComplaint(input);
    return toSuccessResponse(
      data,
      input.isDraft
        ? 'Đã lưu bản nháp thẩm định khiếu nại.'
        : input.decision === 'resolve'
          ? 'Đã giải quyết khiếu nại & ghi nhật ký hệ thống.'
          : 'Đã bác bỏ khiếu nại & ghi nhật ký hệ thống.',
      config,
    );
  }

  if (isAuditLogsList) {
    const data = await mockAdminAuditLogsService.getLogs();
    return toSuccessResponse(data, 'Tải nhật ký hệ thống thành công.', config);
  }

  if (auditActorMatch) {
    const data = await mockAdminAuditLogsService.getActorDetail(
      decodeURIComponent(auditActorMatch[1]),
    );
    return toSuccessResponse(data, 'Tải hồ sơ hoạt động tài khoản thành công.', config);
  }

  if (isListingsList) {
    const data = await mockAdminListingsService.getListings();
    return toSuccessResponse(data, 'Tải danh sách tin đăng thành công.', config);
  }

  if (listingDetailMatch) {
    const data = await mockAdminListingsService.getListingById(
      decodeURIComponent(listingDetailMatch[1]),
    );
    return toSuccessResponse(data, 'Tải chi tiết tin đăng thành công.', config);
  }

  if (listingModerateMatch) {
    const record = toPayloadRecord(payload);
    const mode: AdminListingModerationMode =
      readString(record, 'mode') === 'restore' ? 'restore' : 'force_hide';
    const input: AdminListingModerationInput = {
      listingId: decodeURIComponent(listingModerateMatch[1]),
      mode,
      reason: readString(record, 'reason'),
      notifyLandlord: record.notifyLandlord === true,
    };
    const data = await mockAdminListingsService.moderateListing(input);
    return toSuccessResponse(
      data,
      mode === 'restore'
        ? 'Đã khôi phục hiển thị tin đăng.'
        : 'Đã cưỡng chế ẩn tin đăng.',
      config,
    );
  }

  if (listingReportReviewMatch) {
    const record = toPayloadRecord(payload);
    const input: AdminListingReportReviewInput = {
      listingId: decodeURIComponent(listingReportReviewMatch[1]),
      reportId: decodeURIComponent(listingReportReviewMatch[2]),
      reviewNote: readString(record, 'reviewNote'),
    };
    const data = await mockAdminListingsService.reviewReport(input);
    return toSuccessResponse(data, 'Đã đánh dấu rà soát báo cáo vi phạm.', config);
  }

  if (isOverview) {
    const data = await mockAdminPortalService.getOverview();
    return toSuccessResponse(data, 'Tải dữ liệu tổng quan quản trị thành công.', config);
  }

  if (isUsersList) {
    const data = await mockAdminUsersService.getUsers();
    return toSuccessResponse(data, 'Tải danh sách tài khoản thành công.', config);
  }

  if (userDetailMatch) {
    const data = await mockAdminUsersService.getUserById(
      decodeURIComponent(userDetailMatch[1]),
    );
    return toSuccessResponse(data, 'Tải chi tiết tài khoản thành công.', config);
  }

  if (userActionMatch) {
    const record = toPayloadRecord(payload);
    const mode = readActionMode(readString(record, 'mode'));
    const input: AdminUserActionInput = {
      userId: decodeURIComponent(userActionMatch[1]),
      mode,
      lockType: readLockType(readString(record, 'lockType')),
      reason: readString(record, 'reason'),
    };
    const data = await mockAdminUsersService.performAction(input);
    const message =
      mode === 'lock'
        ? 'Đã khóa tài khoản người dùng.'
        : mode === 'unlock'
          ? 'Đã mở khóa tài khoản người dùng.'
          : 'Đã gửi cảnh cáo nhắc nhở tới người dùng.';
    return toSuccessResponse(data, message, config);
  }

  if (draftMatch) {
    const record = toPayloadRecord(payload);
    const input: SaveKycDraftInput = {
      kycId: decodeURIComponent(draftMatch[1]),
      checklist: readChecklist(record),
      internalNote: readString(record, 'internalNote'),
    };
    const data = await mockAdminPortalService.saveDraft(input);
    return toSuccessResponse(data, 'Đã lưu nháp kết quả thẩm định.', config);
  }

  if (approveMatch) {
    const record = toPayloadRecord(payload);
    const input: ApproveKycInput = {
      kycId: decodeURIComponent(approveMatch[1]),
      checklist: readChecklist(record),
      internalNote: readString(record, 'internalNote'),
    };
    const data = await mockAdminPortalService.approveKyc(input);
    return toSuccessResponse(data, 'Đã phê duyệt hồ sơ & nâng cấp quyền Chủ trọ.', config);
  }

  if (rejectMatch) {
    const record = toPayloadRecord(payload);
    const rawMode = readString(record, 'mode');
    const input: RejectKycInput = {
      kycId: decodeURIComponent(rejectMatch[1]),
      mode: rawMode === 'needs_supplement' ? 'needs_supplement' : 'reject',
      reason: readString(record, 'reason'),
      internalNote: readString(record, 'internalNote'),
    };
    const data = await mockAdminPortalService.rejectKyc(input);
    return toSuccessResponse(
      data,
      input.mode === 'needs_supplement'
        ? 'Đã gửi yêu cầu bổ sung hồ sơ tới ứng viên.'
        : 'Đã từ chối hồ sơ KYC chủ trọ.',
      config,
    );
  }

  return null;
};

export function registerAdminPortalMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(adminPortalMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}

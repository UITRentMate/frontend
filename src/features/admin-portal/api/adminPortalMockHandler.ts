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

import { mockAdminPortalService } from '../services/mockAdminPortalService';
import type {
  AdminKycChecklistState,
  AdminPortalOverview,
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

function toSuccessResponse(
  data: AdminPortalOverview,
  message: string,
  config: InternalAxiosRequestConfig,
): AxiosResponse<ApiResponse<AdminPortalOverview>> {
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

  const isMatched =
    isOverview ||
    Boolean(method === 'post' && draftMatch) ||
    Boolean(method === 'post' && approveMatch) ||
    Boolean(method === 'post' && rejectMatch);

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  if (isOverview) {
    const data = await mockAdminPortalService.getOverview();
    return toSuccessResponse(data, 'Tải dữ liệu tổng quan quản trị thành công.', config);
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

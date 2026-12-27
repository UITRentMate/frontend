import { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { ENDPOINTS } from '@/api/endpoints';
import {
  MockHttpError,
  installMockAdapter,
  registerMockHandler,
  type MockRouteHandler,
} from '@/api/mockAdapter';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { mockLandlordResidentsService } from '../services/mockLandlordResidentsService';
import type { LandlordResidentsOverview } from '../types';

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

function readBoolean(record: Record<string, unknown>, key: string, fallback = false): boolean {
  const value = record[key];
  return typeof value === 'boolean' ? value : fallback;
}

function rethrowAsHttpError(err: unknown): never {
  if (err instanceof MockHttpError) {
    throw err;
  }
  const status =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode?: number }).statusCode)
      : 400;
  const statusText =
    status === 404 ? 'Not Found' : status === 422 ? 'Unprocessable Entity' : 'Bad Request';
  const message = err instanceof Error ? err.message : 'Thao tác cư dân thất bại.';
  throw new MockHttpError(message, status, statusText);
}

export const landlordResidentsMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.LANDLORD_RESIDENTS.OVERVIEW;
  const isAddResident = method === 'post' && path === ENDPOINTS.LANDLORD_RESIDENTS.ADD_RESIDENT;
  const removeMatch = /^\/landlord\/residents\/([^/]+)\/remove$/.exec(path);
  const remindMatch = /^\/landlord\/residents\/([^/]+)\/remind-cccd$/.exec(path);
  const registerMatch = /^\/landlord\/residents\/([^/]+)\/mark-registered$/.exec(path);

  const isMatched =
    isOverview ||
    isAddResident ||
    Boolean(method === 'post' && (removeMatch || remindMatch || registerMatch));

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  let data: ApiResponse<LandlordResidentsOverview> | null = null;

  try {
    if (isOverview) {
      data = await mockLandlordResidentsService.wrapApiOverview(
        () => mockLandlordResidentsService.getOverview(),
        'Tải danh sách cư dân & tạm trú thành công.',
      );
    } else if (isAddResident) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordResidentsService.wrapApiOverview(
        () =>
          mockLandlordResidentsService.addResidentToRoom({
            roomCode: readString(body, 'roomCode'),
            candidateId:
              typeof body.candidateId === 'string' ? body.candidateId : undefined,
            phone: readString(body, 'phone'),
            fullName: readString(body, 'fullName'),
            gender: readString(body, 'gender', 'Nam'),
            birthDateDisplay: readString(body, 'birthDateDisplay', '01/01/2004'),
            cccdFull: readString(body, 'cccdFull'),
            cccdIssuingAuthority: readString(
              body,
              'cccdIssuingAuthority',
              'Cục Cảnh sát QLHC về TTXH',
            ),
            permanentAddress: readString(body, 'permanentAddress'),
            hasTwoSidedCccd: readBoolean(body, 'hasTwoSidedCccd', false),
            moveInDateIso: readString(body, 'moveInDateIso'),
          }),
        'Đã thêm cư dân mới vào phòng.',
      );
    } else if (removeMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordResidentsService.wrapApiOverview(
        () =>
          mockLandlordResidentsService.removeResident({
            residentId: decodeURIComponent(removeMatch[1]),
            reason: readString(body, 'reason'),
          }),
        'Đã gỡ cư dân khỏi phòng & giải phóng chỗ trống.',
      );
    } else if (remindMatch) {
      data = await mockLandlordResidentsService.wrapApiOverview(
        () => mockLandlordResidentsService.remindCccd(decodeURIComponent(remindMatch[1])),
        'Đã gửi thông báo nhắc bổ sung CCCD qua App RentMate.',
      );
    } else if (registerMatch) {
      data = await mockLandlordResidentsService.wrapApiOverview(
        () =>
          mockLandlordResidentsService.markResidenceSubmitted(
            decodeURIComponent(registerMatch[1]),
          ),
        'Đã xác nhận hoàn tất khai báo tạm trú Công an (CT01).',
      );
    }
  } catch (err) {
    rethrowAsHttpError(err);
  }

  assertNotAborted(config);

  if (data === null) {
    return null;
  }

  return { data, status: 200, statusText: 'OK', headers: {}, config };
};

export function registerLandlordResidentsMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(landlordResidentsMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}

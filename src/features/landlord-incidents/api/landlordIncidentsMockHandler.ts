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

import { mockLandlordIncidentsService } from '../services/mockLandlordIncidentsService';
import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IntakeIncidentInput,
  LandlordIncidentsOverview,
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

function readNumber(record: Record<string, unknown>, key: string, fallback = 0): number {
  const value = record[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function readBoolean(record: Record<string, unknown>, key: string, fallback = false): boolean {
  const value = record[key];
  return typeof value === 'boolean' ? value : fallback;
}

function readCreateAttachments(
  record: Record<string, unknown>,
): CreateLandlordIncidentInput['attachments'] {
  const raw = record.attachments;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.reduce<CreateLandlordIncidentInput['attachments']>((acc, item) => {
    if (typeof item === 'object' && item !== null) {
      const entry = item as Record<string, unknown>;
      const fileName = readString(entry, 'fileName');
      const url = readString(entry, 'url');
      if (fileName && url) {
        acc.push({
          fileName,
          fileSizeLabel: readString(entry, 'fileSizeLabel', '1.0 MB'),
          kind: readString(entry, 'kind') === 'video' ? 'video' : 'image',
          url,
        });
      }
    }
    return acc;
  }, []);
}

function readAfterPhotos(record: Record<string, unknown>): CompleteIncidentInput['afterPhotos'] {
  const raw = record.afterPhotos;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.reduce<CompleteIncidentInput['afterPhotos']>((acc, item) => {
    if (typeof item === 'object' && item !== null) {
      const entry = item as Record<string, unknown>;
      const fileName = readString(entry, 'fileName');
      const url = readString(entry, 'url');
      if (fileName && url) {
        acc.push({
          fileName,
          fileSizeLabel: readString(entry, 'fileSizeLabel', '1.0 MB'),
          url,
        });
      }
    }
    return acc;
  }, []);
}

function toSuccessResponse(
  data: LandlordIncidentsOverview,
  message: string,
  config: InternalAxiosRequestConfig,
): AxiosResponse<ApiResponse<LandlordIncidentsOverview>> {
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

export const landlordIncidentsMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.LANDLORD_INCIDENTS.OVERVIEW;
  const isCreate = method === 'post' && path === ENDPOINTS.LANDLORD_INCIDENTS.CREATE;
  const isAddTech = method === 'post' && path === ENDPOINTS.LANDLORD_INCIDENTS.TECHNICIANS;

  const intakeMatch = /^\/landlord\/incidents\/([^/]+)\/intake$/.exec(path);
  const completeMatch = /^\/landlord\/incidents\/([^/]+)\/complete$/.exec(path);
  const remindMatch = /^\/landlord\/incidents\/([^/]+)\/remind-acceptance$/.exec(path);
  const closeSlaMatch = /^\/landlord\/incidents\/([^/]+)\/close-sla$/.exec(path);

  const isMatched =
    isOverview ||
    isCreate ||
    isAddTech ||
    Boolean(method === 'post' && intakeMatch) ||
    Boolean(method === 'post' && completeMatch) ||
    Boolean(method === 'post' && remindMatch) ||
    Boolean(method === 'post' && closeSlaMatch);

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  if (isOverview) {
    const data = await mockLandlordIncidentsService.getOverview();
    return toSuccessResponse(data, 'Tải danh sách sự cố và sửa chữa thành công.', config);
  }

  if (isCreate) {
    const record = toPayloadRecord(payload);
    const input: CreateLandlordIncidentInput = {
      roomCode: readString(record, 'roomCode'),
      priority: readString(record, 'priority') === 'urgent' ? 'urgent' : 'normal',
      title: readString(record, 'title'),
      description: readString(record, 'description'),
      attachments: readCreateAttachments(record),
    };
    const data = await mockLandlordIncidentsService.createIncident(input);
    return toSuccessResponse(data, 'Đã lập phiếu sự cố mới.', config);
  }

  if (isAddTech) {
    const record = toPayloadRecord(payload);
    const input: AddTechnicianInput = {
      name: readString(record, 'name'),
      specialty: readString(record, 'specialty'),
      phone: readString(record, 'phone'),
    };
    const data = await mockLandlordIncidentsService.addTechnician(input);
    return toSuccessResponse(data, 'Đã thêm thợ kỹ thuật vào danh bạ.', config);
  }

  if (intakeMatch) {
    const record = toPayloadRecord(payload);
    const ticketId = decodeURIComponent(intakeMatch[1]);
    const input: IntakeIncidentInput = {
      ticketId,
      scheduledSlotLabel: readString(record, 'scheduledSlotLabel'),
      technicianId: readString(record, 'technicianId'),
      actionPlanNote: readString(record, 'actionPlanNote'),
      notifyTenantSms: readBoolean(record, 'notifyTenantSms', true),
      asDraft: readBoolean(record, 'asDraft', false),
    };
    const data = await mockLandlordIncidentsService.intakeIncident(input);
    return toSuccessResponse(
      data,
      input.asDraft ? 'Đã lưu nháp phương án xử lý.' : 'Đã xác nhận tiếp nhận & hẹn thợ.',
      config,
    );
  }

  if (completeMatch) {
    const record = toPayloadRecord(payload);
    const ticketId = decodeURIComponent(completeMatch[1]);
    const input: CompleteIncidentInput = {
      ticketId,
      actualCostVnd: readNumber(record, 'actualCostVnd', 0),
      costBearer: readString(record, 'costBearer') === 'tenant' ? 'tenant' : 'landlord',
      afterPhotos: readAfterPhotos(record),
      messageToTenant: readString(record, 'messageToTenant'),
      asDraft: readBoolean(record, 'asDraft', false),
    };
    const data = await mockLandlordIncidentsService.completeIncident(input);
    return toSuccessResponse(
      data,
      input.asDraft ? 'Đã lưu nháp chi phí sửa chữa.' : 'Đã báo xong & gửi yêu cầu nghiệm thu.',
      config,
    );
  }

  if (remindMatch) {
    const ticketId = decodeURIComponent(remindMatch[1]);
    const data = await mockLandlordIncidentsService.remindAcceptance(ticketId);
    return toSuccessResponse(data, 'Đã gửi thông báo nhắc duyệt tới khách thuê.', config);
  }

  if (closeSlaMatch) {
    const ticketId = decodeURIComponent(closeSlaMatch[1]);
    const data = await mockLandlordIncidentsService.closeBySla(ticketId);
    return toSuccessResponse(data, 'Đã đóng phiếu sự cố theo quy tắc SLA UC-25.', config);
  }

  return null;
};

export function registerLandlordIncidentsMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(landlordIncidentsMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}

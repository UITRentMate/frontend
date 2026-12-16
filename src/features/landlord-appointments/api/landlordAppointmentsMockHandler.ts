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

import { mockLandlordAppointmentsService } from '../services/mockLandlordAppointmentsService';
import type { LandlordAppointmentsOverview } from '../types';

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

function readOptionalString(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === 'string' ? value : undefined;
}

export const landlordAppointmentsMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.LANDLORD_APPOINTMENTS.OVERVIEW;
  const isCreateAppointment =
    method === 'post' && path === ENDPOINTS.LANDLORD_APPOINTMENTS.CREATE_APPOINTMENT;

  const approveRequestMatch = /^\/landlord\/rental-requests\/([^/]+)\/approve$/.exec(path);
  const rejectRequestMatch = /^\/landlord\/rental-requests\/([^/]+)\/reject$/.exec(path);
  const remindDepositMatch = /^\/landlord\/deposit-holds\/([^/]+)\/remind$/.exec(path);
  const confirmDepositMatch = /^\/landlord\/deposit-holds\/([^/]+)\/confirm-payment$/.exec(path);
  const cancelDepositMatch = /^\/landlord\/deposit-holds\/([^/]+)\/cancel$/.exec(path);
  const activateContractMatch = /^\/landlord\/deposit-holds\/([^/]+)\/activate-contract$/.exec(
    path,
  );
  const confirmAptMatch = /^\/landlord\/appointments\/([^/]+)\/confirm$/.exec(path);
  const rescheduleAptMatch = /^\/landlord\/appointments\/([^/]+)\/reschedule$/.exec(path);
  const completeAptMatch = /^\/landlord\/appointments\/([^/]+)\/complete$/.exec(path);
  const cancelAptMatch = /^\/landlord\/appointments\/([^/]+)\/cancel$/.exec(path);

  const isMatched =
    isOverview ||
    isCreateAppointment ||
    Boolean(method === 'post' && approveRequestMatch) ||
    Boolean(method === 'post' && rejectRequestMatch) ||
    Boolean(method === 'post' && remindDepositMatch) ||
    Boolean(method === 'post' && confirmDepositMatch) ||
    Boolean(method === 'post' && cancelDepositMatch) ||
    Boolean(method === 'post' && activateContractMatch) ||
    Boolean(method === 'post' && confirmAptMatch) ||
    Boolean(method === 'patch' && rescheduleAptMatch) ||
    Boolean(method === 'post' && completeAptMatch) ||
    Boolean(method === 'post' && cancelAptMatch);

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  let data: ApiResponse<LandlordAppointmentsOverview> | null = null;

  if (isOverview) {
    data = await mockLandlordAppointmentsService.getOverview();
  } else if (isCreateAppointment) {
    const body = toPayloadRecord(payload);
    data = await mockLandlordAppointmentsService.createExternalAppointment({
      guestName: readString(body, 'guestName'),
      phone: readString(body, 'phone'),
      roomCode: readString(body, 'roomCode'),
      scheduledDateIso: readString(body, 'scheduledDateIso'),
      scheduledTime24: readString(body, 'scheduledTime24'),
      note: readString(body, 'note'),
    });
  } else if (method === 'post' && approveRequestMatch) {
    data = await mockLandlordAppointmentsService.approveRentalRequest(
      decodeURIComponent(approveRequestMatch[1]),
    );
  } else if (method === 'post' && rejectRequestMatch) {
    const body = toPayloadRecord(payload);
    data = await mockLandlordAppointmentsService.rejectRentalRequest({
      targetId: decodeURIComponent(rejectRequestMatch[1]),
      reason: readString(body, 'reason'),
    });
  } else if (method === 'post' && remindDepositMatch) {
    data = await mockLandlordAppointmentsService.sendDepositReminder(
      decodeURIComponent(remindDepositMatch[1]),
    );
  } else if (method === 'post' && confirmDepositMatch) {
    data = await mockLandlordAppointmentsService.confirmDepositPayment(
      decodeURIComponent(confirmDepositMatch[1]),
    );
  } else if (method === 'post' && cancelDepositMatch) {
    const body = toPayloadRecord(payload);
    data = await mockLandlordAppointmentsService.cancelDepositHold({
      targetId: decodeURIComponent(cancelDepositMatch[1]),
      reason: readString(body, 'reason'),
    });
  } else if (method === 'post' && activateContractMatch) {
    data = await mockLandlordAppointmentsService.activateContract(
      decodeURIComponent(activateContractMatch[1]),
    );
  } else if (method === 'post' && confirmAptMatch) {
    const body = toPayloadRecord(payload);
    data = await mockLandlordAppointmentsService.confirmAppointment({
      appointmentId: decodeURIComponent(confirmAptMatch[1]),
      slotId: readOptionalString(body, 'slotId'),
    });
  } else if (method === 'patch' && rescheduleAptMatch) {
    const body = toPayloadRecord(payload);
    data = await mockLandlordAppointmentsService.rescheduleAppointment({
      appointmentId: decodeURIComponent(rescheduleAptMatch[1]),
      scheduledDateIso: readString(body, 'scheduledDateIso'),
      scheduledTime24: readString(body, 'scheduledTime24'),
      note: readOptionalString(body, 'note'),
    });
  } else if (method === 'post' && completeAptMatch) {
    data = await mockLandlordAppointmentsService.completeAppointment(
      decodeURIComponent(completeAptMatch[1]),
    );
  } else if (method === 'post' && cancelAptMatch) {
    const body = toPayloadRecord(payload);
    data = await mockLandlordAppointmentsService.cancelAppointment({
      targetId: decodeURIComponent(cancelAptMatch[1]),
      reason: readString(body, 'reason'),
    });
  }

  assertNotAborted(config);

  if (data === null) {
    return null;
  }

  return { data, status: 200, statusText: 'OK', headers: {}, config };
};

export function registerLandlordAppointmentsMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(landlordAppointmentsMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}
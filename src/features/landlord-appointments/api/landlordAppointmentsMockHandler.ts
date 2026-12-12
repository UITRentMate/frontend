import { ENDPOINTS } from '@/api/endpoints';
import {
  installMockAdapter,
  registerMockHandler,
  type MockRouteHandler,
} from '@/api/mockAdapter';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { mockLandlordAppointmentsService } from '../services/mockLandlordAppointmentsService';
import type {
  CreateExternalAppointmentInput,
  LandlordAppointmentsOverview,
} from '../types';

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

  let data: ApiResponse<LandlordAppointmentsOverview> | null = null;

  if (isOverview) {
    data = await mockLandlordAppointmentsService.getOverview();
  } else if (isCreateAppointment) {
    data = await mockLandlordAppointmentsService.createExternalAppointment(
      payload as CreateExternalAppointmentInput,
    );
  } else if (method === 'post' && approveRequestMatch) {
    data = await mockLandlordAppointmentsService.approveRentalRequest(
      decodeURIComponent(approveRequestMatch[1]),
    );
  } else if (method === 'post' && rejectRequestMatch) {
    const body = (payload as { reason?: string } | undefined) ?? {};
    data = await mockLandlordAppointmentsService.rejectRentalRequest({
      targetId: decodeURIComponent(rejectRequestMatch[1]),
      reason: body.reason ?? '',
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
    const body = (payload as { reason?: string } | undefined) ?? {};
    data = await mockLandlordAppointmentsService.cancelDepositHold({
      targetId: decodeURIComponent(cancelDepositMatch[1]),
      reason: body.reason ?? '',
    });
  } else if (method === 'post' && activateContractMatch) {
    data = await mockLandlordAppointmentsService.activateContract(
      decodeURIComponent(activateContractMatch[1]),
    );
  } else if (method === 'post' && confirmAptMatch) {
    const body = (payload as { slotId?: string } | undefined) ?? {};
    data = await mockLandlordAppointmentsService.confirmAppointment({
      appointmentId: decodeURIComponent(confirmAptMatch[1]),
      slotId: body.slotId,
    });
  } else if (method === 'patch' && rescheduleAptMatch) {
    const body =
      (payload as {
        scheduledDateIso?: string;
        scheduledTime24?: string;
        note?: string;
      } | undefined) ?? {};
    data = await mockLandlordAppointmentsService.rescheduleAppointment({
      appointmentId: decodeURIComponent(rescheduleAptMatch[1]),
      scheduledDateIso: body.scheduledDateIso ?? '',
      scheduledTime24: body.scheduledTime24 ?? '',
      note: body.note,
    });
  } else if (method === 'post' && completeAptMatch) {
    data = await mockLandlordAppointmentsService.completeAppointment(
      decodeURIComponent(completeAptMatch[1]),
    );
  } else if (method === 'post' && cancelAptMatch) {
    const body = (payload as { reason?: string } | undefined) ?? {};
    data = await mockLandlordAppointmentsService.cancelAppointment({
      targetId: decodeURIComponent(cancelAptMatch[1]),
      reason: body.reason ?? '',
    });
  }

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

import { ENDPOINTS } from '@/api/endpoints';
import {
  installMockAdapter,
  registerMockHandler,
  type MockRouteHandler,
} from '@/api/mockAdapter';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type { RoomFormValues, RoomPricingFormValues } from '@/features/rooms/types';

import { mockPropertyManagementService } from '../services/mockPropertyManagementService';
import type {
  PropertyFormValues,
  PropertyManagementData,
  PropertySettingsValues,
} from '../types';

export const propertyMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const roomMatch = /^\/properties\/([^/]+)\/rooms$/.exec(path);
  const settingsMatch = /^\/properties\/([^/]+)\/settings$/.exec(path);
  const pricingMatch = /^\/properties\/([^/]+)\/rooms\/([^/]+)\/pricing$/.exec(path);

  const isOverview = method === 'get' && path === ENDPOINTS.PROPERTIES.OVERVIEW;
  const isCreateProperty = method === 'post' && path === ENDPOINTS.PROPERTIES.CREATE;
  const isUpdateSettings = method === 'patch' && settingsMatch !== null;
  const isCreateRoom = method === 'post' && roomMatch !== null;
  const isUpdatePricing = method === 'patch' && pricingMatch !== null;

  if (!isOverview && !isCreateProperty && !isUpdateSettings && !isCreateRoom && !isUpdatePricing) {
    return null;
  }

  let data: ApiResponse<PropertyManagementData>;

  if (isOverview) {
    data = await mockPropertyManagementService.getOverview();
  } else if (isCreateProperty) {
    data = await mockPropertyManagementService.createProperty(payload as PropertyFormValues);
  } else if (isUpdateSettings && settingsMatch) {
    const body = payload as { values: PropertySettingsValues; isDraft?: boolean };
    data = await mockPropertyManagementService.updatePropertySettings({
      propertyId: decodeURIComponent(settingsMatch[1]),
      values: body.values,
      isDraft: body.isDraft,
    });
  } else if (isCreateRoom && roomMatch) {
    data = await mockPropertyManagementService.createRoom({
      propertyId: decodeURIComponent(roomMatch[1]),
      values: payload as RoomFormValues,
    });
  } else {
    const body = payload as { values: RoomPricingFormValues; copyToOtherRooms?: boolean };
    data = await mockPropertyManagementService.updateRoomPricing({
      propertyId: decodeURIComponent(pricingMatch?.[1] ?? ''),
      roomId: decodeURIComponent(pricingMatch?.[2] ?? ''),
      values: body.values,
      copyToOtherRooms: body.copyToOtherRooms,
    });
  }

  return { data, status: 200, statusText: 'OK', headers: {}, config };
};

export function registerPropertyMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(propertyMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}

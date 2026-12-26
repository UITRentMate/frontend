import type { LandlordRoomsQueryParams } from '../types';

export const landlordRoomKeys = {
  all: ['landlord-rooms'] as const,
  user: (userId: string) => [...landlordRoomKeys.all, userId] as const,
  property: (userId: string, propertyId: string) =>
    [...landlordRoomKeys.user(userId), 'property', propertyId] as const,
  list: (
    userId: string,
    propertyId: string,
    params?: LandlordRoomsQueryParams,
  ) =>
    [...landlordRoomKeys.property(userId, propertyId), 'list', params ?? {}] as const,
  detail: (userId: string, roomId: string) =>
    [...landlordRoomKeys.user(userId), 'detail', roomId] as const,
  allForMeters: (userId: string, propertyId: string) =>
    [...landlordRoomKeys.user(userId), 'all-for-meters', propertyId] as const,
};

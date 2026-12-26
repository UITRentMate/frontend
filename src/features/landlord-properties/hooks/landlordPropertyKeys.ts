import type { LandlordPropertiesQueryParams } from '../types';

export const landlordPropertyKeys = {
  all: ['landlord-properties'] as const,
  user: (userId: string) => [...landlordPropertyKeys.all, userId] as const,
  lists: (userId: string) =>
    [...landlordPropertyKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: LandlordPropertiesQueryParams) =>
    [...landlordPropertyKeys.lists(userId), params ?? {}] as const,
  detail: (userId: string, propertyId: string) =>
    [...landlordPropertyKeys.user(userId), 'detail', propertyId] as const,
  allForResidents: (userId: string) =>
    [...landlordPropertyKeys.user(userId), 'all-for-residents'] as const,
  allForMeters: (userId: string) =>
    [...landlordPropertyKeys.user(userId), 'all-for-meters'] as const,
};

export const publicPropertyKeys = {
  all: ['public-properties'] as const,
  detail: (propertyId: string) =>
    [...publicPropertyKeys.all, 'detail', propertyId] as const,
};

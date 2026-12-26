import type { RentalRequestsQueryParams } from '../types';

export const rentalRequestKeys = {
  all: ['rental-requests'] as const,
  user: (userId: string) => [...rentalRequestKeys.all, userId] as const,
  lists: (userId: string) =>
    [...rentalRequestKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: RentalRequestsQueryParams) =>
    [...rentalRequestKeys.lists(userId), params ?? {}] as const,
  detail: (userId: string, requestId: string) =>
    [...rentalRequestKeys.user(userId), 'detail', requestId] as const,
  byRoom: (userId: string, roomId: string) =>
    [...rentalRequestKeys.lists(userId), 'by-room', roomId] as const,
};

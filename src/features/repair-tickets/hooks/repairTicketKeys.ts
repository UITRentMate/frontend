import type { RepairTicketsListQueryParams } from '../types';

export const repairTicketKeys = {
  all: ['repair-tickets'] as const,
  user: (userId: string) => [...repairTicketKeys.all, userId] as const,
  lists: (userId: string) =>
    [...repairTicketKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: RepairTicketsListQueryParams) =>
    [...repairTicketKeys.lists(userId), params ?? {}] as const,
  detail: (userId: string, ticketId: string) =>
    [...repairTicketKeys.user(userId), 'detail', ticketId] as const,
};

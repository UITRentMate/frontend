import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { isValidUuidV4 } from '@/utils/contractValidators';

import { repairTicketsApi } from '../api/repairTicketsApi';
import type {
  AcceptRepairTicketPayload,
  CompleteRepairTicketPayload,
  CreateRepairTicketPayload,
  RejectRepairCompletionPayload,
  RepairTicketDetailDTO,
  RepairTicketsListQueryParams,
} from '../types';
import { repairTicketKeys } from './repairTicketKeys';

function syncUpdatedTicket(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  updated: RepairTicketDetailDTO,
): void {
  queryClient.setQueryData(repairTicketKeys.detail(userId, updated.id), updated);
  void queryClient.invalidateQueries({
    queryKey: repairTicketKeys.lists(userId),
  });
}

export function useRepairTicketsList(params?: RepairTicketsListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: repairTicketKeys.list(userId, params),
    queryFn: ({ signal }) => repairTicketsApi.list(params, signal),
    enabled: user?.role === 'tenant' || user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useRepairTicketDetail(ticketId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = ticketId.trim();

  return useQuery({
    queryKey: repairTicketKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => repairTicketsApi.getDetail(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuidV4(trimmed),
    staleTime: 30_000,
  });
}

export function useCreateRepairTicket() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: CreateRepairTicketPayload) =>
      repairTicketsApi.create(payload),
    onSuccess: (created) => syncUpdatedTicket(queryClient, userId, created),
  });
}

export function useAcceptRepairTicket() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: AcceptRepairTicketPayload;
    }) => repairTicketsApi.accept(ticketId, payload),
    onSuccess: (updated) => syncUpdatedTicket(queryClient, userId, updated),
  });
}

export function useCompleteRepairTicket() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: CompleteRepairTicketPayload;
    }) => repairTicketsApi.complete(ticketId, payload),
    onSuccess: (updated) => syncUpdatedTicket(queryClient, userId, updated),
  });
}

export function useConfirmRepairCompletion() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (ticketId: string) =>
      repairTicketsApi.confirmCompletion(ticketId),
    onSuccess: (updated) => syncUpdatedTicket(queryClient, userId, updated),
  });
}

export function useRejectRepairCompletion() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      ticketId,
      payload,
    }: {
      ticketId: string;
      payload: RejectRepairCompletionPayload;
    }) => repairTicketsApi.rejectCompletion(ticketId, payload),
    onSuccess: (updated) => syncUpdatedTicket(queryClient, userId, updated),
  });
}

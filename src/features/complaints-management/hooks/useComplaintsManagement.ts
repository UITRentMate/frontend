import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { inAppNotificationKeys } from '@/features/in-app-notifications/hooks/inAppNotificationKeys';
import { repairTicketKeys } from '@/features/repair-tickets/hooks/repairTicketKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuidV4 } from '@/utils/contractValidators';

import { complaintsManagementApi } from '../api/complaintsManagementApi';
import type {
  CreateComplaintPayload,
  ManagedComplaintDetailDTO,
  ManagedComplaintsListQueryParams,
  RequestComplaintEvidencePayload,
  ResolveComplaintPayload,
  SubmitComplaintEvidencePayload,
} from '../types';
import { complaintsManagementKeys } from './complaintsManagementKeys';

function syncComplaintCache(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  updated: ManagedComplaintDetailDTO,
): void {
  queryClient.setQueryData(
    complaintsManagementKeys.detail(userId, updated.id),
    updated,
  );
  void queryClient.invalidateQueries({
    queryKey: complaintsManagementKeys.lists(userId),
  });
  if (updated.originTicket?.id) {
    void queryClient.invalidateQueries({
      queryKey: repairTicketKeys.detail(userId, updated.originTicket.id),
    });
  }
  void queryClient.invalidateQueries({
    queryKey: inAppNotificationKeys.unreadCount(userId),
  });
}

export function useManagedComplaintsList(
  params?: ManagedComplaintsListQueryParams,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: complaintsManagementKeys.list(userId, params),
    queryFn: ({ signal }) => complaintsManagementApi.list(params, signal),
    enabled: Boolean(user),
    staleTime: 30_000,
  });
}

export function useManagedComplaintDetail(complaintId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = complaintId.trim();

  return useQuery({
    queryKey: complaintsManagementKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => complaintsManagementApi.getDetail(trimmed, signal),
    enabled: Boolean(user) && isValidUuidV4(trimmed),
    staleTime: 30_000,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: CreateComplaintPayload) =>
      complaintsManagementApi.create(payload),
    onSuccess: (created) => syncComplaintCache(queryClient, userId, created),
  });
}

export function useSubmitComplaintEvidence() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      complaintId,
      payload,
    }: {
      complaintId: string;
      payload: SubmitComplaintEvidencePayload;
    }) => complaintsManagementApi.submitEvidence(complaintId, payload),
    onSuccess: (updated) => syncComplaintCache(queryClient, userId, updated),
  });
}

export function useInvestigateComplaint() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (complaintId: string) =>
      complaintsManagementApi.investigate(complaintId),
    onSuccess: (updated) => syncComplaintCache(queryClient, userId, updated),
  });
}

export function useRequestComplaintEvidence() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      complaintId,
      payload,
    }: {
      complaintId: string;
      payload: RequestComplaintEvidencePayload;
    }) => complaintsManagementApi.requestEvidence(complaintId, payload),
    onSuccess: (updated) => syncComplaintCache(queryClient, userId, updated),
  });
}

export function useResolveComplaint() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      complaintId,
      payload,
    }: {
      complaintId: string;
      payload: ResolveComplaintPayload;
    }) => complaintsManagementApi.resolve(complaintId, payload),
    onSuccess: (updated) => syncComplaintCache(queryClient, userId, updated),
  });
}

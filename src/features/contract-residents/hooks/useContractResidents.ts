import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { contractResidentsApi } from '../api/contractResidentsApi';
import type {
  CreateResidentInvitationRequest,
  ResidentInvitationsQueryParams,
} from '../types';
import { contractResidentKeys } from './contractResidentKeys';

export function useContractResidents(contractId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = contractId.trim();

  return useQuery({
    queryKey: contractResidentKeys.contract(userId, trimmed),
    queryFn: ({ signal }) => contractResidentsApi.getResidents(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useMyResidentInvitations(params?: ResidentInvitationsQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: contractResidentKeys.invitationList(userId, params),
    queryFn: ({ signal }) =>
      contractResidentsApi.listMyInvitations(params, signal),
    enabled: user?.role === 'tenant',
    staleTime: 30_000,
  });
}

export function useInviteContractResident() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: CreateResidentInvitationRequest;
    }) => contractResidentsApi.inviteResident(contractId, payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.contract(userId, created.contractId),
      });
    },
  });
}

export function useAcceptResidentInvitation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (invitationId: string) =>
      contractResidentsApi.acceptInvitation(invitationId),
    onSuccess: (accepted) => {
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.invitations(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.contract(userId, accepted.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.lists(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.detail(userId, accepted.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: residenceReportKeys.user(userId),
      });
    },
  });
}

export function useRejectResidentInvitation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (invitationId: string) =>
      contractResidentsApi.rejectInvitation(invitationId),
    onSuccess: (rejected) => {
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.invitations(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.contract(userId, rejected.contractId),
      });
    },
  });
}

export function useCancelResidentInvitation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (invitationId: string) =>
      contractResidentsApi.cancelInvitation(invitationId),
    onSuccess: (cancelled) => {
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.invitations(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.contract(userId, cancelled.contractId),
      });
    },
  });
}

export function useRemoveContractResident() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      targetUserId,
    }: {
      contractId: string;
      targetUserId: string;
    }) => contractResidentsApi.removeResident(contractId, targetUserId),
    onSuccess: (removed) => {
      void queryClient.invalidateQueries({
        queryKey: contractResidentKeys.contract(userId, removed.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.lists(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.detail(userId, removed.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractKeys.all,
      });
      void queryClient.invalidateQueries({
        queryKey: residenceReportKeys.user(userId),
      });
    },
  });
}

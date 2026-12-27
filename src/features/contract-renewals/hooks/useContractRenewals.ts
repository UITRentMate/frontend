import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractResidentKeys } from '@/features/contract-residents/hooks/contractResidentKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { contractRenewalsApi } from '../api/contractRenewalsApi';
import type {
  CreateContractRenewalPayload,
  RespondContractRenewalPayload,
} from '../types';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useContractRenewals(contractId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = contractId.trim();

  return useQuery({
    queryKey: contractRenewalKeys.list(userId, trimmed),
    queryFn: ({ signal }) => contractRenewalsApi.list(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useCreateContractRenewal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: CreateContractRenewalPayload;
    }) => contractRenewalsApi.create(contractId, payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: contractRenewalKeys.list(userId, created.contractId),
      });
    },
  });
}

export function useRespondContractRenewal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      renewalId,
      payload,
    }: {
      contractId: string;
      renewalId: string;
      payload: RespondContractRenewalPayload;
    }) => contractRenewalsApi.respond(contractId, renewalId, payload),
    onSuccess: (result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: contractRenewalKeys.list(userId, variables.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.detail(userId, variables.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.lists(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractKeys.all,
      });
      if (result.newContract) {
        void queryClient.invalidateQueries({
          queryKey: contractResidentKeys.contract(userId, variables.contractId),
        });
        void queryClient.invalidateQueries({
          queryKey: residenceReportKeys.user(userId),
        });
      }
    },
  });
}

export function useCancelContractRenewal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      renewalId,
    }: {
      contractId: string;
      renewalId: string;
    }) => contractRenewalsApi.cancel(contractId, renewalId),
    onSuccess: (cancelled) => {
      void queryClient.invalidateQueries({
        queryKey: contractRenewalKeys.list(userId, cancelled.contractId),
      });
    },
  });
}

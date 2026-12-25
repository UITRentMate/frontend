import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuidV4 } from '@/utils/contractValidators';

import { rentalRequestsApi } from '../api/rentalRequestsApi';
import type {
  CreateRentalRequestPayload,
  RejectRentalRequestPayload,
  RentalRequestsQueryParams,
} from '../types';
import { rentalRequestKeys } from './rentalRequestKeys';

export function useRentalRequests(params?: RentalRequestsQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: rentalRequestKeys.list(userId, params),
    queryFn: ({ signal }) => rentalRequestsApi.list(params, signal),
    enabled: user?.role === 'tenant' || user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useRentalRequestDetail(requestId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = requestId.trim();

  return useQuery({
    queryKey: rentalRequestKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => rentalRequestsApi.getDetail(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuidV4(trimmed),
    staleTime: 30_000,
  });
}

export function useCreateRentalRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: CreateRentalRequestPayload) =>
      rentalRequestsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: rentalRequestKeys.lists(userId),
      });
    },
  });
}

export function useApproveRentalRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (requestId: string) => rentalRequestsApi.approve(requestId),
    onSuccess: (_, requestId) => {
      void queryClient.invalidateQueries({
        queryKey: rentalRequestKeys.detail(userId, requestId),
      });
      void queryClient.invalidateQueries({
        queryKey: rentalRequestKeys.lists(userId),
      });
      // Approving creates a DRAFT contract and holds the room for 48h
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.lists(userId),
      });
    },
  });
}

export function useRejectRentalRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string;
      payload: RejectRentalRequestPayload;
    }) => rentalRequestsApi.reject(requestId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: rentalRequestKeys.detail(userId, variables.requestId),
      });
      void queryClient.invalidateQueries({
        queryKey: rentalRequestKeys.lists(userId),
      });
    },
  });
}

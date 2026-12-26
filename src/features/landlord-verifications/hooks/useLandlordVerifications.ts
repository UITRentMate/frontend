import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { adminApiKeys } from '@/features/admin-api/hooks/adminApiKeys';
import { useAuth } from '@/hooks/useAuth';

import { landlordVerificationsApi } from '../api/landlordVerificationsApi';
import type {
  AdminLandlordVerificationListParams,
  RejectLandlordApplicationPayload,
  SubmitLandlordVerificationPayload,
} from '../types';
import { landlordVerificationKeys } from './landlordVerificationKeys';

export function useMyLandlordVerifications() {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: landlordVerificationKeys.mine(userId),
    queryFn: ({ signal }) => landlordVerificationsApi.getMyHistory(signal),
    enabled: Boolean(user),
    staleTime: 60_000,
  });
}

export function useSubmitLandlordVerification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: SubmitLandlordVerificationPayload) =>
      landlordVerificationsApi.submit(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: landlordVerificationKeys.mine(userId),
      });
    },
  });
}

export function useAdminLandlordVerifications(
  params?: AdminLandlordVerificationListParams,
  enabled = true,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: landlordVerificationKeys.adminList(userId, params),
    queryFn: ({ signal }) => landlordVerificationsApi.listAdmin(params, signal),
    enabled: enabled && user?.role === 'admin',
    staleTime: 30_000,
  });
}

export function useAdminLandlordVerificationDetail(applicationId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: landlordVerificationKeys.adminDetail(userId, applicationId),
    queryFn: ({ signal }) =>
      landlordVerificationsApi.getAdminDetail(applicationId, signal),
    enabled: user?.role === 'admin' && Boolean(applicationId),
    staleTime: 30_000,
  });
}

export function useApproveLandlordVerification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (applicationId: string) =>
      landlordVerificationsApi.approve(applicationId),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        landlordVerificationKeys.adminDetail(userId, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: landlordVerificationKeys.admin(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.dashboard(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.users(userId),
      });
    },
  });
}

export function useRejectLandlordVerification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      applicationId,
      payload,
    }: {
      applicationId: string;
      payload: RejectLandlordApplicationPayload;
    }) => landlordVerificationsApi.reject(applicationId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        landlordVerificationKeys.adminDetail(userId, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: landlordVerificationKeys.admin(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminApiKeys.dashboard(userId),
      });
    },
  });
}

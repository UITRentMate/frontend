import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { roommatesApi } from '../api/roommatesApi';
import type { RoommateDetail } from '../types';
import { shouldRetryRoommatesQuery } from '../utils/validation';
import { roommateKeys } from './roommateKeys';

export function useRoommateDetail(candidateId: string) {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasSession = Boolean(isAuthenticated && user?.id && candidateId);

  const query = useQuery<RoommateDetail | null, ApiError | Error>({
    queryKey: roommateKeys.detail(userId, candidateId),
    queryFn: ({ signal }) => roommatesApi.getRoommateDetail(candidateId, userId, signal),
    enabled: hasSession,
    retry: shouldRetryRoommatesQuery,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  useEffect(() => {
    if (!query.isError) return;
    const statusCode = (query.error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [query.isError, query.error, logout]);

  return query;
}

export function useInviteToRoommateGroup() {
  const { user, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const queryClient = useQueryClient();

  return useMutation<void, ApiError | Error, string>({
    mutationFn: (candidateId) => roommatesApi.inviteToRoommateGroup(candidateId, userId),
    onSuccess: (_result, candidateId) => {
      const detailKey = roommateKeys.detail(userId, candidateId);
      queryClient.setQueryData<RoommateDetail | null>(detailKey, (detail) => (
        detail ? { ...detail, groupInvitationSent: true } : detail
      ));
      void queryClient.invalidateQueries({ queryKey: detailKey, exact: true });
    },
    onError: (error) => {
      const statusCode = (error as Partial<ApiError> | null)?.statusCode;
      if (statusCode === 401 && !tokenStorage.getAccessToken()) {
        logout();
      }
    },
  });
}

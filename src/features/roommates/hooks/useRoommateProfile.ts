import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { roommateProfileApi } from '../api/roommateProfileApi';
import type { RoommateProfileForm } from '../types';
import { shouldRetryRoommatesQuery } from '../utils/validation';
import { roommateKeys } from './roommateKeys';

export function useRoommateProfile() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasSession = Boolean(isAuthenticated && user?.id);

  const query = useQuery<RoommateProfileForm | null, ApiError | Error>({
    queryKey: roommateKeys.profile(userId),
    queryFn: ({ signal }) => roommateProfileApi.get(userId, signal),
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

export function useSaveRoommateProfile() {
  const { user, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const queryClient = useQueryClient();

  return useMutation<RoommateProfileForm, ApiError | Error, RoommateProfileForm>({
    mutationFn: (profile: RoommateProfileForm) => roommateProfileApi.save(userId, profile),
    onSuccess: (profile) => {
      queryClient.setQueryData(roommateKeys.profile(userId), profile);
      void queryClient.invalidateQueries({ queryKey: roommateKeys.lists(userId) });
    },
    onError: (error) => {
      const statusCode = (error as Partial<ApiError> | null)?.statusCode;
      if (statusCode === 401 && !tokenStorage.getAccessToken()) {
        logout();
      }
    },
  });
}

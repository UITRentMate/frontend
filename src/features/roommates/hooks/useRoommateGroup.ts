import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { roommateGroupApi } from '../api/roommateGroupApi';
import { getMockGroupStorageKey } from '../services/roommateGroupMock';
import type { RoommateGroup, RoommateGroupAction, RoommateGroupMember, RoommateGroupMode } from '../types';
import { shouldRetryRoommatesQuery } from '../utils/validation';
import { roommateKeys } from './roommateKeys';

export function useRoommateGroup(mode: RoommateGroupMode) {
  const { user, isAuthenticated, logout } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id || 'anonymous';
  const hasSession = Boolean(isAuthenticated && user?.id);
  const actor: RoommateGroupMember = { id: userId, name: user?.name || 'Thành viên RentMate' };
  const queryKey = roommateKeys.group(userId, mode);

  useEffect(() => {
    if (!roommateGroupApi.isMock || !hasSession) return;
    const storageKey = getMockGroupStorageKey(mode, userId);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      void queryClient.invalidateQueries({ queryKey: roommateKeys.group(userId, mode) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [hasSession, mode, queryClient, userId]);

  const query = useQuery<RoommateGroup | null, ApiError | Error>({
    queryKey,
    queryFn: ({ signal }) => roommateGroupApi.get(mode, actor, signal),
    enabled: hasSession,
    retry: shouldRetryRoommatesQuery,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: 'always',
  });

  useEffect(() => {
    if (!query.isError) return;
    const statusCode = (query.error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [query.isError, query.error, logout]);

  const mutation = useMutation<RoommateGroup, ApiError | Error, RoommateGroupAction>({
    mutationFn: (action: RoommateGroupAction) => roommateGroupApi.submit(mode, actor, action),
    onSuccess: async (group) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      queryClient.setQueryData(queryKey, group);
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
    onError: (error) => {
      const statusCode = (error as Partial<ApiError> | null)?.statusCode;
      if (statusCode === 401 && !tokenStorage.getAccessToken()) {
        logout();
      }
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });

  return { query, mutation, userId, isMock: roommateGroupApi.isMock };
}

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { roommatesApi } from '../api/roommatesApi';
import { roommateKeys } from './roommateKeys';
import type { RoommateConnectionResponse, RoommateDetail, RoommateListResponse } from '../types';

/**
 * Mutation hook to send a roommate connection invitation and update cached candidate lists.
 */
export function useSendRoommateConnection() {
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const userId = user?.id || 'anonymous';

  return useMutation<RoommateConnectionResponse, ApiError | Error, string>({
    mutationFn: (candidateId: string) => roommatesApi.sendConnection(candidateId, userId),
    onSuccess: (_response, candidateId) => {
      queryClient.setQueriesData<RoommateListResponse>(
        { queryKey: roommateKeys.lists(userId) },
        (existing) => {
          if (!existing) return existing;
          return {
            ...existing,
            items: existing.items.map((item) =>
              item.id === candidateId ? { ...item, connectionSent: true } : item
            ),
          };
        }
      );
      void queryClient.invalidateQueries({ queryKey: roommateKeys.lists(userId) });
      const detailKey = roommateKeys.detail(userId, candidateId);
      queryClient.setQueryData<RoommateDetail | null>(detailKey, (detail) => (
        detail ? { ...detail, candidate: { ...detail.candidate, connectionSent: true } } : detail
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

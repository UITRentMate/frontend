import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';

import { roommatesApi } from '../api/roommatesApi';
import type { RoommateDetail } from '../types';
import { roommateKeys } from './roommateKeys';

export function useRoommateDetail(candidateId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? '';

  return useQuery<RoommateDetail | null, ApiError | Error>({
    queryKey: roommateKeys.detail(userId, candidateId),
    queryFn: () => roommatesApi.getRoommateDetail(candidateId, userId),
    enabled: Boolean(userId && candidateId),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

export function useInviteToRoommateGroup() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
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
  });
}

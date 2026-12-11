import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import { roommateProfileApi } from '../api/roommateProfileApi';
import type { RoommateProfileForm } from '../types';
import { roommateKeys } from './roommateKeys';

export function useRoommateProfile() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  return useQuery({
    queryKey: roommateKeys.profile(userId),
    queryFn: () => roommateProfileApi.get(userId),
    enabled: Boolean(userId),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

export function useSaveRoommateProfile() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profile: RoommateProfileForm) => roommateProfileApi.save(userId, profile),
    onSuccess: (profile) => {
      queryClient.setQueryData(roommateKeys.profile(userId), profile);
      void queryClient.invalidateQueries({ queryKey: roommateKeys.lists(userId) });
    },
  });
}

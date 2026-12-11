import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import { roommateGroupApi } from '../api/roommateGroupApi';
import { getMockGroupStorageKey } from '../services/roommateGroupMock';
import type { RoommateGroupAction, RoommateGroupMember, RoommateGroupMode } from '../types';
import { roommateKeys } from './roommateKeys';

export function useRoommateGroup(mode: RoommateGroupMode) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const actor: RoommateGroupMember = { id: user?.id ?? '', name: user?.name || 'Thành viên RentMate' };
  const queryKey = roommateKeys.group(actor.id, mode);

  useEffect(() => {
    if (!roommateGroupApi.isMock || !user?.id) return;
    const storageKey = getMockGroupStorageKey(mode, user.id);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      void queryClient.invalidateQueries({ queryKey: roommateKeys.group(user.id, mode) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [mode, queryClient, user?.id]);

  const query = useQuery({
    queryKey,
    queryFn: () => roommateGroupApi.get(mode, actor),
    enabled: Boolean(actor.id),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: 'always',
  });
  const mutation = useMutation({
    mutationFn: (action: RoommateGroupAction) => roommateGroupApi.submit(mode, actor, action),
    onSuccess: async (group) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      queryClient.setQueryData(queryKey, group);
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey, exact: true });
    },
  });

  return { query, mutation, userId: actor.id, isMock: roommateGroupApi.isMock };
}

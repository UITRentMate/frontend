import { useMutation, useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types';
import { isValidUuid } from '@/utils/contractValidators';

import { aiAssistantApi } from '../api/aiAssistantApi';
import type {
  AiAssistantQueryRequest,
  AiMatchExplanationRequest,
  AiRoomSearchRequest,
} from '../types';
import { aiAssistantKeys } from './aiAssistantKeys';

function shouldRetryAiQuery(failureCount: number, error: Error): boolean {
  const status = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500) return false;
  return failureCount < 1;
}

export function useAiAssistantQueryMutation() {
  return useMutation({
    mutationFn: (input: AiAssistantQueryRequest) => aiAssistantApi.queryAssistant(input),
  });
}

export function useAiRoomSearchMutation() {
  return useMutation({
    mutationFn: (input: AiRoomSearchRequest) => aiAssistantApi.searchRooms(input),
  });
}

export function useAiMatchExplanationMutation() {
  return useMutation({
    mutationFn: (input: AiMatchExplanationRequest) => aiAssistantApi.explainRoommateMatch(input),
  });
}

export function useAiMatchExplanationQuery(candidateProfileId: string, enabled = true) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';
  const isTenant = Boolean(isAuthenticated && userId && user?.role === 'tenant');

  return useQuery({
    queryKey: aiAssistantKeys.matchExplanation(userId, candidateProfileId),
    queryFn: ({ signal }) =>
      aiAssistantApi.explainRoommateMatch({ candidateProfileId }, signal),
    enabled: enabled && isTenant && isValidUuid(candidateProfileId),
    retry: shouldRetryAiQuery,
  });
}

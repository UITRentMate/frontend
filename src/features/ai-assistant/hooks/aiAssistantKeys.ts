import type { AiRoomSearchRequest } from '../types';

export const aiAssistantKeys = {
  all: ['ai-assistant'] as const,
  user: (userId: string | null) => [...aiAssistantKeys.all, userId ?? 'guest'] as const,
  roomSearch: (userId: string | null, params: AiRoomSearchRequest) =>
    [...aiAssistantKeys.user(userId), 'room-search', params] as const,
  matchExplanation: (userId: string, candidateProfileId: string) =>
    [...aiAssistantKeys.user(userId), 'match-explanation', candidateProfileId] as const,
};

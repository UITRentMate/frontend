import type {
  RoommateCandidatesQueryParams,
  RoommateConnectionsQueryParams,
  RoommateGroupInvitationsQueryParams,
} from '../types';

export const roommateMatchingKeys = {
  all: ['roommate-matching'] as const,
  user: (userId: string) => [...roommateMatchingKeys.all, userId] as const,
  myProfile: (userId: string) => [...roommateMatchingKeys.user(userId), 'profile'] as const,
  candidatesRoot: (userId: string) => [...roommateMatchingKeys.user(userId), 'candidates'] as const,
  candidates: (userId: string, params?: RoommateCandidatesQueryParams) =>
    [...roommateMatchingKeys.candidatesRoot(userId), params ?? {}] as const,
  candidateDetail: (userId: string, profileId: string) =>
    [...roommateMatchingKeys.candidatesRoot(userId), 'detail', profileId] as const,
  compatibility: (userId: string, profileId: string) =>
    [...roommateMatchingKeys.candidatesRoot(userId), 'compatibility', profileId] as const,
  connectionsRoot: (userId: string) => [...roommateMatchingKeys.user(userId), 'connections'] as const,
  connections: (userId: string, params?: RoommateConnectionsQueryParams) =>
    [...roommateMatchingKeys.connectionsRoot(userId), params ?? {}] as const,
  myGroup: (userId: string) => [...roommateMatchingKeys.user(userId), 'group'] as const,
  invitationsRoot: (userId: string) => [...roommateMatchingKeys.user(userId), 'invitations'] as const,
  invitations: (userId: string, params?: RoommateGroupInvitationsQueryParams) =>
    [...roommateMatchingKeys.invitationsRoot(userId), params ?? {}] as const,
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types';
import { isValidUuid } from '@/utils/contractValidators';

import { roommateMatchingApi } from '../api/roommateMatchingApi';
import type {
  CreateGroupInvitationRequest,
  CreateRoommateConnectionRequest,
  CreateRoommateGroupRequest,
  JoinGroupByCodeRequest,
  RespondGroupInvitationRequest,
  RoommateCandidatesQueryParams,
  RoommateConnectionsQueryParams,
  RoommateGroupInvitationsQueryParams,
  TransferGroupLeaderRequest,
  UpdateRoommateVisibilityRequest,
  UpsertRoommateProfileRequest,
} from '../types';
import { roommateMatchingKeys } from './roommateMatchingKeys';

function shouldRetryTenantQuery(failureCount: number, error: Error): boolean {
  const status = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof status === 'number' && status >= 400 && status < 500) return false;
  return failureCount < 1;
}

function useTenantScope(): { userId: string; isTenant: boolean } {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? '';
  const isTenant = Boolean(isAuthenticated && userId && user?.role === 'tenant');
  return { userId, isTenant };
}

export function useMyRoommateProfileApi() {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.myProfile(userId),
    queryFn: ({ signal }) => roommateMatchingApi.getMyProfile(signal),
    enabled: isTenant,
    retry: shouldRetryTenantQuery,
  });
}

export function useRoommateCandidatesApi(params?: RoommateCandidatesQueryParams, enabled = true) {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.candidates(userId, params),
    queryFn: ({ signal }) => roommateMatchingApi.listCandidates(params, signal),
    enabled: isTenant && enabled,
    retry: shouldRetryTenantQuery,
  });
}

export function useRoommateCandidateDetailApi(profileId: string) {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.candidateDetail(userId, profileId),
    queryFn: ({ signal }) => roommateMatchingApi.getCandidateDetail(profileId, signal),
    enabled: isTenant && isValidUuid(profileId),
    retry: shouldRetryTenantQuery,
  });
}

export function useRoommateCompatibilityApi(profileId: string) {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.compatibility(userId, profileId),
    queryFn: ({ signal }) => roommateMatchingApi.getCompatibility(profileId, signal),
    enabled: isTenant && isValidUuid(profileId),
    retry: shouldRetryTenantQuery,
  });
}

export function useRoommateConnectionsApi(params?: RoommateConnectionsQueryParams) {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.connections(userId, params),
    queryFn: ({ signal }) => roommateMatchingApi.listConnections(params, signal),
    enabled: isTenant,
    retry: shouldRetryTenantQuery,
  });
}

export function useMyRoommateGroupApi() {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.myGroup(userId),
    queryFn: ({ signal }) => roommateMatchingApi.getMyGroup(signal),
    enabled: isTenant,
    retry: shouldRetryTenantQuery,
  });
}

export function useRoommateGroupInvitationsApi(params?: RoommateGroupInvitationsQueryParams) {
  const { userId, isTenant } = useTenantScope();
  return useQuery({
    queryKey: roommateMatchingKeys.invitations(userId, params),
    queryFn: ({ signal }) => roommateMatchingApi.listGroupInvitations(params, signal),
    enabled: isTenant,
    retry: shouldRetryTenantQuery,
  });
}

export function useRoommateProfileMutations() {
  const queryClient = useQueryClient();
  const { userId } = useTenantScope();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: roommateMatchingKeys.user(userId) });

  return {
    upsertProfile: useMutation({
      mutationFn: (payload: UpsertRoommateProfileRequest) =>
        roommateMatchingApi.upsertMyProfile(payload),
      onSuccess: invalidate,
    }),
    updateVisibility: useMutation({
      mutationFn: (payload: UpdateRoommateVisibilityRequest) =>
        roommateMatchingApi.updateMyVisibility(payload),
      onSuccess: invalidate,
    }),
  };
}

export function useRoommateConnectionMutations() {
  const queryClient = useQueryClient();
  const { userId } = useTenantScope();

  const invalidateConnections = () => {
    void queryClient.invalidateQueries({
      queryKey: roommateMatchingKeys.connectionsRoot(userId),
    });
    void queryClient.invalidateQueries({
      queryKey: roommateMatchingKeys.candidatesRoot(userId),
    });
  };

  return {
    createConnection: useMutation({
      mutationFn: (payload: CreateRoommateConnectionRequest) =>
        roommateMatchingApi.createConnection(payload),
      onSuccess: invalidateConnections,
    }),
    acceptConnection: useMutation({
      mutationFn: (connectionId: string) =>
        roommateMatchingApi.acceptConnection(connectionId),
      onSuccess: invalidateConnections,
    }),
    rejectConnection: useMutation({
      mutationFn: (connectionId: string) =>
        roommateMatchingApi.rejectConnection(connectionId),
      onSuccess: invalidateConnections,
    }),
    cancelConnection: useMutation({
      mutationFn: (connectionId: string) =>
        roommateMatchingApi.cancelConnection(connectionId),
      onSuccess: invalidateConnections,
    }),
  };
}

export function useRoommateGroupMutations() {
  const queryClient = useQueryClient();
  const { userId } = useTenantScope();

  const invalidateGroupScope = () => {
    void queryClient.invalidateQueries({ queryKey: roommateMatchingKeys.myGroup(userId) });
    void queryClient.invalidateQueries({
      queryKey: roommateMatchingKeys.invitationsRoot(userId),
    });
    void queryClient.invalidateQueries({
      queryKey: roommateMatchingKeys.candidatesRoot(userId),
    });
  };

  return {
    createGroup: useMutation({
      mutationFn: (payload: CreateRoommateGroupRequest) =>
        roommateMatchingApi.createGroup(payload),
      onSuccess: invalidateGroupScope,
    }),
    joinByCode: useMutation({
      mutationFn: (payload: JoinGroupByCodeRequest) =>
        roommateMatchingApi.joinGroupByCode(payload),
      onSuccess: invalidateGroupScope,
    }),
    createInvitation: useMutation({
      mutationFn: (vars: { groupId: string; payload: CreateGroupInvitationRequest }) =>
        roommateMatchingApi.createGroupInvitation(vars.groupId, vars.payload),
      onSuccess: invalidateGroupScope,
    }),
    respondInvitation: useMutation({
      mutationFn: (vars: { invitationId: string; payload: RespondGroupInvitationRequest }) =>
        roommateMatchingApi.respondGroupInvitation(vars.invitationId, vars.payload),
      onSuccess: invalidateGroupScope,
    }),
    transferLeader: useMutation({
      mutationFn: (vars: { groupId: string; payload: TransferGroupLeaderRequest }) =>
        roommateMatchingApi.transferGroupLeader(vars.groupId, vars.payload),
      onSuccess: invalidateGroupScope,
    }),
    leaveGroup: useMutation({
      mutationFn: (groupId: string) => roommateMatchingApi.leaveGroup(groupId),
      onSuccess: invalidateGroupScope,
    }),
    removeMember: useMutation({
      mutationFn: (vars: { groupId: string; memberId: string }) =>
        roommateMatchingApi.removeGroupMember(vars.groupId, vars.memberId),
      onSuccess: invalidateGroupScope,
    }),
    dissolveGroup: useMutation({
      mutationFn: (groupId: string) => roommateMatchingApi.dissolveGroup(groupId),
      onSuccess: invalidateGroupScope,
    }),
  };
}

import type { ResidentInvitationsQueryParams } from '../types';

export const contractResidentKeys = {
  all: ['contract-residents'] as const,
  user: (userId: string) => [...contractResidentKeys.all, userId] as const,
  contract: (userId: string, contractId: string) =>
    [...contractResidentKeys.user(userId), 'contract', contractId] as const,
  invitations: (userId: string) =>
    [...contractResidentKeys.user(userId), 'invitations'] as const,
  invitationList: (userId: string, params?: ResidentInvitationsQueryParams) =>
    [...contractResidentKeys.invitations(userId), params ?? {}] as const,
};

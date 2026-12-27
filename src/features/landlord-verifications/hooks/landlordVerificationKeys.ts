import type { AdminLandlordVerificationListParams } from '../types';

export const landlordVerificationKeys = {
  all: ['landlord-verifications'] as const,
  user: (userId: string) => [...landlordVerificationKeys.all, userId] as const,
  mine: (userId: string) => [...landlordVerificationKeys.user(userId), 'mine'] as const,
  admin: (userId: string) => [...landlordVerificationKeys.user(userId), 'admin'] as const,
  adminList: (userId: string, params?: AdminLandlordVerificationListParams) =>
    [...landlordVerificationKeys.admin(userId), 'list', params ?? {}] as const,
  adminDetail: (userId: string, applicationId: string) =>
    [...landlordVerificationKeys.admin(userId), 'detail', applicationId] as const,
};

import type { ContractsListQueryParams } from '../types';

export const contractsDepositsKeys = {
  all: ['contracts-deposits'] as const,
  user: (userId: string) => [...contractsDepositsKeys.all, userId] as const,
  lists: (userId: string) =>
    [...contractsDepositsKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: ContractsListQueryParams) =>
    [...contractsDepositsKeys.lists(userId), params ?? {}] as const,
  detail: (userId: string, contractId: string) =>
    [...contractsDepositsKeys.user(userId), 'detail', contractId] as const,
  receipts: (userId: string, contractId: string) =>
    [...contractsDepositsKeys.detail(userId, contractId), 'receipts'] as const,
};

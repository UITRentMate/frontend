import type { AdminBadDebtsQueryParams } from '../types';

export const terminationLiquidationKeys = {
  all: ['termination-liquidation'] as const,
  user: (userId: string) => [...terminationLiquidationKeys.all, userId] as const,
  notices: (userId: string, contractId: string) =>
    [...terminationLiquidationKeys.user(userId), 'notices', contractId] as const,
  liquidation: (userId: string, contractId: string) =>
    [...terminationLiquidationKeys.user(userId), 'liquidation', contractId] as const,
  adminBadDebts: (userId: string, params?: AdminBadDebtsQueryParams) =>
    [...terminationLiquidationKeys.user(userId), 'admin-bad-debts', params ?? {}] as const,
};

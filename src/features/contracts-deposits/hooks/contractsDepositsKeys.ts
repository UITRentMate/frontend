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
  allHolds: (userId: string, roomId: string) =>
    [...contractsDepositsKeys.lists(userId), 'all-holds', roomId] as const,
  allBookingDetail: (userId: string, roomId: string) =>
    [...contractsDepositsKeys.lists(userId), 'all-booking-detail', roomId] as const,
  allActiveForInvite: (userId: string) =>
    [...contractsDepositsKeys.lists(userId), 'all-active-for-invite'] as const,
  allActiveForMeters: (userId: string) =>
    [...contractsDepositsKeys.lists(userId), 'all-active-for-meters'] as const,
  allForInvoices: (userId: string) =>
    [...contractsDepositsKeys.lists(userId), 'all-for-invoices'] as const,
  depositPaymentTarget: (userId: string, roomId: string, contractId: string) =>
    [...contractsDepositsKeys.lists(userId), 'deposit-payment-target', roomId, contractId] as const,
};

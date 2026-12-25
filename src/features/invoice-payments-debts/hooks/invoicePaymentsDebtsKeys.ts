import type { DebtsListQueryParams } from '../types';

export const invoicePaymentsDebtsKeys = {
  all: ['invoice-payments-debts'] as const,
  user: (userId: string) => [...invoicePaymentsDebtsKeys.all, userId] as const,
  proofs: (userId: string, invoiceId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'proofs', invoiceId] as const,
  debts: (userId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'debts'] as const,
  debtsList: (userId: string, params?: DebtsListQueryParams) =>
    [...invoicePaymentsDebtsKeys.debts(userId), 'list', params ?? {}] as const,
  debtDetail: (userId: string, invoiceId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'debt', invoiceId] as const,
};

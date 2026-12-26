import type { DebtsListQueryParams, FlatPaymentProofsQueryParams } from '../types';

export const invoicePaymentsDebtsKeys = {
  all: ['invoice-payments-debts'] as const,
  user: (userId: string) => [...invoicePaymentsDebtsKeys.all, userId] as const,
  proofs: (userId: string, invoiceId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'proofs', invoiceId] as const,
  flatProofsAll: (userId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'flat-proofs'] as const,
  flatProofsList: (userId: string, params?: FlatPaymentProofsQueryParams) =>
    [...invoicePaymentsDebtsKeys.flatProofsAll(userId), 'list', params ?? {}] as const,
  debts: (userId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'debts'] as const,
  debtsAll: (userId: string) =>
    [...invoicePaymentsDebtsKeys.debts(userId)] as const,
  debtsList: (userId: string, params?: DebtsListQueryParams) =>
    [...invoicePaymentsDebtsKeys.debts(userId), 'list', params ?? {}] as const,
  debtDetail: (userId: string, invoiceId: string) =>
    [...invoicePaymentsDebtsKeys.user(userId), 'debt', invoiceId] as const,
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import { terminationLiquidationKeys } from '@/features/termination-liquidation/hooks/terminationLiquidationKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { invoicePaymentsDebtsApi } from '../api/invoicePaymentsDebtsApi';
import type {
  ConfirmPaymentProofPayload,
  DebtsListQueryParams,
  RejectPaymentProofPayload,
  SubmitPaymentProofPayload,
} from '../types';
import { invoicePaymentsDebtsKeys } from './invoicePaymentsDebtsKeys';

export function usePaymentProofs(invoiceId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = invoiceId.trim();

  return useQuery({
    queryKey: invoicePaymentsDebtsKeys.proofs(userId, trimmed),
    queryFn: ({ signal }) =>
      invoicePaymentsDebtsApi.listPaymentProofs(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useDebtsList(params?: DebtsListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: invoicePaymentsDebtsKeys.debtsList(userId, params),
    queryFn: ({ signal }) => invoicePaymentsDebtsApi.listDebts(params, signal),
    enabled: user?.role === 'tenant' || user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useDebtDetail(invoiceId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = invoiceId.trim();

  return useQuery({
    queryKey: invoicePaymentsDebtsKeys.debtDetail(userId, trimmed),
    queryFn: ({ signal }) =>
      invoicePaymentsDebtsApi.getDebtDetail(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useSubmitPaymentProof() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: string;
      payload: SubmitPaymentProofPayload;
    }) => invoicePaymentsDebtsApi.submitPaymentProof(invoiceId, payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.proofs(userId, created.invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoiceDetail(userId, created.invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.flatProofsAll(userId),
      });
    },
  });
}

export function useConfirmPaymentProof() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      proofId,
      payload,
    }: {
      proofId: string;
      payload?: ConfirmPaymentProofPayload;
    }) => invoicePaymentsDebtsApi.confirmPaymentProof(proofId, payload),
    onSuccess: (result) => {
      const invoiceId = result.invoice.id;
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.proofs(userId, invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.debtDetail(userId, invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.debts(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoiceDetail(userId, invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoices(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.flatProofsAll(userId),
      });
      if (result.invoice.status === 'PAID') {
        void queryClient.invalidateQueries({
          queryKey: contractsDepositsKeys.user(userId),
        });
        void queryClient.invalidateQueries({
          queryKey: terminationLiquidationKeys.user(userId),
        });
        void queryClient.invalidateQueries({
          queryKey: residenceReportKeys.user(userId),
        });
      }
    },
  });
}

export function useRejectPaymentProof() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      proofId,
      payload,
    }: {
      proofId: string;
      payload: RejectPaymentProofPayload;
    }) => invoicePaymentsDebtsApi.rejectPaymentProof(proofId, payload),
    onSuccess: (rejected) => {
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.proofs(userId, rejected.invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoiceDetail(userId, rejected.invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.flatProofsAll(userId),
      });
    },
  });
}

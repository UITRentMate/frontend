import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { terminationLiquidationApi } from '../api/terminationLiquidationApi';
import type {
  AdminBadDebtsQueryParams,
  CreateTerminationNoticePayload,
  DisputeLiquidationPayload,
  LiquidationInputPayload,
  UnilateralLiquidationPayload,
  UploadRefundProofPayload,
} from '../types';
import { terminationLiquidationKeys } from './terminationLiquidationKeys';

function invalidateAfterLiquidation(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  contractId: string,
  invoiceId?: string | null,
): void {
  void queryClient.invalidateQueries({
    queryKey: terminationLiquidationKeys.liquidation(userId, contractId),
  });
  void queryClient.invalidateQueries({
    queryKey: contractsDepositsKeys.detail(userId, contractId),
  });
  void queryClient.invalidateQueries({
    queryKey: contractsDepositsKeys.lists(userId),
  });
  void queryClient.invalidateQueries({
    queryKey: contractKeys.all,
  });
  void queryClient.invalidateQueries({
    queryKey: metersInvoicesKeys.invoices(userId),
  });
  void queryClient.invalidateQueries({
    queryKey: invoicePaymentsDebtsKeys.debts(userId),
  });
  if (invoiceId) {
    void queryClient.invalidateQueries({
      queryKey: metersInvoicesKeys.invoiceDetail(userId, invoiceId),
    });
    void queryClient.invalidateQueries({
      queryKey: invoicePaymentsDebtsKeys.debtDetail(userId, invoiceId),
    });
  }
  void queryClient.invalidateQueries({
    queryKey: residenceReportKeys.user(userId),
  });
}

export function useTerminationNotices(contractId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = contractId.trim();

  return useQuery({
    queryKey: terminationLiquidationKeys.notices(userId, trimmed),
    queryFn: ({ signal }) => terminationLiquidationApi.listNotices(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useContractLiquidation(contractId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = contractId.trim();

  return useQuery({
    queryKey: terminationLiquidationKeys.liquidation(userId, trimmed),
    queryFn: ({ signal }) =>
      terminationLiquidationApi.getLiquidation(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useAdminBadDebts(params?: AdminBadDebtsQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: terminationLiquidationKeys.adminBadDebts(userId, params),
    queryFn: ({ signal }) =>
      terminationLiquidationApi.listAdminBadDebts(params, signal),
    enabled: user?.role === 'admin',
    staleTime: 30_000,
  });
}

export function useCreateTerminationNotice() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: CreateTerminationNoticePayload;
    }) => terminationLiquidationApi.createNotice(contractId, payload),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({
        queryKey: terminationLiquidationKeys.notices(userId, created.contractId),
      });
      void queryClient.invalidateQueries({
        queryKey: contractsDepositsKeys.detail(userId, created.contractId),
      });
    },
  });
}

export function useCreateLiquidation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: LiquidationInputPayload;
    }) => terminationLiquidationApi.createLiquidation(contractId, payload),
    onSuccess: (created) =>
      invalidateAfterLiquidation(queryClient, userId, created.contractId, created.invoiceId),
  });
}

export function useUpdateDisputedLiquidation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      liquidationId,
      payload,
    }: {
      liquidationId: string;
      contractId: string;
      payload: LiquidationInputPayload;
    }) => terminationLiquidationApi.updateDisputedLiquidation(liquidationId, payload),
    onSuccess: (updated) =>
      invalidateAfterLiquidation(queryClient, userId, updated.contractId, updated.invoiceId),
  });
}

export function useConfirmLiquidation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      liquidationId,
    }: {
      liquidationId: string;
      contractId: string;
    }) => terminationLiquidationApi.confirmLiquidation(liquidationId),
    onSuccess: (updated) =>
      invalidateAfterLiquidation(queryClient, userId, updated.contractId, updated.invoiceId),
  });
}

export function useDisputeLiquidation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      liquidationId,
      payload,
    }: {
      liquidationId: string;
      contractId: string;
      payload: DisputeLiquidationPayload;
    }) => terminationLiquidationApi.disputeLiquidation(liquidationId, payload),
    onSuccess: (updated) =>
      invalidateAfterLiquidation(queryClient, userId, updated.contractId, updated.invoiceId),
  });
}

export function useUploadLiquidationRefundProof() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      liquidationId,
      payload,
    }: {
      liquidationId: string;
      contractId: string;
      payload: UploadRefundProofPayload;
    }) => terminationLiquidationApi.uploadRefundProof(liquidationId, payload),
    onSuccess: (updated) =>
      invalidateAfterLiquidation(queryClient, userId, updated.contractId, updated.invoiceId),
  });
}

export function useConfirmLiquidationRefund() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      liquidationId,
    }: {
      liquidationId: string;
      contractId: string;
    }) => terminationLiquidationApi.confirmRefund(liquidationId),
    onSuccess: (updated) =>
      invalidateAfterLiquidation(queryClient, userId, updated.contractId, updated.invoiceId),
  });
}

export function useUnilateralLiquidation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: UnilateralLiquidationPayload;
    }) => terminationLiquidationApi.unilateralLiquidate(contractId, payload),
    onSuccess: (updated) =>
      invalidateAfterLiquidation(queryClient, userId, updated.contractId, updated.invoiceId),
  });
}

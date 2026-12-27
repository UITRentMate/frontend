import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractResidentKeys } from '@/features/contract-residents/hooks/contractResidentKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { contractsDepositsApi } from '../api/contractsDepositsApi';
import type {
  CancelContractHoldPayload,
  ContractsListQueryParams,
  RecordContractHandoverPayload,
  RejectDepositReceiptPayload,
  RequestContractRevisionPayload,
  SubmitDepositReceiptPayload,
  UpdateContractDraftRequest,
} from '../types';
import { contractsDepositsKeys } from './contractsDepositsKeys';

function invalidateContract(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  contractId: string,
  includeResidence = false,
): void {
  void queryClient.invalidateQueries({
    queryKey: contractsDepositsKeys.detail(userId, contractId),
  });
  void queryClient.invalidateQueries({
    queryKey: contractsDepositsKeys.lists(userId),
  });
  void queryClient.invalidateQueries({
    queryKey: contractKeys.all,
  });
  if (includeResidence) {
    void queryClient.invalidateQueries({
      queryKey: contractResidentKeys.contract(userId, contractId),
    });
    void queryClient.invalidateQueries({
      queryKey: residenceReportKeys.user(userId),
    });
  }
}

export function useContractsList(params?: ContractsListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: contractsDepositsKeys.list(userId, params),
    queryFn: ({ signal }) => contractsDepositsApi.list(params, signal),
    enabled: user?.role === 'tenant' || user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useContractDetail(contractId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = contractId.trim();

  return useQuery({
    queryKey: contractsDepositsKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useDepositReceipts(contractId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = contractId.trim();

  return useQuery({
    queryKey: contractsDepositsKeys.receipts(userId, trimmed),
    queryFn: ({ signal }) =>
      contractsDepositsApi.listDepositReceipts(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useUpdateContractDraft() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: UpdateContractDraftRequest;
    }) => contractsDepositsApi.updateDraft(contractId, payload),
    onSuccess: (updated) => invalidateContract(queryClient, userId, updated.id),
  });
}

export function useSendContractDraft() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (contractId: string) => contractsDepositsApi.sendDraft(contractId),
    onSuccess: (updated) => invalidateContract(queryClient, userId, updated.id),
  });
}

export function useAcceptContractTerms() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (contractId: string) => contractsDepositsApi.acceptTerms(contractId),
    onSuccess: (updated) => invalidateContract(queryClient, userId, updated.id),
  });
}

export function useRequestContractRevision() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: RequestContractRevisionPayload;
    }) => contractsDepositsApi.requestRevision(contractId, payload),
    onSuccess: (updated) => invalidateContract(queryClient, userId, updated.id),
  });
}

export function useRecordContractHandover() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: RecordContractHandoverPayload;
    }) => contractsDepositsApi.recordHandover(contractId, payload),
    onSuccess: (_, variables) =>
      invalidateContract(queryClient, userId, variables.contractId),
  });
}

export function useActivateContract() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (contractId: string) => contractsDepositsApi.activate(contractId),
    onSuccess: (updated) =>
      invalidateContract(queryClient, userId, updated.id, true),
  });
}

export function useCancelContractHold() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: CancelContractHoldPayload;
    }) => contractsDepositsApi.cancelHold(contractId, payload),
    onSuccess: (updated) => invalidateContract(queryClient, userId, updated.id),
  });
}

export function useSubmitDepositReceipt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: SubmitDepositReceiptPayload;
    }) => contractsDepositsApi.submitDepositReceipt(contractId, payload),
    onSuccess: (_, variables) =>
      invalidateContract(queryClient, userId, variables.contractId),
  });
}

export function useConfirmDepositReceipt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      receiptId,
    }: {
      receiptId: string;
      contractId: string;
    }) => contractsDepositsApi.confirmDepositReceipt(receiptId),
    onSuccess: (_, variables) =>
      invalidateContract(queryClient, userId, variables.contractId),
  });
}

export function useRejectDepositReceipt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      receiptId,
      payload,
    }: {
      receiptId: string;
      contractId: string;
      payload: RejectDepositReceiptPayload;
    }) => contractsDepositsApi.rejectDepositReceipt(receiptId, payload),
    onSuccess: (_, variables) =>
      invalidateContract(queryClient, userId, variables.contractId),
  });
}

export function useSendDepositReminder() {
  return useMutation({
    mutationFn: (contractId: string) =>
      contractsDepositsApi.sendDepositReminder(contractId),
  });
}

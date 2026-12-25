import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { metersInvoicesApi } from '../api/metersInvoicesApi';
import type {
  CancelInvoiceRequest,
  CreateInvoiceRequest,
  InvoicesListQueryParams,
  IssueInvoiceRequest,
  RecordMeterReadingPayload,
  RoomMeterReadingsQueryParams,
  UpdateDraftInvoiceRequest,
} from '../types';
import { metersInvoicesKeys } from './metersInvoicesKeys';

export function useInvoicesList(params?: InvoicesListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: metersInvoicesKeys.invoicesList(userId, params),
    queryFn: ({ signal }) => metersInvoicesApi.listInvoices(params, signal),
    enabled: user?.role === 'tenant' || user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useInvoiceDetail(invoiceId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = invoiceId.trim();

  return useQuery({
    queryKey: metersInvoicesKeys.invoiceDetail(userId, trimmed),
    queryFn: ({ signal }) => metersInvoicesApi.getInvoiceDetail(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useRoomMeterReadings(
  roomId: string,
  params?: RoomMeterReadingsQueryParams,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = roomId.trim();

  return useQuery({
    queryKey: metersInvoicesKeys.roomMeters(userId, trimmed, params),
    queryFn: ({ signal }) =>
      metersInvoicesApi.listRoomMeterReadings(trimmed, params, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useRecordMeterReading() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      roomId?: string;
      payload: RecordMeterReadingPayload;
    }) => metersInvoicesApi.recordMeterReading(contractId, payload),
    onSuccess: (result, variables) => {
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoiceDetail(userId, result.invoiceId),
      });
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoices(userId),
      });
      if (variables.roomId) {
        void queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.roomMeters(userId, variables.roomId),
        });
      }
    },
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      contractId,
      payload,
    }: {
      contractId: string;
      payload: CreateInvoiceRequest;
    }) => metersInvoicesApi.createInvoice(contractId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoices(userId),
      });
    },
  });
}

export function useUpdateDraftInvoice() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: string;
      payload: UpdateDraftInvoiceRequest;
    }) => metersInvoicesApi.updateDraftInvoice(invoiceId, payload),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoiceDetail(userId, updated.id),
      });
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoices(userId),
      });
    },
  });
}

export function useIssueInvoice() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: string;
      payload?: IssueInvoiceRequest;
    }) => metersInvoicesApi.issueInvoice(invoiceId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        metersInvoicesKeys.invoiceDetail(userId, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoices(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.debts(userId),
      });
    },
  });
}

export function useCancelInvoice() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: string;
      payload: CancelInvoiceRequest;
    }) => metersInvoicesApi.cancelInvoice(invoiceId, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        metersInvoicesKeys.invoiceDetail(userId, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.invoices(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: invoicePaymentsDebtsKeys.debts(userId),
      });
    },
  });
}

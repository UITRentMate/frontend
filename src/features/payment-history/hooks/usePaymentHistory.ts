import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { invoicePaymentsDebtsApi } from '@/features/invoice-payments-debts/api/invoicePaymentsDebtsApi';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import type {
  FlatPaymentProofsQueryParams,
  PaginatedPaymentProofsResponse,
} from '@/features/invoice-payments-debts/types';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';

export const usePaymentHistory = (params?: FlatPaymentProofsQueryParams) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<PaginatedPaymentProofsResponse, Error>({
    queryKey: invoicePaymentsDebtsKeys.flatProofsList(userId, params),
    queryFn: ({ signal }) => invoicePaymentsDebtsApi.listAllPaymentProofs(params, signal),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: (failureCount, error) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (
        apiErr?.statusCode === 400 ||
        apiErr?.statusCode === 401 ||
        apiErr?.statusCode === 403 ||
        apiErr?.statusCode === 404
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
};

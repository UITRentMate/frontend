import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/types/api.types';

import { invoicePaymentApi } from '../api/invoicePaymentApi';
import { invoicePaymentKeys } from './invoicePaymentKeys';

export const useInvoicePayment = (invoiceId: string) => {
  const cleanId = invoiceId.trim();

  return useQuery({
    queryKey: invoicePaymentKeys.detail(cleanId),
    queryFn: () => invoicePaymentApi.getInvoicePaymentDetail(cleanId),
    enabled: Boolean(cleanId),
    staleTime: 30_000,
    retry: (failureCount, error) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (
        apiErr?.statusCode === 400 ||
        apiErr?.statusCode === 403 ||
        apiErr?.statusCode === 404
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });
};

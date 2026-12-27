import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/types/api.types';

import { invoiceDetailApi } from '../api/invoiceDetailApi';
import { invoiceDetailKeys } from './invoiceDetailKeys';

export function useInvoiceDetail(invoiceId: string) {
  const cleanId = invoiceId.trim();

  return useQuery({
    queryKey: invoiceDetailKeys.detail(cleanId),
    queryFn: () => invoiceDetailApi.getInvoiceDetail(cleanId),
    enabled: Boolean(cleanId),
    staleTime: 2 * 60 * 1000,
    retry: (failureCount, error: unknown) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (apiErr?.statusCode === 403 || apiErr?.statusCode === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

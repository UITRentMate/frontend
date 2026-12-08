import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '@/types/api.types';

import { paymentHistoryApi } from '../api/paymentHistoryApi';
import { paymentHistoryKeys } from './paymentHistoryKeys';

export const usePaymentHistory = () => {
  return useQuery({
    queryKey: paymentHistoryKeys.list(),
    queryFn: () => paymentHistoryApi.getPaymentHistory(),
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

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type {
  InvoicesListQueryParams,
  ListInvoicesResponse,
} from '@/features/meters-invoices/types';
import { useAuth } from '@/hooks/useAuth';

export function useInvoices(params: InvoicesListQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<ListInvoicesResponse, Error>({
    queryKey: metersInvoicesKeys.invoicesList(userId, params),
    queryFn: ({ signal }) => metersInvoicesApi.listInvoices(params, signal),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

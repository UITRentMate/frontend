import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { invoicesApi } from '../api/invoicesApi';
import { invoiceKeys } from './invoiceKeys';
import type { InvoiceListQueryParams, InvoiceListResponse } from '../types';

export function useInvoices(params: InvoiceListQueryParams) {
  return useQuery<InvoiceListResponse, Error>({
    queryKey: invoiceKeys.list(params),
    queryFn: () => invoicesApi.getInvoices(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}

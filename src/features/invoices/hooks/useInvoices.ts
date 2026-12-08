import { useMemo } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';

import { invoicesApi } from '../api/invoicesApi';
import { mergeInvoiceFilterCatalog } from '../utils/validation';
import { invoiceKeys } from './invoiceKeys';
import type { InvoiceListQueryParams, InvoiceListResponse } from '../types';

const CATALOG_FALLBACK_LIMIT = 100;

export function useInvoices(params: InvoiceListQueryParams) {
  const queryClient = useQueryClient();

  const listQuery = useQuery<InvoiceListResponse, Error>({
    queryKey: invoiceKeys.list(params),
    queryFn: () => invoicesApi.getInvoices(params),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });

  const isUnfilteredQuery =
    (!params.contractId || params.contractId === 'ALL') &&
    (!params.billingMonth || params.billingMonth === 'ALL') &&
    (!params.status || params.status === 'ALL') &&
    !params.search?.trim();

  const missingServerCatalog =
    Boolean(listQuery.data) &&
    (!listQuery.data?.availableContracts?.length ||
      !listQuery.data?.availableBillingMonths?.length);

  const shouldFetchFullCatalog =
    missingServerCatalog &&
    (!isUnfilteredQuery || (listQuery.data?.total ?? 0) > (listQuery.data?.items.length ?? 0));

  const catalogQuery = useQuery<InvoiceListResponse, Error>({
    queryKey: invoiceKeys.catalog(),
    queryFn: () => invoicesApi.getInvoices({ page: 1, limit: CATALOG_FALLBACK_LIMIT }),
    enabled: shouldFetchFullCatalog,
    staleTime: 5 * 60 * 1000,
  });

  const enrichedData = useMemo<InvoiceListResponse | undefined>(() => {
    if (!listQuery.data) return undefined;

    const hasContracts = Boolean(listQuery.data.availableContracts?.length);
    const hasMonths = Boolean(listQuery.data.availableBillingMonths?.length);
    if (hasContracts && hasMonths) {
      return listQuery.data;
    }

    const cachedListResponses = queryClient
      .getQueriesData<InvoiceListResponse>({ queryKey: invoiceKeys.lists() })
      .map(([, cached]) => cached);

    const merged = mergeInvoiceFilterCatalog([
      catalogQuery.data,
      ...cachedListResponses,
      listQuery.data,
    ]);

    return {
      ...listQuery.data,
      availableContracts: hasContracts
        ? listQuery.data.availableContracts
        : merged.availableContracts,
      availableBillingMonths: hasMonths
        ? listQuery.data.availableBillingMonths
        : merged.availableBillingMonths,
    };
  }, [listQuery.data, catalogQuery.data, queryClient]);

  return {
    ...listQuery,
    data: enrichedData,
  };
}

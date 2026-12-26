import { useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type { InvoiceDetailDTO } from '@/features/meters-invoices/types';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';

export function useInvoiceDetail(invoiceId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const cleanId = invoiceId.trim();

  const invoiceQuery = useQuery<InvoiceDetailDTO, Error>({
    queryKey: metersInvoicesKeys.invoiceDetail(userId, cleanId),
    queryFn: ({ signal }) => metersInvoicesApi.getInvoiceDetail(cleanId, signal),
    enabled: Boolean(user?.id && cleanId),
    staleTime: 60_000,
    retry: (failureCount, error: unknown) => {
      const apiErr = error as Partial<ApiError> | undefined;
      if (apiErr?.statusCode === 403 || apiErr?.statusCode === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const contractId = invoiceQuery.data?.contractId ?? '';
  const contractQuery = useQuery<ContractDetailDTO, Error>({
    queryKey: contractsDepositsKeys.detail(userId, contractId),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(contractId, signal),
    enabled: Boolean(user?.id && contractId),
    staleTime: 60_000,
  });

  return {
    ...invoiceQuery,
    contract: contractQuery.data ?? null,
    contractLoading: contractQuery.isLoading,
    contractError: contractQuery.isError,
  };
}

import { useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { mapContractDetailToConfirmation } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { contractConfirmationKeys } from './contractConfirmationKeys';
import type { ContractConfirmationDetail } from '../types';

export function useContractConfirmation(contractId: string) {
  const { user, isAuthenticated } = useAuth();
  const trimmedId = contractId.trim();
  const hasExplicitId = Boolean(trimmedId);

  return useQuery<ContractConfirmationDetail | null, Error>({
    queryKey: [...contractConfirmationKeys.detail(trimmedId || 'auto'), user?.id ?? 'anonymous'],
    queryFn: async ({ signal }) => {
      if (hasExplicitId) {
        if (!isValidUuid(trimmedId)) {
          return null;
        }
        const dto = await contractsDepositsApi.getDetail(trimmedId, signal);
        return mapContractDetailToConfirmation(dto, user?.id, user?.role);
      }
      const pendingList = await contractsDepositsApi.list(
        { status: 'PENDING_TENANT_CONFIRMATION', page: 1, pageSize: 10 },
        signal,
      );
      const first = pendingList.items[0];
      if (!first) return null;
      return mapContractDetailToConfirmation(first, user?.id, user?.role);
    },
    enabled: isAuthenticated && (user?.role === 'tenant' || user?.role === 'landlord'),
    staleTime: 30_000,
  });
}

export default useContractConfirmation;

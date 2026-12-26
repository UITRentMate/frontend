import { useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { mapContractDetailToView } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import type { ContractDetail } from '../types';

export function useContractDetailDto(contractId: string) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useQuery<ContractDetailDTO, Error>({
    queryKey: contractsDepositsKeys.detail(userId, trimmedId),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(trimmedId, signal),
    enabled:
      isAuthenticated &&
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmedId),
    staleTime: 30_000,
  });
}

export function useContractDetail(contractId: string) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmedId = contractId.trim();

  return useQuery<ContractDetailDTO, Error, ContractDetail>({
    queryKey: contractsDepositsKeys.detail(userId, trimmedId),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(trimmedId, signal),
    select: (dto) => mapContractDetailToView(dto, user?.id, user?.role),
    enabled:
      isAuthenticated &&
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmedId),
    staleTime: 30_000,
  });
}

export default useContractDetail;

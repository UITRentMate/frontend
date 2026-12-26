import { useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { landlordPropertiesApi } from '@/features/landlord-properties/api/landlordPropertiesApi';
import { landlordPropertyKeys } from '@/features/landlord-properties/hooks/landlordPropertyKeys';
import type { LandlordPropertyCardDTO } from '@/features/landlord-properties/types';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { residenceReportsApi } from '@/features/residence-reports/api/residenceReportsApi';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import type {
  ResidenceReportFilterInput,
  ResidenceReportResponse,
} from '@/features/residence-reports/types';
import { useAuth } from '@/hooks/useAuth';

export function useLandlordPropertiesForResidents() {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<LandlordPropertyCardDTO[], Error>({
    queryKey: landlordPropertyKeys.allForResidents(userId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        landlordPropertiesApi.list({ page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  });
}

export function useLandlordActiveContractsForInvite() {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<ContractDetailDTO[], Error>({
    queryKey: contractsDepositsKeys.allActiveForInvite(userId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ status: 'ACTIVE', page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id),
    staleTime: 30_000,
  });
}

export function useLandlordResidencePreview(
  propertyId: string | null,
  filters?: ResidenceReportFilterInput,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<ResidenceReportResponse, Error>({
    queryKey: residenceReportKeys.preview(userId, propertyId ?? '', filters),
    queryFn: ({ signal }) => residenceReportsApi.getPreview(propertyId!, filters, signal),
    enabled: Boolean(user?.id && propertyId),
    staleTime: 20_000,
  });
}

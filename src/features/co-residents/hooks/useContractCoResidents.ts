import { useQuery } from '@tanstack/react-query';

import { contractResidentsApi } from '@/features/contract-residents/api/contractResidentsApi';
import { contractResidentKeys } from '@/features/contract-residents/hooks/contractResidentKeys';
import type { ContractResidentsResponse } from '@/features/contract-residents/types';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import {
  formatContractCode,
  resolveContractViewerRole,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import type { CoResidentItem, ContractCoResidentsOverview } from '../types';

export interface LiveContractCoResidentsData {
  overview: ContractCoResidentsOverview;
  raw: ContractResidentsResponse;
  contract: ContractDetailDTO;
}

export function useContractCoResidents(contractId: string) {
  const cleanId = contractId.trim();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<LiveContractCoResidentsData, Error>({
    queryKey: contractResidentKeys.contract(userId, cleanId),
    queryFn: async ({ signal }) => {
      const [raw, contract] = await Promise.all([
        contractResidentsApi.getResidents(cleanId, signal),
        contractsDepositsApi.getDetail(cleanId, signal),
      ]);

      const primary = raw.residents.find((r) => r.residentRole === 'PRIMARY_TENANT');
      const coResidents: CoResidentItem[] = raw.residents
        .filter((r) => r.residentRole === 'CO_RESIDENT')
        .map((r) => ({
          id: r.userId,
          fullName: r.fullName,
          role: 'CO_RESIDENT',
          phone: '',
          joinedDate: r.joinedAt ?? contract.startDate,
          status: 'ACTIVE',
          relationshipLabel: 'Người ở cùng',
          avatarUrl: r.avatarUrl,
        }));

      const viewerRole = resolveContractViewerRole(contract, user?.id, user?.role);

      return {
        raw,
        contract,
        overview: {
          contractId: raw.contractId,
          contractCode: formatContractCode(raw.contractId),
          contractStatus: raw.contractStatus,
          viewerRole,
          room: {
            id: raw.room.id,
            roomCode: raw.room.roomCode,
            title: `Phòng ${raw.room.roomCode} — ${raw.room.property.name}`,
            address: raw.room.property.name,
            maxOccupants: raw.maxOccupants,
            currentOccupants: Math.max(1 + coResidents.length, raw.currentOccupants),
          },
          primaryTenant: {
            id: primary?.userId ?? contract.tenantId,
            name: primary?.fullName ?? contract.tenant?.fullName ?? 'Người thuê chính',
          },
          coResidents,
        },
      };
    },
    enabled: Boolean(cleanId) && isValidUuid(cleanId),
    staleTime: 60 * 1000,
  });
}

import { useQuery } from '@tanstack/react-query';

import { contractResidentsApi } from '@/features/contract-residents/api/contractResidentsApi';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import {
  formatContractCode,
  resolveContractViewerRole,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';

import type { CoResidentDetailOverview } from '../types';
import {
  isCoResidentAccessDeniedError,
  isCoResidentNotFoundError,
} from '../utils/validation';
import { coResidentDetailKeys } from './coResidentDetailKeys';

function createHttpError(status: number, message: string): ApiError & Error {
  const err = new Error(message) as ApiError & Error;
  err.statusCode = status;
  err.code = status === 403 ? 'FORBIDDEN' : 'NOT_FOUND';
  return err;
}

export function useCoResidentDetail(contractId: string, residentId: string) {
  const cleanContractId = contractId.trim();
  const cleanResidentId = residentId.trim();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery<CoResidentDetailOverview, Error>({
    queryKey: [...coResidentDetailKeys.detail(cleanContractId, cleanResidentId), userId],
    queryFn: async ({ signal }) => {
      const [raw, contract] = await Promise.all([
        contractResidentsApi.getResidents(cleanContractId, signal),
        contractsDepositsApi.getDetail(cleanContractId, signal),
      ]);

      const found = raw.residents.find((r) => r.userId === cleanResidentId);
      if (!found || found.residentRole !== 'CO_RESIDENT') {
        throw createHttpError(404, 'Không tìm thấy người ở cùng này trong hợp đồng.');
      }

      const primary = raw.residents.find((r) => r.residentRole === 'PRIMARY_TENANT');
      const viewerRole = resolveContractViewerRole(contract, user?.id, user?.role);

      return {
        contractId: raw.contractId,
        contractCode: formatContractCode(raw.contractId),
        contractStatus: raw.contractStatus,
        viewerRole,
        room: {
          id: raw.room.id,
          roomCode: raw.room.roomCode,
          title: `Phòng ${raw.room.roomCode} — ${raw.room.property.name}`,
          address: raw.room.property.name,
        },
        primaryTenant: {
          id: primary?.userId ?? contract.tenantId,
          name: primary?.fullName ?? contract.tenant?.fullName ?? 'Người thuê chính',
        },
        resident: {
          id: found.userId,
          fullName: found.fullName,
          role: 'CO_RESIDENT',
          phone: '',
          joinedDate: found.joinedAt ?? contract.startDate,
          status: 'ACTIVE',
          authorityScopeNote:
            'Người ở cùng chỉ được xem hợp đồng, nhập chỉ số nước và báo sự cố; không có quyền ký gia hạn hoặc nhận hoàn cọc.',
          avatarUrl: found.avatarUrl,
        },
      };
    },
    enabled: Boolean(cleanContractId && cleanResidentId),
    retry: (failureCount, error) => {
      if (isCoResidentAccessDeniedError(error) || isCoResidentNotFoundError(error)) {
        return false;
      }
      return failureCount < 1;
    },
    staleTime: 60 * 1000,
  });
}

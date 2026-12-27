import { useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import {
  calculateDurationMonths,
  formatContractCode,
  resolveContractViewerRole,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  getLiquidationStatusLabelVi,
  isoDateToDmy,
  toIctDateIso,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { terminationLiquidationApi } from '@/features/termination-liquidation/api/terminationLiquidationApi';
import type { LiquidationDTO } from '@/features/termination-liquidation/types';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { isValidUuid } from '@/utils/contractValidators';

import type { ContractTerminationContext, ExistingTerminationNotice } from '../types';
import { contractTerminationKeys } from './contractTerminationKeys';

export interface LiveTerminationBundle {
  context: ContractTerminationContext;
  liquidation: LiquidationDTO | null;
}

export function useContractTerminationBundle(contractId: string) {
  const { user, isAuthenticated } = useAuth();
  const trimmedId = contractId.trim();

  return useQuery<LiveTerminationBundle, Error>({
    queryKey: contractTerminationKeys.bundle(trimmedId, user?.id ?? 'anonymous'),
    queryFn: async ({ signal }) => {
      const [contract, noticesRes] = await Promise.all([
        contractsDepositsApi.getDetail(trimmedId, signal),
        terminationLiquidationApi.listNotices(trimmedId, signal),
      ]);

      let liquidation: LiquidationDTO | null = null;
      try {
        liquidation = await terminationLiquidationApi.getLiquidation(trimmedId, signal);
      } catch (err) {
        const statusCode = (err as Partial<ApiError> | null)?.statusCode;
        if (statusCode !== 404) {
          throw err;
        }
      }

      const viewerRole = resolveContractViewerRole(contract, user?.id, user?.role);
      const latestNotice = noticesRes.items[0] ?? null;
      const activeNoticeDto =
        noticesRes.items.find(
          (item) => item.status === 'PENDING' || item.status === 'ACKNOWLEDGED',
        ) ?? latestNotice;

      const activeNotice: ExistingTerminationNotice | null =
        activeNoticeDto && activeNoticeDto.status !== 'CANCELLED'
          ? {
              id: activeNoticeDto.id,
              status:
                activeNoticeDto.status === 'COMPLETED'
                  ? 'LIQUIDATING'
                  : activeNoticeDto.status,
              plannedMoveout: isoDateToDmy(activeNoticeDto.plannedMoveout),
              reasonLabel: activeNoticeDto.reason,
              note: activeNoticeDto.reason,
              isShortNotice: activeNoticeDto.isShortNotice,
              submittedAt: new Date(activeNoticeDto.createdAt).toLocaleString('vi-VN'),
            }
          : null;

      const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);
      const propertyName = contract.room?.property?.name ?? 'Khu trọ RentMate';

      return {
        context: {
          id: contract.id,
          contractCode: formatContractCode(contract.id),
          status: contract.status,
          viewerRole,
          minimumNoticeDays: 30,
          room: {
            id: contract.roomId,
            roomCode,
            title: `Phòng ${roomCode}`,
            address: propertyName,
          },
          primaryTenant: {
            id: contract.tenantId,
            name: contract.tenant?.fullName ?? 'Người thuê RentMate',
          },
          landlord: {
            id: contract.landlord?.id ?? 'landlord',
            name: contract.landlord?.fullName ?? 'Chủ trọ RentMate',
          },
          startDate: isoDateToDmy(contract.startDate),
          endDate: isoDateToDmy(contract.endDate),
          durationMonths: calculateDurationMonths(contract.startDate, contract.endDate),
          paperSignedDate: contract.activatedAt
            ? isoDateToDmy(toIctDateIso(contract.activatedAt))
            : 'Chưa ghi nhận',
          monthlyRent: Number(contract.rentSnapshot),
          depositAmount: Number(contract.depositSnapshot),
          hasLiquidationStatement: Boolean(liquidation),
          settlementStatusNote: liquidation
            ? `Bảng thanh lý: ${getLiquidationStatusLabelVi(liquidation.status)}`
            : 'Chưa lập bảng thanh lý hợp đồng.',
          activeNotice,
        },
        liquidation,
      };
    },
    enabled:
      isAuthenticated &&
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmedId),
    staleTime: 20_000,
  });
}

export function useContractTerminationContext(contractId: string) {
  const bundle = useContractTerminationBundle(contractId);
  return {
    ...bundle,
    data: bundle.data?.context,
    liquidation: bundle.data?.liquidation ?? null,
  };
}

export default useContractTerminationContext;

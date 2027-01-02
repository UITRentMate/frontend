import { useQuery } from '@tanstack/react-query';

import { contractRenewalsApi } from '@/features/contract-renewals/api/contractRenewalsApi';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import {
  calculateDurationMonths,
  formatContractCode,
  resolveContractViewerRole,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  isoDateToDmy,
  toIctDateIso,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import type { ContractRenewalContext, ExistingRenewalProposal } from '../types';
import { contractRenewalKeys } from './contractRenewalKeys';

export function useContractRenewalContext(contractId: string) {
  const { user, isAuthenticated } = useAuth();
  const trimmedId = contractId.trim();

  return useQuery<ContractRenewalContext, Error>({
    queryKey: contractRenewalKeys.detail(trimmedId, user?.id ?? 'anonymous'),
    queryFn: async ({ signal }) => {
      const [contract, renewalsRes, issuedRes, partiallyPaidRes, overdueRes] = await Promise.all([
        contractsDepositsApi.getDetail(trimmedId, signal),
        contractRenewalsApi.list(trimmedId, signal),
        metersInvoicesApi
          .listInvoices(
            { contractId: trimmedId, status: 'ISSUED', page: 1, limit: 1 },
            signal,
          )
          .catch(() => null),
        metersInvoicesApi
          .listInvoices(
            { contractId: trimmedId, status: 'PARTIALLY_PAID', page: 1, limit: 1 },
            signal,
          )
          .catch(() => null),
        metersInvoicesApi
          .listInvoices(
            { contractId: trimmedId, status: 'OVERDUE', page: 1, limit: 1 },
            signal,
          )
          .catch(() => null),
      ]);

      const viewerRole = resolveContractViewerRole(contract, user?.id, user?.role);
      const activeRenewalDto =
        renewalsRes.items.find((item) => item.status === 'PENDING') ??
        renewalsRes.items.find((item) => item.status === 'ACCEPTED') ??
        null;

      const activeRenewal: ExistingRenewalProposal | null = activeRenewalDto
        ? {
            id: activeRenewalDto.id,
            requestedById: activeRenewalDto.requestedById,
            status: activeRenewalDto.status,
            proposedEndDate: isoDateToDmy(activeRenewalDto.proposedEndDate),
            proposedRent: activeRenewalDto.proposedRent,
            estimatedDurationLabel: `${calculateDurationMonths(contract.endDate, activeRenewalDto.proposedEndDate)} tháng gia hạn`,
            note: activeRenewalDto.note,
            submittedAt: new Date(activeRenewalDto.createdAt).toLocaleString('vi-VN', {
              timeZone: 'Asia/Ho_Chi_Minh',
            }),
            newContractId: activeRenewalDto.newContractId ?? null,
          }
        : null;

      const hasOpenInvoices = Boolean(
        (issuedRes && issuedRes.pagination.totalItems > 0) ||
          (partiallyPaidRes && partiallyPaidRes.pagination.totalItems > 0) ||
          (overdueRes && overdueRes.pagination.totalItems > 0),
      );

      const endMs = Date.parse(`${contract.endDate}T23:59:59+07:00`);
      const daysRemaining = Number.isFinite(endMs)
        ? Math.ceil((endMs - Date.now()) / 86_400_000)
        : null;

      const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);
      const propertyName = contract.room?.property?.name ?? 'Khu trọ RentMate';

      return {
        id: contract.id,
        contractCode: formatContractCode(contract.id),
        status: contract.status,
        viewerRole,
        daysRemaining,
        renewalWindowDays: 30,
        pendingMoveout: contract.pendingMoveout,
        hasOverdueInvoices: hasOpenInvoices,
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
        activeRenewal,
      };
    },
    enabled:
      isAuthenticated &&
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmedId),
    staleTime: 30_000,
  });
}

export default useContractRenewalContext;

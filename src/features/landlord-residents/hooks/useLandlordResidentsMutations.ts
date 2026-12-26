import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractResidentsApi } from '@/features/contract-residents/api/contractResidentsApi';
import { contractResidentKeys } from '@/features/contract-residents/hooks/contractResidentKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import {
  residenceReportsApi,
  triggerResidenceReportDownload,
} from '@/features/residence-reports/api/residenceReportsApi';
import { residenceReportKeys } from '@/features/residence-reports/hooks/residenceReportKeys';
import type {
  ResidenceExportFormat,
  ResidenceReportFilterInput,
} from '@/features/residence-reports/types';

export interface UseLiveResidentsMutationsParams {
  userId: string;
  propertyId: string | null;
  onSuccessNotice: (message: string) => void;
  onErrorNotice: (message: string) => void;
  onAfterInviteSuccess: () => void;
  onAfterRemoveSuccess: () => void;
}

export function useLandlordResidentsMutations({
  userId,
  propertyId,
  onSuccessNotice,
  onErrorNotice,
  onAfterInviteSuccess,
  onAfterRemoveSuccess,
}: UseLiveResidentsMutationsParams) {
  const queryClient = useQueryClient();

  const invalidateResidenceData = async (contractId?: string) => {
    const tasks: Promise<unknown>[] = [
      queryClient.invalidateQueries({ queryKey: residenceReportKeys.user(userId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
    ];
    if (contractId) {
      tasks.push(
        queryClient.invalidateQueries({
          queryKey: contractResidentKeys.contract(userId, contractId),
        }),
      );
    }
    await Promise.all(tasks);
  };

  const inviteMutation = useMutation({
    mutationFn: (vars: { contractId: string; identifier: string }) =>
      contractResidentsApi.inviteResident(vars.contractId, { identifier: vars.identifier }),
    onSuccess: async (res, vars) => {
      await invalidateResidenceData(vars.contractId);
      onAfterInviteSuccess();
      onSuccessNotice(
        `Đã gửi lời mời ở cùng tới ${res.invitedUser.fullName}. Trạng thái: Chờ xác nhận trong 72 giờ.`,
      );
    },
    onError: (err: Error) => {
      onErrorNotice(err.message || 'Không thể gửi lời mời ở cùng.');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (vars: { contractId: string; residentUserId: string }) =>
      contractResidentsApi.removeResident(vars.contractId, vars.residentUserId),
    onSuccess: async (_res, vars) => {
      await invalidateResidenceData(vars.contractId);
      onAfterRemoveSuccess();
      onSuccessNotice('Đã gỡ người ở cùng khỏi hợp đồng.');
    },
    onError: (err: Error) => {
      onErrorNotice(err.message || 'Không thể gỡ người ở cùng khỏi hợp đồng.');
    },
  });

  const remindMutation = useMutation({
    mutationFn: (vars: { residentUserIds?: string[]; customMessage?: string }) => {
      if (!propertyId) {
        throw new Error('Vui lòng chọn khu trọ trước khi gửi nhắc bổ sung CCCD.');
      }
      return residenceReportsApi.remindMissingInfo(propertyId, vars);
    },
    onSuccess: async (res) => {
      await invalidateResidenceData();
      onSuccessNotice(
        `Đã gửi nhắc bổ sung thông tin tạm trú tới ${res.sentCount} cư dân (bỏ qua ${res.skippedCompleteCount} hồ sơ đã đủ).`,
      );
    },
    onError: (err: Error) => {
      onErrorNotice(err.message || 'Không thể gửi nhắc bổ sung CCCD.');
    },
  });

  const exportMutation = useMutation({
    mutationFn: (vars: {
      format: ResidenceExportFormat;
      filters?: ResidenceReportFilterInput;
      residentUserIds?: string[];
    }) => {
      if (!propertyId) {
        throw new Error('Vui lòng chọn khu trọ trước khi xuất danh sách tạm trú.');
      }
      return residenceReportsApi.exportReport(propertyId, {
        format: vars.format,
        ...(vars.filters?.newResidentsWithinDays
          ? { newResidentsWithinDays: vars.filters.newResidentsWithinDays }
          : {}),
        ...(vars.residentUserIds && vars.residentUserIds.length > 0
          ? { residentUserIds: vars.residentUserIds }
          : {}),
      });
    },
    onSuccess: (result) => {
      triggerResidenceReportDownload(result);
      onSuccessNotice(
        `Đã tải xuống file ${result.filename}${result.rowCount !== null ? ` (${result.rowCount} dòng)` : ''}.`,
      );
    },
    onError: (err: Error) => {
      onErrorNotice(err.message || 'Không thể xuất file danh sách tạm trú.');
    },
  });

  return {
    invite: inviteMutation,
    remove: removeMutation,
    remind: remindMutation,
    exportReport: exportMutation,
    isAnyPending:
      inviteMutation.isPending ||
      removeMutation.isPending ||
      remindMutation.isPending ||
      exportMutation.isPending,
  };
}

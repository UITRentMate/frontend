import { useMutation, useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { isValidUuidV4 } from '@/utils/contractValidators';

import {
  residenceReportsApi,
  triggerResidenceReportDownload,
} from '../api/residenceReportsApi';
import type {
  ExportResidenceReportRequest,
  RemindResidenceInfoRequest,
  ResidenceReportFilterInput,
} from '../types';
import { residenceReportKeys } from './residenceReportKeys';

export function useResidenceReportPreview(
  propertyId: string,
  filters?: ResidenceReportFilterInput,
) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = propertyId.trim();

  return useQuery({
    queryKey: residenceReportKeys.preview(userId, trimmed, filters),
    queryFn: ({ signal }) =>
      residenceReportsApi.getPreview(trimmed, filters, signal),
    enabled: user?.role === 'landlord' && isValidUuidV4(trimmed),
    // PII (CCCD/DOB/address): do not cache long-term
    staleTime: 0,
    gcTime: 60_000,
  });
}

export function useExportResidenceReport() {
  return useMutation({
    mutationFn: async ({
      propertyId,
      payload,
      autoDownload = false,
    }: {
      propertyId: string;
      payload?: ExportResidenceReportRequest;
      autoDownload?: boolean;
    }) => {
      const result = await residenceReportsApi.exportReport(propertyId, payload);
      if (autoDownload) {
        triggerResidenceReportDownload(result);
      }
      return result;
    },
  });
}

export function useRemindMissingResidenceInfo() {
  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload?: RemindResidenceInfoRequest;
    }) => residenceReportsApi.remindMissingInfo(propertyId, payload),
  });
}

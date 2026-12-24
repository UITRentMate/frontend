import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import type { ApiResponse } from '@/types';

import { adminPortalApi } from '../api/adminPortalApi';
import {
  ADMIN_AUDIT_DEFAULT_PAGE_SIZE,
  ADMIN_COMPLAINT_DEFAULT_PAGE_SIZE,
} from '../constants';
import type {
  AdminAuditFilterState,
  AdminComplaintActionInput,
  AdminComplaintFilterState,
  AdminComplaintRecord,
} from '../types';
import {
  filterAdminAuditLogs,
  filterAdminComplaints,
  getComplaintReasonOptions,
  getComplaintSummaryStats,
  paginateRecords,
} from '../utils/complaintAuditHelpers';
import { shouldRetryAdminQuery } from '../utils/helpers';
import { adminPortalKeys } from './adminPortalKeys';

const DEFAULT_COMPLAINT_FILTERS: AdminComplaintFilterState = {
  search: '',
  status: 'all',
  targetType: 'all',
  reason: 'all',
};

const DEFAULT_AUDIT_FILTERS: AdminAuditFilterState = {
  search: '',
  category: 'all',
  actorQuery: '',
  targetQuery: '',
  fromDate: '',
  toDate: '',
};

function extractError(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) {
      return msg;
    }
  }
  return fallback;
}

export function useAdminComplaintsList() {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.complaints(adminId),
    queryFn: ({ signal }) => adminPortalApi.getComplaints(signal),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  const [filters, setFilters] = useState<AdminComplaintFilterState>(DEFAULT_COMPLAINT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(ADMIN_COMPLAINT_DEFAULT_PAGE_SIZE);

  const complaints = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const stats = useMemo(() => getComplaintSummaryStats(complaints), [complaints]);
  const reasonOptions = useMemo(() => getComplaintReasonOptions(complaints), [complaints]);

  const filteredComplaints = useMemo(
    () => filterAdminComplaints(complaints, filters),
    [complaints, filters],
  );

  const pagination = useMemo(
    () => paginateRecords(filteredComplaints, currentPage, pageSize),
    [filteredComplaints, currentPage, pageSize],
  );

  const updateFilters = (patch: Partial<AdminComplaintFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_COMPLAINT_FILTERS);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return {
    ...query,
    complaints,
    filteredComplaints,
    paginatedComplaints: pagination.items,
    stats,
    reasonOptions,
    filters,
    currentPage: pagination.safePage,
    totalPages: pagination.totalPages,
    pageSize,
    updateFilters,
    resetFilters,
    setCurrentPage,
    setPageSize: handlePageSizeChange,
  };
}

export function useAdminComplaintDetail(complaintId: string) {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.complaintDetail(adminId, complaintId),
    queryFn: ({ signal }) => adminPortalApi.getComplaintDetail(complaintId, signal),
    enabled: Boolean(complaintId),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  return {
    ...query,
    complaint: query.data?.data ?? null,
  };
}

export function useAdminComplaintMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const resolveMutation = useMutation({
    mutationFn: (input: AdminComplaintActionInput) =>
      adminPortalApi.resolveComplaint(input),
    onSuccess: (res: ApiResponse<AdminComplaintRecord>, vars) => {
      const updated = res.data;
      queryClient.setQueryData(
        adminPortalKeys.complaintDetail(adminId, vars.complaintId),
        res,
      );
      queryClient.setQueryData(adminPortalKeys.complaints(adminId), (prev: unknown) => {
        if (typeof prev !== 'object' || prev === null || !('data' in prev)) {
          return prev;
        }
        const envelope = prev as { data: AdminComplaintRecord[] };
        if (!Array.isArray(envelope.data)) {
          return prev;
        }
        return {
          ...envelope,
          data: envelope.data.map((item) => (item.id === updated.id ? updated : item)),
        };
      });
      void queryClient.invalidateQueries({ queryKey: adminPortalKeys.complaints(adminId) });
      void queryClient.invalidateQueries({ queryKey: adminPortalKeys.auditLogs(adminId) });
      setFeedbackError(null);
      setFeedbackSuccess(
        res.message ||
          (vars.isDraft ? 'Đã lưu bản nháp thẩm định.' : 'Đã cập nhật kết luận khiếu nại.'),
      );
    },
    onError: (error: unknown) => {
      setFeedbackSuccess(null);
      setFeedbackError(extractError(error, 'Không thể cập nhật hồ sơ khiếu nại.'));
    },
  });

  const clearFeedback = () => {
    setFeedbackError(null);
    setFeedbackSuccess(null);
  };

  return {
    resolveComplaint: resolveMutation.mutateAsync,
    isMutating: resolveMutation.isPending,
    feedbackError,
    feedbackSuccess,
    clearFeedback,
  };
}

export function useAdminAuditLogsList(initialTarget = '', initialActor = '') {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.auditLogs(adminId),
    queryFn: ({ signal }) => adminPortalApi.getAuditLogs(signal),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  const [filters, setFilters] = useState<AdminAuditFilterState>({
    ...DEFAULT_AUDIT_FILTERS,
    targetQuery: initialTarget,
    actorQuery: initialActor,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(ADMIN_AUDIT_DEFAULT_PAGE_SIZE);

  const logs = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const filteredLogs = useMemo(
    () => filterAdminAuditLogs(logs, filters),
    [logs, filters],
  );
  const pagination = useMemo(
    () => paginateRecords(filteredLogs, currentPage, pageSize),
    [filteredLogs, currentPage, pageSize],
  );

  const updateFilters = (patch: Partial<AdminAuditFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_AUDIT_FILTERS);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return {
    ...query,
    logs,
    filteredLogs,
    paginatedLogs: pagination.items,
    filters,
    currentPage: pagination.safePage,
    totalPages: pagination.totalPages,
    pageSize,
    updateFilters,
    resetFilters,
    setCurrentPage,
    setPageSize: handlePageSizeChange,
  };
}

export function useAdminAuditActorDetail(actorId: string) {
  const { user } = useAuth();
  const adminId = user?.id ?? 'anonymous';

  const query = useQuery({
    queryKey: adminPortalKeys.auditActor(adminId, actorId),
    queryFn: ({ signal }) => adminPortalApi.getAuditActorDetail(actorId, signal),
    enabled: Boolean(actorId),
    staleTime: 60_000,
    retry: shouldRetryAdminQuery,
  });

  return {
    ...query,
    profile: query.data?.data.profile ?? null,
    activities: query.data?.data.activities ?? [],
  };
}

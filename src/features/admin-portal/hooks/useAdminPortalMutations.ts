import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';

import { adminPortalApi } from '../api/adminPortalApi';
import type {
  AdminMutationAction,
  AdminPortalOverview,
  ApproveKycInput,
  RejectKycInput,
  SaveKycDraftInput,
} from '../types';
import { adminPortalKeys } from './adminPortalKeys';

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg) {
      return msg;
    }
  }
  return 'Không thể thực hiện thao tác quản trị. Vui lòng thử lại.';
}

export function useAdminPortalMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const [activeAction, setActiveAction] = useState<AdminMutationAction | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const syncOverviewCache = (data: AdminPortalOverview | undefined, successMsg: string) => {
    if (data) {
      queryClient.setQueryData(adminPortalKeys.overview(userId), (prev: unknown) => {
        if (typeof prev === 'object' && prev !== null) {
          return { ...(prev as Record<string, unknown>), data };
        }
        return { success: true, message: successMsg, data, timestamp: '' };
      });
    }
    void queryClient.invalidateQueries({ queryKey: adminPortalKeys.user(userId) });
    setFeedbackError(null);
    setFeedbackSuccess(successMsg);
  };

  const handleError = (error: unknown) => {
    setFeedbackSuccess(null);
    setFeedbackError(extractErrorMessage(error));
  };

  const saveDraftMutation = useMutation({
    mutationFn: (input: SaveKycDraftInput) => adminPortalApi.saveDraft(input),
    onMutate: () => setActiveAction('save-draft'),
    onSuccess: (res) => syncOverviewCache(res.data, res.message || 'Đã lưu nháp thẩm định.'),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const approveMutation = useMutation({
    mutationFn: (input: ApproveKycInput) => adminPortalApi.approveKyc(input),
    onMutate: () => setActiveAction('approve'),
    onSuccess: (res) =>
      syncOverviewCache(
        res.data,
        res.message || 'Đã phê duyệt hồ sơ & nâng cấp quyền Chủ trọ.',
      ),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const rejectMutation = useMutation({
    mutationFn: (input: RejectKycInput) => adminPortalApi.rejectKyc(input),
    onMutate: () => setActiveAction('reject'),
    onSuccess: (res, vars) =>
      syncOverviewCache(
        res.data,
        res.message ||
          (vars.mode === 'needs_supplement'
            ? 'Đã gửi yêu cầu bổ sung hồ sơ.'
            : 'Đã từ chối hồ sơ KYC.'),
      ),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const clearFeedback = () => {
    setFeedbackError(null);
    setFeedbackSuccess(null);
  };

  return {
    activeAction,
    isMutating: activeAction !== null,
    feedbackError,
    feedbackSuccess,
    clearFeedback,
    saveDraft: saveDraftMutation.mutateAsync,
    approveKyc: approveMutation.mutateAsync,
    rejectKyc: rejectMutation.mutateAsync,
  };
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useAuth } from '@/hooks/useAuth';

import { landlordIncidentsApi } from '../api/landlordIncidentsApi';
import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IncidentMutationAction,
  IntakeIncidentInput,
  LandlordIncidentsOverview,
} from '../types';
import { landlordIncidentsKeys } from './landlordIncidentsKeys';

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
  return 'Không thể thực hiện thao tác trên phiếu sự cố. Vui lòng thử lại.';
}

export function useLandlordIncidentsMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const [activeAction, setActiveAction] = useState<IncidentMutationAction | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const syncOverviewCache = (data: LandlordIncidentsOverview | undefined, successMsg: string) => {
    if (data) {
      queryClient.setQueryData(landlordIncidentsKeys.overview(userId), (prev: unknown) => {
        if (typeof prev === 'object' && prev !== null) {
          return { ...(prev as Record<string, unknown>), data };
        }
        return { success: true, message: successMsg, data, timestamp: '' };
      });
    }
    void queryClient.invalidateQueries({ queryKey: landlordIncidentsKeys.user(userId) });
    setFeedbackError(null);
    setFeedbackSuccess(successMsg);
  };

  const handleError = (error: unknown) => {
    setFeedbackSuccess(null);
    setFeedbackError(extractErrorMessage(error));
  };

  const createMutation = useMutation({
    mutationFn: (input: CreateLandlordIncidentInput) => landlordIncidentsApi.createIncident(input),
    onMutate: () => setActiveAction('create'),
    onSuccess: (res) =>
      syncOverviewCache(res.data, res.message || 'Đã lập phiếu sửa chữa mới thành công.'),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const intakeMutation = useMutation({
    mutationFn: (input: IntakeIncidentInput) => landlordIncidentsApi.intakeIncident(input),
    onMutate: () => setActiveAction('intake'),
    onSuccess: (res, vars) =>
      syncOverviewCache(
        res.data,
        vars.asDraft
          ? 'Đã lưu nháp ghi chú điều phối thợ.'
          : 'Đã xác nhận tiếp nhận & gửi lịch hẹn thợ cho khách thuê.',
      ),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const completeMutation = useMutation({
    mutationFn: (input: CompleteIncidentInput) => landlordIncidentsApi.completeIncident(input),
    onMutate: () => setActiveAction('complete'),
    onSuccess: (res, vars) =>
      syncOverviewCache(
        res.data,
        vars.asDraft
          ? 'Đã lưu nháp chi phí sửa chữa.'
          : 'Đã báo hoàn tất & gửi yêu cầu nghiệm thu tới khách thuê.',
      ),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const remindMutation = useMutation({
    mutationFn: (ticketId: string) => landlordIncidentsApi.remindAcceptance(ticketId),
    onMutate: () => setActiveAction('remind-acceptance'),
    onSuccess: (res) =>
      syncOverviewCache(res.data, res.message || 'Đã gửi nhắc duyệt nghiệm thu tới khách thuê.'),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const closeSlaMutation = useMutation({
    mutationFn: (ticketId: string) => landlordIncidentsApi.closeBySla(ticketId),
    onMutate: () => setActiveAction('close-sla'),
    onSuccess: (res) =>
      syncOverviewCache(res.data, res.message || 'Đã đóng phiếu sự cố theo quy tắc SLA UC-25.'),
    onError: handleError,
    onSettled: () => setActiveAction(null),
  });

  const addTechMutation = useMutation({
    mutationFn: (input: AddTechnicianInput) => landlordIncidentsApi.addTechnician(input),
    onMutate: () => setActiveAction('add-technician'),
    onSuccess: (res) =>
      syncOverviewCache(res.data, res.message || 'Đã thêm kỹ thuật viên mới vào danh bạ.'),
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
    createIncident: createMutation.mutateAsync,
    intakeIncident: intakeMutation.mutateAsync,
    completeIncident: completeMutation.mutateAsync,
    remindAcceptance: remindMutation.mutateAsync,
    closeBySla: closeSlaMutation.mutateAsync,
    addTechnician: addTechMutation.mutateAsync,
  };
}

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ownerDashboardKeys } from '@/features/ownerDashboard/hooks/ownerDashboardKeys';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import { landlordResidentsApi } from '../api/landlordResidentsApi';
import type {
  AddResidentToRoomInput,
  LandlordResidentMutationAction,
  LandlordResidentsOverview,
  RemoveResidentInput,
} from '../types';
import { landlordResidentsKeys } from './landlordResidentsKeys';

interface UseLandlordResidentsMutationsOptions {
  userId: string;
  logout: () => void;
  onSuccessNotice: (message: string) => void;
  onInlineError: (message: string) => void;
  onModalError: (message: string) => void;
  onAfterAddSuccess: () => void;
  onAfterRemoveSuccess: (removedId: string) => void;
}

function extractErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Không thể xử lý yêu cầu cư dân. Vui lòng thử lại.';
}

export function useLandlordResidentsMutations({
  userId,
  logout,
  onSuccessNotice,
  onInlineError,
  onModalError,
  onAfterAddSuccess,
  onAfterRemoveSuccess,
}: UseLandlordResidentsMutationsOptions) {
  const queryClient = useQueryClient();
  const [pendingActionsByTarget, setPendingActionsByTarget] = useState<
    Record<string, LandlordResidentMutationAction>
  >({});

  const markTargetPending = (targetId: string, action: LandlordResidentMutationAction) => {
    setPendingActionsByTarget((prev) => ({ ...prev, [targetId]: action }));
  };

  const clearTargetPending = (targetId: string) => {
    setPendingActionsByTarget((prev) => {
      if (!(targetId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
  };

  const applySuccess = (data: LandlordResidentsOverview, message: string) => {
    queryClient.setQueryData(landlordResidentsKeys.overview(userId), data);
    void queryClient.invalidateQueries({ queryKey: ownerDashboardKeys.all });
    onSuccessNotice(message);
  };

  const handleFailure = (error: unknown, channel: 'inline' | 'modal') => {
    const statusCode = (error as Partial<ApiError> | null)?.statusCode;
    if (statusCode === 401 && !tokenStorage.getAccessToken()) {
      logout();
      return;
    }
    const message = extractErrorMessage(error);
    if (channel === 'modal') {
      onModalError(message);
      return;
    }
    onInlineError(message);
  };

  const addResidentMutation = useMutation({
    mutationFn: (input: AddResidentToRoomInput) => landlordResidentsApi.addResident(input),
    onMutate: (input) => {
      markTargetPending(input.roomCode, 'add-resident');
    },
    onSuccess: (response, input) => {
      applySuccess(
        response.data,
        `Đã thêm ${input.fullName} vào phòng ${input.roomCode} & cập nhật sức chứa.`,
      );
      onAfterAddSuccess();
    },
    onError: (err) => handleFailure(err, 'modal'),
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.roomCode);
    },
  });

  const removeResidentMutation = useMutation({
    mutationFn: (input: RemoveResidentInput) => landlordResidentsApi.removeResident(input),
    onMutate: (input) => {
      markTargetPending(input.residentId, 'remove-resident');
    },
    onSuccess: (response, input) => {
      applySuccess(
        response.data,
        'Đã gỡ cư dân khỏi phòng & giải phóng 01 chỗ trống lưu trú.',
      );
      onAfterRemoveSuccess(input.residentId);
    },
    onError: (err) => handleFailure(err, 'modal'),
    onSettled: (_data, _err, input) => {
      clearTargetPending(input.residentId);
    },
  });

  const remindCccdMutation = useMutation({
    mutationFn: (residentId: string) => landlordResidentsApi.remindCccd(residentId),
    onMutate: (residentId) => {
      markTargetPending(residentId, 'remind-cccd');
    },
    onSuccess: (response) => {
      applySuccess(
        response.data,
        'Đã gửi thông báo nhắc bổ sung CCCD 2 mặt tới người thuê qua App RentMate.',
      );
    },
    onError: (err) => handleFailure(err, 'inline'),
    onSettled: (_data, _err, residentId) => {
      clearTargetPending(residentId);
    },
  });

  const markRegisteredMutation = useMutation({
    mutationFn: (residentId: string) => landlordResidentsApi.markRegistered(residentId),
    onMutate: (residentId) => {
      markTargetPending(residentId, 'mark-registered');
    },
    onSuccess: (response) => {
      applySuccess(
        response.data,
        'Đã cập nhật trạng thái hoàn tất khai báo tạm trú Công an (CT01).',
      );
    },
    onError: (err) => handleFailure(err, 'modal'),
    onSettled: (_data, _err, residentId) => {
      clearTargetPending(residentId);
    },
  });

  return {
    pendingActionsByTarget,
    isAnyPending:
      addResidentMutation.isPending ||
      removeResidentMutation.isPending ||
      remindCccdMutation.isPending ||
      markRegisteredMutation.isPending,
    addResident: addResidentMutation.mutate,
    removeResident: removeResidentMutation.mutate,
    remindCccd: remindCccdMutation.mutate,
    markRegistered: markRegisteredMutation.mutate,
  };
}

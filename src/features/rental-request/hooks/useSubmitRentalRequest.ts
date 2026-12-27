import { useMutation, useQueryClient } from '@tanstack/react-query';

import { rentalRequestsApi } from '@/features/rental-requests/api/rentalRequestsApi';
import { rentalRequestKeys as liveRentalRequestKeys } from '@/features/rental-requests/hooks/rentalRequestKeys';
import { roommateMatchingKeys } from '@/features/roommate-matching-api/hooks/roommateMatchingKeys';
import { useAuth } from '@/hooks/useAuth';

import type { ContractDurationOption, RentalRequestResponse } from '../types';
import { parseDate } from '../utils/validation';

export interface LiveSubmitRentalRequestPayload {
  roomId: string;
  moveInDate: string;
  contractDuration: ContractDurationOption;
  note?: string;
  roommateGroupId?: string | null;
}

function toIsoDate(dmy: string): string {
  const parsed = parseDate(dmy);
  if (!parsed) return dmy.trim();
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function durationToMonths(option: ContractDurationOption): number | undefined {
  if (option === '6_months') return 6;
  if (option === '12_months') return 12;
  return undefined;
}

export function useSubmitRentalRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation<RentalRequestResponse, Error, LiveSubmitRentalRequestPayload>({
    mutationFn: async (payload) => {
      const durationMonths = durationToMonths(payload.contractDuration);
      const created = await rentalRequestsApi.create({
        roomId: payload.roomId,
        desiredMoveInDate: toIsoDate(payload.moveInDate),
        ...(durationMonths !== undefined ? { durationMonths } : {}),
        ...(payload.note?.trim() ? { message: payload.note.trim() } : {}),
        ...(payload.roommateGroupId ? { roommateGroupId: payload.roommateGroupId } : {}),
      });
      return {
        id: created.rentalRequestId,
        roomId: payload.roomId,
        status: created.status,
        createdAt: created.createdAt,
        message: 'Đã gửi yêu cầu thuê phòng thành công.',
      };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: liveRentalRequestKeys.lists(userId),
      });
      void queryClient.invalidateQueries({
        queryKey: roommateMatchingKeys.myGroup(userId),
      });
    },
  });
}

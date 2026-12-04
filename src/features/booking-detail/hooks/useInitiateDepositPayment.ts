import { useMutation, useQueryClient } from '@tanstack/react-query';

import { bookingDetailApi } from '../api/bookingDetailApi';
import { bookingDetailKeys } from './bookingDetailKeys';
import type {
  BookingDetailData,
  InitiateDepositPayload,
  InitiateDepositResponse,
} from '../types';

export function useInitiateDepositPayment(routeRoomId?: string) {
  const queryClient = useQueryClient();

  return useMutation<InitiateDepositResponse, Error, InitiateDepositPayload>({
    mutationKey: bookingDetailKeys.mutations.initiatePayment(),
    mutationFn: (payload: InitiateDepositPayload) =>
      bookingDetailApi.initiateDepositPayment(payload),
    onSuccess: (response, variables) => {
      const targetRoomIds = Array.from(
        new Set([variables.roomId, routeRoomId].filter((id): id is string => Boolean(id)))
      );
      for (const targetRoomId of targetRoomIds) {
        queryClient.setQueryData<BookingDetailData>(
          bookingDetailKeys.detail(targetRoomId),
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              deposit: {
                ...prev.deposit,
                status: response.status,
                statusLabel: response.statusLabel,
                transactionCode: response.transactionCode,
                recordedAtLabel: response.recordedAtLabel,
              },
            };
          }
        );
      }
    },
  });
}

export default useInitiateDepositPayment;

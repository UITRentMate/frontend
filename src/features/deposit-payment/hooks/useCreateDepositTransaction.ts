import { useMutation, useQueryClient } from '@tanstack/react-query';

import { depositPaymentApi } from '../api/depositPaymentApi';
import { depositPaymentKeys } from './depositPaymentKeys';
import type {
  CreateDepositTransactionPayload,
  CreateDepositTransactionResponse,
} from '../types';

export function useCreateDepositTransaction(routeRoomId?: string) {
  const queryClient = useQueryClient();

  return useMutation<CreateDepositTransactionResponse, Error, CreateDepositTransactionPayload>({
    mutationKey: depositPaymentKeys.mutations.createTransaction(),
    mutationFn: (payload: CreateDepositTransactionPayload) =>
      depositPaymentApi.createDepositTransaction(payload),
    onSuccess: (_, variables) => {
      const targetRoomIds = Array.from(
        new Set([variables.roomId, routeRoomId].filter((id): id is string => Boolean(id)))
      );
      for (const targetRoomId of targetRoomIds) {
        void queryClient.invalidateQueries({
          queryKey: depositPaymentKeys.detail(targetRoomId),
        });
      }
    },
  });
}

export default useCreateDepositTransaction;

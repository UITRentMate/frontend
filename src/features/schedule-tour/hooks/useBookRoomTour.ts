import { useMutation, useQueryClient } from '@tanstack/react-query';

import { viewingAppointmentsApi } from '@/features/viewing-appointments/api/viewingAppointmentsApi';
import { viewingAppointmentKeys } from '@/features/viewing-appointments/hooks/viewingAppointmentKeys';
import { useAuth } from '@/hooks/useAuth';

import type { BookTourResponse } from '../types';

export interface LiveBookTourPayload {
  roomId: string;
  proposedSlots: string[];
  contactPhone?: string;
  note?: string;
}

export function useBookRoomTour() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation<BookTourResponse, Error, LiveBookTourPayload>({
    mutationFn: async (payload: LiveBookTourPayload) => {
      const result = await viewingAppointmentsApi.create({
        roomId: payload.roomId,
        proposedSlots: payload.proposedSlots,
        ...(payload.contactPhone?.trim() ? { contactPhone: payload.contactPhone.trim() } : {}),
        ...(payload.note?.trim() ? { note: payload.note.trim() } : {}),
      });
      return {
        bookingId: result.appointmentId,
        bookingCode: result.appointmentId.slice(0, 8).toUpperCase(),
        status: 'PENDING_CONFIRMATION',
        message: 'Đã gửi yêu cầu đặt lịch xem phòng. Vui lòng chờ chủ trọ xác nhận khung giờ.',
        createdAt: new Date().toISOString(),
      };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export default useBookRoomTour;

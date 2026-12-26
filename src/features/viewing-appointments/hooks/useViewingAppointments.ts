import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { isValidUuid } from '@/utils/contractValidators';

import { viewingAppointmentsApi } from '../api/viewingAppointmentsApi';
import type {
  CancelViewingAppointmentRequest,
  ConfirmViewingAppointmentRequest,
  CreateExternalViewingAppointmentRequest,
  CreateViewingAppointmentRequest,
  RejectViewingAppointmentRequest,
  RescheduleViewingAppointmentRequest,
  ViewingAppointmentsQueryParams,
} from '../types';
import { viewingAppointmentKeys } from './viewingAppointmentKeys';

export function useViewingAppointments(params?: ViewingAppointmentsQueryParams) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useQuery({
    queryKey: viewingAppointmentKeys.list(userId, params),
    queryFn: ({ signal }) => viewingAppointmentsApi.list(params, signal),
    enabled: user?.role === 'tenant' || user?.role === 'landlord',
    staleTime: 30_000,
  });
}

export function useViewingAppointmentDetail(appointmentId: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const trimmed = appointmentId.trim();

  return useQuery({
    queryKey: viewingAppointmentKeys.detail(userId, trimmed),
    queryFn: ({ signal }) => viewingAppointmentsApi.getDetail(trimmed, signal),
    enabled:
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      isValidUuid(trimmed),
    staleTime: 30_000,
  });
}

export function useCreateViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: CreateViewingAppointmentRequest) =>
      viewingAppointmentsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export function useCreateExternalViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (payload: CreateExternalViewingAppointmentRequest) =>
      viewingAppointmentsApi.createExternal(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export function useRescheduleViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      appointmentId,
      payload,
    }: {
      appointmentId: string;
      payload: RescheduleViewingAppointmentRequest;
    }) => viewingAppointmentsApi.reschedule(appointmentId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.detail(userId, variables.appointmentId),
      });
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export function useCompleteViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: (appointmentId: string) =>
      viewingAppointmentsApi.complete(appointmentId),
    onSuccess: (_, appointmentId) => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.detail(userId, appointmentId),
      });
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export function useConfirmViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      appointmentId,
      payload,
    }: {
      appointmentId: string;
      payload: ConfirmViewingAppointmentRequest;
    }) => viewingAppointmentsApi.confirm(appointmentId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.detail(userId, variables.appointmentId),
      });
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export function useRejectViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      appointmentId,
      payload,
    }: {
      appointmentId: string;
      payload: RejectViewingAppointmentRequest;
    }) => viewingAppointmentsApi.reject(appointmentId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.detail(userId, variables.appointmentId),
      });
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

export function useCancelViewingAppointment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  return useMutation({
    mutationFn: ({
      appointmentId,
      payload,
    }: {
      appointmentId: string;
      payload: CancelViewingAppointmentRequest;
    }) => viewingAppointmentsApi.cancel(appointmentId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.detail(userId, variables.appointmentId),
      });
      void queryClient.invalidateQueries({
        queryKey: viewingAppointmentKeys.lists(userId),
      });
    },
  });
}

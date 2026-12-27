import type { ViewingAppointmentsQueryParams } from '../types';

export const viewingAppointmentKeys = {
  all: ['viewing-appointments'] as const,
  user: (userId: string) => [...viewingAppointmentKeys.all, userId] as const,
  lists: (userId: string) =>
    [...viewingAppointmentKeys.user(userId), 'list'] as const,
  list: (userId: string, params?: ViewingAppointmentsQueryParams) =>
    [...viewingAppointmentKeys.lists(userId), params ?? {}] as const,
  detail: (userId: string, appointmentId: string) =>
    [...viewingAppointmentKeys.user(userId), 'detail', appointmentId] as const,
};

export type ViewingAppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type ViewingAppointmentSource = 'INTERNAL' | 'EXTERNAL';

export interface ViewingSlotDTO {
  id: string;
  startAt: string;
}

export interface CreateViewingAppointmentRequest {
  roomId: string;
  proposedSlots: string[];
  contactPhone?: string;
  note?: string;
}

export interface CreateExternalViewingAppointmentRequest {
  roomId: string;
  guestName: string;
  contactPhone: string;
  slotStartAt: string;
  note?: string;
}

export interface CreateExternalViewingAppointmentResponse {
  appointmentId: string;
  status: 'CONFIRMED';
  source: 'EXTERNAL';
  guestName: string;
  contactPhone: string;
  selectedSlot: ViewingSlotDTO;
}

export interface RescheduleViewingAppointmentRequest {
  slotStartAt: string;
  note?: string | null;
}

export interface RescheduleViewingAppointmentResponse {
  appointmentId: string;
  status: 'CONFIRMED';
  selectedSlot: ViewingSlotDTO;
  note: string | null;
}

export interface CompleteViewingAppointmentResponse {
  appointmentId: string;
  status: 'COMPLETED';
}

export interface CreateViewingAppointmentResponse {
  appointmentId: string;
  status: 'PENDING';
}

export interface ViewingAppointmentsQueryParams {
  status?: ViewingAppointmentStatus;
  roomId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
}

export interface ViewingAppointmentRoomDTO {
  id: string;
  roomCode: string;
  property?: {
    id: string;
    name: string;
    address?: string;
  };
}

export interface ViewingAppointmentTenantDTO {
  id: string;
  fullName: string;
}

export interface ViewingAppointmentListItemDTO {
  appointmentId: string;
  roomId: string;
  tenantId?: string | null;
  source?: ViewingAppointmentSource;
  guestName?: string | null;
  status: ViewingAppointmentStatus;
  contactPhone?: string | null;
  note?: string | null;
  rejectionReason?: string | null;
  cancellationReason?: string | null;
  proposedSlots: ViewingSlotDTO[];
  selectedSlot?: ViewingSlotDTO | null;
  room?: ViewingAppointmentRoomDTO;
  tenant?: ViewingAppointmentTenantDTO | null;
  createdAt: string;
}

export interface ViewingAppointmentListResponse {
  items: ViewingAppointmentListItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ViewingAppointmentDetailResponse {
  appointmentId: string;
  roomId: string;
  tenantId: string | null;
  source?: ViewingAppointmentSource;
  guestName?: string | null;
  status: ViewingAppointmentStatus;
  contactPhone?: string | null;
  note?: string | null;
  rejectionReason?: string | null;
  cancellationReason?: string | null;
  proposedSlots: ViewingSlotDTO[];
  selectedSlot?: ViewingSlotDTO | null;
  room?: ViewingAppointmentRoomDTO;
  tenant?: ViewingAppointmentTenantDTO | null;
  createdAt: string;
}

export interface ConfirmViewingAppointmentRequest {
  selectedSlotId: string;
}

export interface ConfirmViewingAppointmentResponse {
  appointmentId: string;
  status: 'CONFIRMED';
  selectedSlot: ViewingSlotDTO;
}

export interface RejectViewingAppointmentRequest {
  reason: string;
}

export interface RejectViewingAppointmentResponse {
  appointmentId: string;
  status: 'REJECTED';
  rejectionReason: string;
}

export interface CancelViewingAppointmentRequest {
  reason: string;
}

export interface CancelViewingAppointmentResponse {
  appointmentId: string;
  status: 'CANCELLED';
  cancellationReason: string;
}

import type {
  ViewingAppointmentListItemDTO,
  ViewingAppointmentStatus,
} from '@/features/viewing-appointments/types';
import type { RentalRequestStatus } from '@/features/rental-requests/types';

export type MyRequestsTab = 'viewings' | 'rentals';

export interface MyRequestsPageProps {
  defaultTab?: MyRequestsTab;
}

export interface StatusBadgeMeta {
  label: string;
  className: string;
}

export interface ViewingHistoryTabProps {
  highlightId?: string;
}

export interface RentalHistoryTabProps {
  highlightId?: string;
}

export interface CancelViewingModalProps {
  appointment: ViewingAppointmentListItemDTO;
  isSubmitting: boolean;
  errorMessage: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export type ViewingFilterStatus = ViewingAppointmentStatus | 'ALL';
export type RentalFilterStatus = RentalRequestStatus | 'ALL';

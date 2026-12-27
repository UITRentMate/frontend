import type { ContractLifecycleStatus } from '@/features/contracts-deposits/types';

export type AppointmentsTab = 'requests' | 'appointments';

export type AppointmentViewMode = 'list' | 'week';

export type AppointmentFilterStatus =
  | 'all'
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export type AppointmentSource = 'all' | 'app' | 'external';

export type RentalRequestStatus = 'pending' | 'approved' | 'rejected';

export type DepositPaymentStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'cancelled'
  | 'contract_activated';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'rejected' | 'cancelled';

export interface RoomOption {
  id: string;
  label: string;
}

export type AvatarTone = 'brand' | 'indigo' | 'eco';

export interface ProposedSlot {
  id: string;
  label: string;
  time24: string;
  dayIndex: number;
  recommended?: boolean;
  note?: string;
}

export interface RequestAttachment {
  id: string;
  type: 'student_card' | 'cccd';
  label: string;
  verifiedAt: string;
  code: string;
}

export interface RentalRequestItem {
  id: string;
  roomId?: string;
  roomCode: string;
  floorLabel: string;
  roomStatusLabel: string;
  monthlyRent: number;
  submittedAgo: string;
  applicantName: string;
  initials: string;
  verifiedCccd: boolean;
  phone: string;
  occupation: string;
  reliabilityScore?: number | null;
  occupantsCount?: number | null;
  occupantsNote: string;
  expectedMoveIn: string;
  leaseTermMonths: number;
  note: string;
  status: RentalRequestStatus;
  rejectionReason?: string;
  attachments: RequestAttachment[];
}

export interface DepositHoldItem {
  id: string;
  requestId?: string;
  roomId?: string;
  contractStatus?: ContractLifecycleStatus;
  hasHandoverRecord?: boolean;
  pendingReceiptId?: string;
  pendingReceiptAmount?: number;
  roomCode: string;
  floorDetail: string;
  tenantName: string;
  phone: string;
  depositAmount: number;
  monthlyRent: number;
  remainingHours: number;
  remainingMinutes: number;
  progressPercent: number;
  approvedAtLabel: string;
  expiresAtLabel: string;
  paymentGatewayNote: string;
  paymentStatus: DepositPaymentStatus;
  reminderCount: number;
  lastRemindedAt?: string;
  cancelReason?: string;
}

export interface ViewingAppointmentItem {
  id: string;
  roomId?: string;
  roomCode: string;
  floorLabel: string;
  monthlyRent: number;
  createdAgo: string;
  guestName: string;
  initials: string;
  avatarTone: AvatarTone;
  verified: boolean;
  phone: string;
  guestRole: string;
  source: 'app' | 'external';
  sourceLabel: string;
  proposedSlots?: ProposedSlot[];
  selectedSlotId?: string;
  preferredTimeLabel?: string;
  scheduledTimeLabel: string;
  scheduledDateIso: string;
  dayIndex: number;
  countdownLabel?: string;
  note?: string;
  infoNote?: string;
  roomReadyNote?: string;
  status: AppointmentStatus;
  cancelReason?: string;
}

export type TimelineMilestoneStatus = 'done' | 'upcoming' | 'confirmed' | 'pending';

export interface TimelineMilestone {
  id: string;
  appointmentId?: string;
  timeLabel: string;
  status: TimelineMilestoneStatus;
  statusLabel: string;
  title: string;
  description: string;
}

export interface FunnelLogItem {
  id: string;
  timestamp: string;
  category: 'request' | 'deposit' | 'appointment';
  title: string;
  detail: string;
}

export interface LandlordAppointmentsOverview {
  propertyName: string;
  rooms: string[];
  todayDateIso?: string;
  todayDateLabel: string;
  weeklyCompletedCount: number;
  rentalRequests: RentalRequestItem[];
  depositHolds: DepositHoldItem[];
  appointments: ViewingAppointmentItem[];
  timeline: TimelineMilestone[];
  funnelLogs: FunnelLogItem[];
}

export type LandlordMutationAction =
  | 'approve-request'
  | 'reject-request'
  | 'send-deposit-reminder'
  | 'confirm-deposit-payment'
  | 'reject-deposit-receipt'
  | 'cancel-deposit-hold'
  | 'activate-contract'
  | 'create-external-appointment'
  | 'confirm-appointment'
  | 'reschedule-appointment'
  | 'complete-appointment'
  | 'cancel-appointment';

export interface WeeklyDayColumn {
  dayIndex: number;
  label: string;
  dateLabel: string;
  dateIso: string;
}

export interface WeeklyScheduleMeta {
  weekRangeLabel: string;
  todayDayIndex: number;
  columns: WeeklyDayColumn[];
}

export interface CreateExternalAppointmentInput {
  guestName: string;
  phone: string;
  roomCode: string;
  roomId?: string;
  scheduledDateIso: string;
  scheduledTime24: string;
  note: string;
}

export interface ConfirmAppointmentInput {
  appointmentId: string;
  slotId?: string;
}

export interface RescheduleAppointmentInput {
  appointmentId: string;
  scheduledDateIso: string;
  scheduledTime24: string;
  note?: string;
}

export interface RejectActionInput {
  targetId: string;
  reason: string;
}

export interface RejectModalTarget {
  kind: 'request' | 'appointment' | 'deposit' | 'receipt';
  id: string;
  title: string;
  subtitle: string;
  status?: AppointmentStatus;
}

export interface RescheduleModalTarget {
  appointmentId: string;
  guestName: string;
  roomCode: string;
  currentDateIso: string;
  currentTime24: string;
}

export interface ExternalAppointmentFormErrors {
  guestName?: string;
  phone?: string;
  roomCode?: string;
  scheduledDateIso?: string;
  scheduledTime24?: string;
}

export interface RescheduleFormErrors {
  scheduledDateIso?: string;
  scheduledTime24?: string;
}

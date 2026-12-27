import type {
  AppointmentFilterStatus,
  AppointmentSource,
  AppointmentViewMode,
  AppointmentsTab,
  CreateExternalAppointmentInput,
  DepositHoldItem,
  FunnelLogItem,
  LandlordMutationAction,
  RejectModalTarget,
  RentalRequestItem,
  RescheduleModalTarget,
  RoomOption,
  TimelineMilestone,
  ViewingAppointmentItem,
} from './models';

export interface AppointmentsHeroBannerProps {
  onOpenFunnelHistory: () => void;
  onOpenCreateExternal: () => void;
}

export interface AppointmentsKpiStripProps {
  pendingAppointmentsCount: number;
  pendingRequestsCount: number;
  awaitingDepositCount: number;
  weeklyCompletedCount: number;
  onSelectAppointmentsTab: () => void;
  onSelectRequestsTab: () => void;
  onSelectCompletedTours: () => void;
}

export interface AppointmentsSegmentedToolbarProps {
  activeTab: AppointmentsTab;
  requestsBadgeCount: number;
  appointmentsBadgeCount: number;
  searchQuery: string;
  roomFilter: string;
  rooms: string[];
  roomOptions?: RoomOption[];
  propertyName: string;
  showAdvancedFilters: boolean;
  verifiedOnly: boolean;
  verifiedFilterAvailable?: boolean;
  sourceFilter: AppointmentSource;
  showClosedHistory: boolean;
  onTabChange: (tab: AppointmentsTab) => void;
  onSearchChange: (value: string) => void;
  onRoomFilterChange: (room: string) => void;
  onToggleAdvancedFilters: () => void;
  onVerifiedOnlyChange: (checked: boolean) => void;
  onSourceFilterChange: (source: AppointmentSource) => void;
  onToggleClosedHistory: () => void;
  onResetFilters: () => void;
}

export interface RentalRequestsTabProps {
  requests: RentalRequestItem[];
  depositHolds: DepositHoldItem[];
  showClosedHistory: boolean;
  pendingActionsByTarget: Record<string, LandlordMutationAction>;
  onApproveRequest: (requestId: string) => void;
  onOpenRejectRequest: (request: RentalRequestItem) => void;
  onMessageApplicant: (name: string) => void;
  onOpenAttachments: (request: RentalRequestItem) => void;
  onSendDepositReminder: (holdId: string) => void;
  onConfirmDepositPayment: (holdId: string) => void;
  onOpenRejectReceipt?: (hold: DepositHoldItem) => void;
  onOpenCancelDeposit: (hold: DepositHoldItem) => void;
  onActivateContract: (holdId: string) => void;
  onClearFilters: () => void;
}

export interface RentalRequestCardProps {
  request: RentalRequestItem;
  isPending: boolean;
  isApproving: boolean;
  onApprove: (requestId: string) => void;
  onOpenReject: (request: RentalRequestItem) => void;
  onMessageApplicant: (name: string) => void;
  onOpenAttachments: (request: RentalRequestItem) => void;
}

export interface DepositHoldCardProps {
  hold: DepositHoldItem;
  isPending: boolean;
  isActivating: boolean;
  isReminding?: boolean;
  onSendReminder: (holdId: string) => void;
  onConfirmPayment: (holdId: string) => void;
  onOpenRejectReceipt?: (hold: DepositHoldItem) => void;
  onOpenCancelHold: (hold: DepositHoldItem) => void;
  onActivateContract: (holdId: string) => void;
}

export interface ViewingAppointmentsTabProps {
  appointments: ViewingAppointmentItem[];
  allAppointmentsCount: number;
  pendingCount: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  statusFilter: AppointmentFilterStatus;
  viewMode: AppointmentViewMode;
  selectedSlots: Record<string, string>;
  timeline: TimelineMilestone[];
  todayDateLabel: string;
  todayDateIso?: string;
  pendingActionsByTarget: Record<string, LandlordMutationAction>;
  onStatusFilterChange: (status: AppointmentFilterStatus) => void;
  onViewModeChange: (mode: AppointmentViewMode) => void;
  onSelectSlot: (appointmentId: string, slotId: string) => void;
  onConfirmAppointment: (appointmentId: string, slotId?: string) => void;
  onOpenReschedule: (appointment: ViewingAppointmentItem) => void;
  onOpenCancelAppointment: (appointment: ViewingAppointmentItem) => void;
  onCompleteAppointment: (appointmentId: string) => void;
  onMessageGuest: (name: string) => void;
  onClearFilters: () => void;
}

export interface PendingAppointmentCardProps {
  appointment: ViewingAppointmentItem;
  selectedSlotId?: string;
  isPending: boolean;
  isConfirming: boolean;
  onSelectSlot: (appointmentId: string, slotId: string) => void;
  onConfirm: (appointmentId: string, slotId?: string) => void;
  onOpenReschedule: (appointment: ViewingAppointmentItem) => void;
  onOpenCancel: (appointment: ViewingAppointmentItem) => void;
}

export interface ConfirmedAppointmentCardProps {
  appointment: ViewingAppointmentItem;
  isPending: boolean;
  isCompleting: boolean;
  onComplete: (appointmentId: string) => void;
  onMessageGuest: (name: string) => void;
  onOpenReschedule: (appointment: ViewingAppointmentItem) => void;
  onOpenCancel: (appointment: ViewingAppointmentItem) => void;
}

export interface TodayTimelinePanelProps {
  todayDateLabel: string;
  milestones: TimelineMilestone[];
}

export interface WeeklyScheduleViewProps {
  appointments: ViewingAppointmentItem[];
  referenceDateIso?: string;
  onOpenReschedule: (appointment: ViewingAppointmentItem) => void;
}

export interface CreateExternalAppointmentModalProps {
  isOpen: boolean;
  rooms: string[];
  roomOptions?: RoomOption[];
  defaultDateIso: string;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (values: CreateExternalAppointmentInput) => void;
}

export interface RescheduleAppointmentModalProps {
  target: RescheduleModalTarget | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (appointmentId: string, scheduledDateIso: string, scheduledTime24: string, note: string) => void;
}

export interface RejectActionModalProps {
  target: RejectModalTarget | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (target: RejectModalTarget, reason: string) => void;
}

export interface FunnelHistoryModalProps {
  isOpen: boolean;
  logs: FunnelLogItem[];
  onClose: () => void;
}

export interface AttachmentsPreviewModalProps {
  request: RentalRequestItem | null;
  onClose: () => void;
}

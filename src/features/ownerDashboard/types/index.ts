import type { ReactNode } from 'react';

export type LandlordOccupancyStatus = 'VACANT' | 'HELD' | 'RENTED' | 'MAINTENANCE';

export interface LandlordDashboardAppliedFilters {
  propertyId: string | null;
  billingMonth: string;
  todayDate: string;
  timezone: 'Asia/Ho_Chi_Minh';
}

export interface LandlordDashboardPropertySummary {
  id: string;
  name: string;
  totalRooms: number;
}

export interface LandlordDashboardRoomCounts {
  vacant: number;
  held: number;
  rented: number;
  maintenance: number;
  adminLocked: number;
  total: number;
  occupancyRate: number;
}

export interface LandlordDashboardRevenue {
  billingMonth: string;
  monthlyRevenue: number;
  receivedRevenue: number;
  remainingRevenue: number;
}

export interface LandlordDashboardUtilityProgress {
  billingMonth: string;
  recordedCount: number;
  totalActiveContracts: number;
}

export interface LandlordDashboardPriorityTasks {
  pendingViewingAppointmentsCount: number;
  pendingRentalRequestsCount: number;
  openRepairTicketsCount: number;
  urgentRepairTicketsCount: number;
  overdueInvoicesCount: number;
}

export interface LandlordDepositPreviewDTO {
  id: string;
  contractId: string;
  roomCode: string;
  tenantName: string;
  amount: number;
  proofUrl: string;
  submittedAt: string;
}

export interface LandlordPaymentProofPreviewDTO {
  id: string;
  invoiceId: string;
  roomCode: string;
  tenantName: string;
  amountReported: number;
  proofUrl: string;
  submittedAt: string;
}

export interface LandlordDashboardPendingReceipts {
  depositCount: number;
  paymentProofCount: number;
  totalCount: number;
  deposits: readonly LandlordDepositPreviewDTO[];
  paymentProofs: readonly LandlordPaymentProofPreviewDTO[];
}

export interface LandlordTodayAppointmentDTO {
  id: string;
  roomId: string;
  roomCode: string;
  source: string;
  status: string;
  scheduledSlotId: string | null;
  scheduledAt: string;
  contactName: string;
  contactPhone: string;
}

export interface LandlordRoomPreviewDTO {
  id: string;
  roomCode: string;
  floor: number | null;
  occupancyStatus: string;
  adminLocked: boolean;
  monthlyRent: number;
}

export interface LandlordPropertyPreviewDTO {
  id: string;
  name: string;
  totalRooms: number;
  rooms: readonly LandlordRoomPreviewDTO[];
}

export interface LandlordDashboardData {
  appliedFilters: LandlordDashboardAppliedFilters;
  properties: readonly LandlordDashboardPropertySummary[];
  roomCounts: LandlordDashboardRoomCounts;
  activeContractsCount: number;
  revenue: LandlordDashboardRevenue;
  utilityProgress: LandlordDashboardUtilityProgress;
  priorityTasks: LandlordDashboardPriorityTasks;
  pendingReceipts: LandlordDashboardPendingReceipts;
  todayAppointments: readonly LandlordTodayAppointmentDTO[];
  propertyPreview: LandlordPropertyPreviewDTO | null;
  generatedAt: string;
}

export interface PendingReceiptRow {
  kind: 'DEPOSIT' | 'PAYMENT_PROOF';
  id: string;
  parentId: string;
  roomCode: string;
  tenantName: string;
  amount: number;
  safeProofUrl: string | null;
  submittedAt: string;
}

export interface DashboardPriorityTaskItem {
  id: 'pending-appointments' | 'rental-requests' | 'open-repairs' | 'overdue-invoices';
  count: number;
  label: string;
  subtitle?: string;
  tone: 'warning' | 'success' | 'danger';
  actionLabel: string;
  to: string;
}

export interface RoomStatusBadgeInfo {
  key: LandlordOccupancyStatus;
  label: string;
  className: string;
  tileClassName: string;
}

export interface FormattedVietnamTime {
  time: string;
  period: 'AM' | 'PM';
  full: string;
}

export interface RescheduleDialogInput {
  id: string;
  slotStartAt: string;
  note?: string;
}

export interface ConfirmAppointmentInput {
  id: string;
  selectedSlotId: string;
}

export interface MetricProgressProps {
  label: string;
  value: number;
  fillClassName: string;
  remainderClassName?: string;
}

export interface DashboardHeaderProps {
  date?: string;
  billingMonth?: string;
  utilityProgress?: LandlordDashboardUtilityProgress;
}

export interface PriorityTasksProps {
  tasks: LandlordDashboardPriorityTasks;
}

export interface DashboardCardsProps {
  roomCounts: LandlordDashboardRoomCounts;
  revenue: LandlordDashboardRevenue;
  utilityProgress: LandlordDashboardUtilityProgress;
  propertyLabel: string;
}

export interface OwnerChromeProps {
  onMenuToggle?: () => void;
  onNavigate?: () => void;
}

export type DashboardDialogSelection =
  | { type: 'reschedule'; id: string }
  | { type: 'reconcile'; kind: 'DEPOSIT' | 'PAYMENT_PROOF'; id: string }
  | { type: 'room'; code: string };

export interface SummarySectionsProps {
  todayAppointments: readonly LandlordTodayAppointmentDTO[];
  pendingReceipts: LandlordDashboardPendingReceipts;
  propertyPreview: LandlordPropertyPreviewDTO | null;
  isPending: boolean;
  onConfirmAppointment: (input: ConfirmAppointmentInput) => void;
  onRescheduleAppointment: (id: string) => void;
  onReconcileReceipt: (kind: 'DEPOSIT' | 'PAYMENT_PROOF', id: string) => void;
  onSelectRoom: (code: string) => void;
}

export interface DashboardWorkspaceProps {
  data: LandlordDashboardData;
}

export interface DashboardDialogShellProps {
  title: string;
  description?: string;
  fallbackFocusId?: string;
  isPending: boolean;
  onClose: () => void;
  children: ReactNode;
}

export interface DashboardDialogsProps {
  selection: DashboardDialogSelection;
  data: LandlordDashboardData;
  isPending: boolean;
  onClose: () => void;
  onRescheduleAppointment: (input: RescheduleDialogInput) => Promise<void>;
  onConfirmDepositReceipt: (receiptId: string) => Promise<void>;
  onConfirmPaymentProof: (proofId: string) => Promise<void>;
}

export interface DashboardFeedback {
  message: string;
  tone: 'success' | 'error';
}

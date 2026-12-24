import type {
  AddSurchargeInput,
  BatchInvoiceDraftItem,
  InvoiceTabFilter,
  LandlordPeriodicInvoice,
  LandlordUtilitiesInvoicesOverview,
  MeterFloorTab,
  RecordPartialPaymentInput,
  RejectTransferInput,
  RoomMeterReadingRow,
  UtilitiesMutationAction,
} from './models';

export interface InvoicesDashboardViewProps {
  overview: LandlordUtilitiesInvoicesOverview;
  invoices: LandlordPeriodicInvoice[];
  allFilteredCount: number;
  tabCounts: Record<InvoiceTabFilter, number>;
  activeTab: InvoiceTabFilter;
  periodFilter: string;
  floorFilter: string;
  searchQuery: string;
  currentPage: number;
  pageSize: number;
  selectedInvoiceIds: string[];
  pendingActionsByTarget: Record<string, UtilitiesMutationAction>;
  onTabChange: (tab: InvoiceTabFilter) => void;
  onPeriodChange: (period: string) => void;
  onFloorChange: (floor: string) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onToggleSelectInvoice: (invoiceId: string) => void;
  onToggleSelectAllVisible: () => void;
  onClearSelection: () => void;
  onOpenMeterReadings: () => void;
  onOpenBatchIssue: () => void;
  onOpenDetail: (invoiceId: string) => void;
  onApprovePayment: (invoiceId: string) => void;
  onBatchApproveSelected: () => void;
  onSendReminder: (invoiceId: string) => void;
}

export interface BatchIssueInvoicesViewProps {
  overview: LandlordUtilitiesInvoicesOverview;
  queue: BatchInvoiceDraftItem[];
  selectedRoomCodes: string[];
  currentPage: number;
  pageSize: number;
  isPending: boolean;
  onBackToDashboard: () => void;
  onOpenMeterReadings: () => void;
  onToggleRoom: (roomCode: string) => void;
  onToggleSelectAllRooms: () => void;
  onPageChange: (page: number) => void;
  onOpenSurchargeModal: (roomCode?: string) => void;
  onPreviewRoomInvoice: (roomCode: string) => void;
  onSaveDraft: () => void;
  onConfirmIssue: () => void;
}

export interface InvoiceDetailViewProps {
  invoice: LandlordPeriodicInvoice;
  landlordBankAccount: LandlordUtilitiesInvoicesOverview['landlordBankAccount'];
  isPending: boolean;
  modalError: string;
  onBackToDashboard: () => void;
  onOpenAdjustModal: () => void;
  onSendMessageToTenant: (invoiceId: string) => void;
  onApproveFull: (invoiceId: string) => void;
  onRejectTransfer: (input: RejectTransferInput) => void;
  onRecordPartial: (input: RecordPartialPaymentInput) => void;
}

export interface MeterReadingsBatchViewProps {
  overview: LandlordUtilitiesInvoicesOverview;
  draftReadings: RoomMeterReadingRow[];
  activeFloorTab: MeterFloorTab;
  searchQuery: string;
  onlyIncomplete: boolean;
  isPending: boolean;
  onBackToDashboard: () => void;
  onFloorTabChange: (tab: MeterFloorTab) => void;
  onSearchChange: (value: string) => void;
  onOnlyIncompleteChange: (checked: boolean) => void;
  onUpdateElectricNew: (roomCode: string, value: number | null) => void;
  onUpdateWaterNew: (roomCode: string, value: number | null) => void;
  onUploadMeterPhoto: (roomCode: string, dataUrl: string) => void;
  onRunBatchOcr: () => void;
  onSaveDraft: () => void;
  onFinalizeAll: () => void;
}

export interface AddSurchargeModalProps {
  isOpen: boolean;
  initialRoomCode?: string;
  rooms: RoomMeterReadingRow[];
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (input: AddSurchargeInput) => void;
}

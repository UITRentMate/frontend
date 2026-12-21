import type {
  BatchDebtReminderInput,
  DebtLedgerRecord,
  DebtSortOption,
  DebtTabFilter,
  LandlordDebtLedgerOverview,
  LiquidateBadDebtInput,
  RecordDebtPaymentInput,
  SendDebtReminderInput,
  UpdateLiquidationEvidenceInput,
  WaivePenaltyInput,
} from './models';

export interface DebtLedgerDashboardViewProps {
  overview: LandlordDebtLedgerOverview;
  records: DebtLedgerRecord[];
  activeTab: DebtTabFilter;
  searchQuery: string;
  sortBy: DebtSortOption;
  selectedIds: string[];
  tabCounts: Record<DebtTabFilter, number>;
  isPendingBatchRemind: boolean;
  pendingRecordId: string | null;
  onChangeTab: (tab: DebtTabFilter) => void;
  onChangeSearch: (value: string) => void;
  onChangeSort: (sort: DebtSortOption) => void;
  onResetFilters: () => void;
  onToggleSelect: (recordId: string) => void;
  onToggleSelectAll: () => void;
  onExportExcel: () => void;
  onBatchRemind: (input: BatchDebtReminderInput) => void;
  onSendReminder: (input: SendDebtReminderInput) => void;
  onOpenDetailDrawer: (recordId: string) => void;
  onOpenInstallmentHistory: (recordId: string) => void;
  onOpenCollectPayment: (recordId: string) => void;
  onOpenBadDebtLiquidation: (recordId: string) => void;
}

export interface OverdueDebtDrawerProps {
  record: DebtLedgerRecord | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSendReminder: (input: SendDebtReminderInput) => void;
  onWaivePenalty: (input: WaivePenaltyInput) => void;
  onOpenCollectPayment: (recordId: string) => void;
  onOpenBadDebtLiquidation: (recordId: string) => void;
}

export interface InstallmentHistoryViewProps {
  record: DebtLedgerRecord;
  isPending: boolean;
  onBackToDashboard: () => void;
  onOpenCollectPayment: (recordId: string) => void;
  onSendReceiptToApp: (recordId: string, receiptId: string) => void;
}

export interface CollectPaymentViewProps {
  record: DebtLedgerRecord;
  isPending: boolean;
  localError: string;
  onClearError: () => void;
  onBackToDashboard: () => void;
  onBackToInstallments: (recordId: string) => void;
  onSubmitPayment: (input: RecordDebtPaymentInput) => void;
}

export interface BadDebtLiquidationViewProps {
  record: DebtLedgerRecord;
  isPending: boolean;
  localError: string;
  onClearError: () => void;
  onBackToDashboard: () => void;
  onUpdateEvidencePhoto: (input: UpdateLiquidationEvidenceInput) => void;
  onConfirmLiquidation: (input: LiquidateBadDebtInput) => void;
}

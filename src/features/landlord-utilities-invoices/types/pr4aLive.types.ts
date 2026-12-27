import type {
  EditableInvoiceItemType,
  InvoiceSummaryDTO,
} from '@/features/meters-invoices/types';

export interface LiveInvoiceDetailModalProps {
  invoiceId: string | null;
  onClose: () => void;
  onChanged?: () => void;
}

export interface BatchIssueRoomState {
  contractId: string;
  roomCode: string;
  tenantName: string;
  hasElectric: boolean;
  hasWater: boolean;
  existingDraft: InvoiceSummaryDTO | null;
  lockedInvoice: InvoiceSummaryDTO | null;
  selected: boolean;
  useWaterEstimate: boolean;
}

export interface BatchIssueResultEntry {
  contractId: string;
  roomCode: string;
  ok: boolean;
  message: string;
}

export type AdjustmentTabMode = 'edit-draft' | 'create-adjustment';

export interface DraftItemFormRow {
  key: string;
  itemType: EditableInvoiceItemType;
  description: string;
  quantity: string;
  unitPrice: string;
  reason?: string | null;
  evidenceUrl?: string | null;
}

export interface AdjustmentItemFormRow {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

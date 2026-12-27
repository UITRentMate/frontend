import type { InvoicePaymentProofDTO } from '@/features/invoice-payments-debts/types';

export type MeterType = 'ELECTRICITY' | 'WATER';

export type InvoiceType = 'MONTHLY' | 'ADJUSTMENT' | 'LIQUIDATION';

export type InvoiceStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

export type InvoiceItemType =
  | 'RENT'
  | 'PRORATED_RENT'
  | 'ELECTRICITY'
  | 'WATER'
  | 'WATER_ESTIMATED'
  | 'SERVICE_FEE'
  | 'REPAIR'
  | 'OLD_DEBT'
  | 'DAMAGE'
  | 'PENALTY'
  | 'ADJUSTMENT'
  | 'OTHER';

export type EditableInvoiceItemType = Exclude<InvoiceItemType, 'OLD_DEBT'>;

export interface InvoicePaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface MeterReadingDTO {
  id: string;
  invoiceId: string;
  contractId: string;
  billingMonth?: string | null;
  meterType: MeterType;
  previousValue: number;
  currentValue: number;
  usage: number;
  unitPrice: number;
  photoUrl: string | null;
  recordedById?: string | null;
  recordedAt: string;
}

export interface RecordMeterReadingPayload {
  billingMonth: string;
  meterType: MeterType;
  currentValue: string;
  photo?: File | null;
}

export interface RecordMeterReadingResponse {
  meterReading: MeterReadingDTO;
  invoiceId: string;
  usage: number;
  amount: number;
}

export interface RoomMeterReadingsQueryParams {
  meterType?: MeterType;
  page?: number;
  limit?: number;
}

export interface ListRoomMeterReadingsResponse {
  items: MeterReadingDTO[];
  pagination: InvoicePaginationMeta;
}

export interface PositiveLineItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateMonthlyInvoiceRequest {
  invoiceType: 'MONTHLY';
  billingMonth: string;
  dueAt?: string | null;
  useWaterEstimate?: boolean;
  additionalItems?: PositiveLineItemInput[];
}

export interface CreateAdjustmentInvoiceRequest {
  invoiceType: 'ADJUSTMENT';
  adjustsInvoiceId: string;
  reason: string;
  evidenceUrl?: string | null;
  dueAt?: string | null;
  items: PositiveLineItemInput[];
}

export type CreateInvoiceRequest =
  | CreateMonthlyInvoiceRequest
  | CreateAdjustmentInvoiceRequest;

export interface EditableInvoiceItemInput {
  itemType: EditableInvoiceItemType;
  description: string;
  quantity: number;
  unitPrice: number;
  reason?: string | null;
  evidenceUrl?: string | null;
}

export interface UpdateDraftInvoiceRequest {
  dueAt?: string | null;
  items?: EditableInvoiceItemInput[];
}

export interface IssueInvoiceRequest {
  dueAt?: string;
}

export interface CancelInvoiceRequest {
  cancelledReason: string;
}

export interface InvoiceItemDTO {
  id: string;
  invoiceId: string;
  itemType: InvoiceItemType;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  reason?: string | null;
  evidenceUrl?: string | null;
}

export interface InvoiceDTO {
  id: string;
  contractId: string;
  adjustsInvoiceId?: string | null;
  invoiceType: InvoiceType;
  billingMonth?: string | null;
  status: InvoiceStatus;
  baseAmount: number;
  oldDebt: number;
  totalAmount: number;
  paidAmount: number;
  lateFee: number;
  isWaterEstimated: boolean;
  cancelledReason?: string | null;
  dueAt?: string | null;
  issuedAt?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
  items: InvoiceItemDTO[];
  meterReadings: MeterReadingDTO[];
}

export interface InvoiceSummaryDTO {
  id: string;
  contractId: string;
  adjustsInvoiceId?: string | null;
  invoiceType: InvoiceType;
  billingMonth?: string | null;
  status: InvoiceStatus;
  baseAmount: number;
  oldDebt: number;
  totalAmount: number;
  paidAmount: number;
  lateFee: number;
  remainingAmount: number;
  isWaterEstimated: boolean;
  cancelledReason?: string | null;
  dueAt?: string | null;
  issuedAt?: string | null;
  paidAt?: string | null;
  createdAt: string;
  room?: {
    id: string;
    roomCode: string;
  } | null;
}

export interface InvoiceAdjustmentRefDTO {
  id: string;
  status: InvoiceStatus;
  totalAmount: number;
  createdAt: string;
}

export interface InvoiceDetailDTO extends InvoiceDTO {
  remainingAmount: number;
  paymentProofs: InvoicePaymentProofDTO[];
  adjustmentInvoices: InvoiceAdjustmentRefDTO[];
}

export interface InvoicesListQueryParams {
  contractId?: string;
  roomId?: string;
  status?: InvoiceStatus;
  invoiceType?: InvoiceType;
  billingMonth?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ListInvoicesResponse {
  items: InvoiceSummaryDTO[];
  pagination: InvoicePaginationMeta;
}

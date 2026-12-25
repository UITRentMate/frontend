export type TerminationNoticeStatus =
  | 'PENDING'
  | 'ACKNOWLEDGED'
  | 'COMPLETED'
  | 'CANCELLED';

export type LiquidationStatus =
  | 'PENDING_TENANT_CONFIRMATION'
  | 'DISPUTED'
  | 'AWAITING_PAYMENT'
  | 'AWAITING_REFUND'
  | 'AWAITING_REFUND_CONFIRMATION'
  | 'CONFIRMED'
  | 'UNILATERALLY_LIQUIDATED';

export type LiquidationTargetRoomStatus = 'VACANT' | 'MAINTENANCE';

export type LiquidationDeductionItemType = 'DAMAGE' | 'PENALTY';

export interface TerminationNoticeDTO {
  id: string;
  contractId: string;
  requestedById: string;
  noticeDate: string;
  plannedMoveout: string;
  reason: string | null;
  isShortNotice: boolean;
  status: TerminationNoticeStatus;
  createdAt: string;
}

export interface TerminationNoticesListResponse {
  items: TerminationNoticeDTO[];
}

export interface CreateTerminationNoticePayload {
  plannedMoveout: string;
  reason?: string;
}

export interface LiquidationDeductionInput {
  itemType?: LiquidationDeductionItemType;
  description: string;
  amount: number;
  evidenceUrl: string;
}

export interface LiquidationInputPayload {
  actualMoveout: string;
  finalElectricity: number;
  finalWater: number;
  finalElectricPhotoUrl: string;
  finalWaterPhotoUrl: string;
  targetRoomStatus?: LiquidationTargetRoomStatus;
  deductions?: LiquidationDeductionInput[];
}

export interface LiquidationInvoiceItemDTO {
  id: string;
  itemType: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  reason: string | null;
  evidenceUrl: string | null;
}

export interface LiquidationInvoiceDTO {
  id: string;
  status: string;
  baseAmount: number;
  oldDebt: number;
  totalAmount: number;
  paidAmount: number;
  items: LiquidationInvoiceItemDTO[];
}

export interface LiquidationDTO {
  id: string;
  contractId: string;
  invoiceId: string;
  actualMoveout: string | null;
  depositCredit: number;
  finalBalance: number;
  status: LiquidationStatus;
  targetRoomStatus: LiquidationTargetRoomStatus;
  responseDeadline: string | null;
  inspectionUrl: string | null;
  unilateralReason: string | null;
  refundProofUrl: string | null;
  refundConfirmedAt: string | null;
  disputeReason: string | null;
  disputeEvidenceUrl: string | null;
  finalizedAt: string | null;
  createdAt: string;
  updatedAt: string;
  invoice?: LiquidationInvoiceDTO | null;
}

export interface DisputeLiquidationPayload {
  disputeReason: string;
  disputeEvidenceUrl?: string;
}

export interface UploadRefundProofPayload {
  refundProof: File;
}

export interface UnilateralLiquidationPayload {
  unilateralReason: string;
  targetRoomStatus?: LiquidationTargetRoomStatus;
  inspectionPhoto: File;
}

export interface AdminBadDebtsQueryParams {
  page?: number;
  pageSize?: number;
}

export interface AdminBadDebtItemDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  hasBadDebt: boolean;
  totalOverdueDebt: number;
  overdueInvoicesCount: number;
}

export interface AdminBadDebtsResponse {
  items: AdminBadDebtItemDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

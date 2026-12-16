import type {
  ElectricityMeterComparison,
  InvoiceDetail,
  InvoiceLineItem,
  InvoicePaymentActionState,
  InvoicePaymentProofItem,
  WaterMeterComparison,
} from './invoiceDetail.types';

export interface InvoiceDetailFeatureProps {
  invoiceId: string;
}

export interface InvoiceDetailBreadcrumbHeaderProps {
  invoice: InvoiceDetail;
}

export interface InvoiceGeneralInfoCardProps {
  invoice: InvoiceDetail;
}

export interface InvoiceLineItemsCardProps {
  items: readonly InvoiceLineItem[];
  payableTotal: number;
}

export interface InvoiceMeterComparisonCardProps {
  electricityMeter: ElectricityMeterComparison | null;
  waterMeter: WaterMeterComparison | null;
  waterViolationStreak: number;
}

export interface InvoiceWaterViolationTrackerProps {
  waterViolationStreak: number;
}

export interface InvoicePaymentHistoryCardProps {
  paymentProofs: readonly InvoicePaymentProofItem[];
  onOpenPaymentHistory: () => void;
}

export interface InvoicePaymentSummaryCardProps {
  invoice: InvoiceDetail;
  payableTotal: number;
  actionState: InvoicePaymentActionState;
  onPayInvoice: () => void;
}

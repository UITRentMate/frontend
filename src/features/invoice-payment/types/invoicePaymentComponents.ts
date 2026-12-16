import type {
  InvoicePaymentAccessState,
  InvoicePaymentCopyField,
  InvoicePaymentDetail,
  LandlordBankAccount,
  LandlordZaloContact,
} from './invoicePayment.types';

export interface InvoicePaymentFeatureProps {
  invoiceId: string;
}

export interface InvoicePaymentBreadcrumbHeaderProps {
  invoiceId: string;
}

export interface InvoiceBankTransferCardProps {
  bankAccount: LandlordBankAccount;
  remainingAmount: number;
  transferContent: string;
  copiedField: InvoicePaymentCopyField | null;
  copyAnnouncement: string;
  onCopyField: (field: InvoicePaymentCopyField, rawValue: string, fieldLabel: string) => void;
}

export interface InvoicePaymentStepsCardProps {
  landlord: LandlordZaloContact;
  safeZaloUrl: string | null;
  onZaloAction: (hasDirectLink: boolean) => void;
}

export interface InvoicePaymentOrderSummaryCardProps {
  invoice: InvoicePaymentDetail;
  payableTotal: number;
  onOpenPaymentHistory: () => void;
}

export interface InvoicePaymentGuardStateProps {
  invoice: InvoicePaymentDetail;
  accessState: Exclude<InvoicePaymentAccessState, 'PAYABLE'>;
  onBackToDetail: () => void;
  onBackToList: () => void;
  onOpenPaymentHistory: () => void;
}

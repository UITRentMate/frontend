import type { DebtInvoiceFilterStatus } from '@/features/invoice-payments-debts/types';

export type DebtLedgerFilterValue = 'ALL' | DebtInvoiceFilterStatus;

export interface DebtLedgerFeedback {
  kind: 'ok' | 'err';
  text: string;
}

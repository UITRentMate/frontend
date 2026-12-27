import type {
  InvoicesListQueryParams,
  RoomMeterReadingsQueryParams,
} from '../types';

export const metersInvoicesKeys = {
  all: ['meters-invoices'] as const,
  user: (userId: string) => [...metersInvoicesKeys.all, userId] as const,
  invoices: (userId: string) =>
    [...metersInvoicesKeys.user(userId), 'invoices'] as const,
  invoicesList: (userId: string, params?: InvoicesListQueryParams) =>
    [...metersInvoicesKeys.invoices(userId), 'list', params ?? {}] as const,
  draftsAll: (userId: string) =>
    [...metersInvoicesKeys.invoices(userId), 'drafts-all'] as const,
  adjustableAll: (userId: string) =>
    [...metersInvoicesKeys.invoices(userId), 'adjustable-all'] as const,
  invoiceDetail: (userId: string, invoiceId: string) =>
    [...metersInvoicesKeys.user(userId), 'invoice', invoiceId] as const,
  roomMeters: (
    userId: string,
    roomId: string,
    params?: RoomMeterReadingsQueryParams,
  ) =>
    [...metersInvoicesKeys.user(userId), 'room-meters', roomId, params ?? {}] as const,
  roomWater: (userId: string, roomId: string) =>
    [...metersInvoicesKeys.user(userId), 'room-water', roomId] as const,
  contractInvoiceLock: (userId: string, contractId: string, billingMonth: string) =>
    [...metersInvoicesKeys.user(userId), 'contract-invoice-lock', contractId, billingMonth] as const,
  monthlyLocks: (userId: string, billingMonth: string) =>
    [...metersInvoicesKeys.user(userId), 'monthly-locks', billingMonth] as const,
  roomReadings: (userId: string, roomId: string) =>
    [...metersInvoicesKeys.user(userId), 'room-readings', roomId] as const,
};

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
  invoiceDetail: (userId: string, invoiceId: string) =>
    [...metersInvoicesKeys.user(userId), 'invoice', invoiceId] as const,
  roomMeters: (
    userId: string,
    roomId: string,
    params?: RoomMeterReadingsQueryParams,
  ) =>
    [...metersInvoicesKeys.user(userId), 'room-meters', roomId, params ?? {}] as const,
};

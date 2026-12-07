import type { InvoiceListQueryParams } from '../types';

export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoiceKeys.all, 'list'] as const,
  list: (params: InvoiceListQueryParams) => [...invoiceKeys.lists(), params] as const,
  catalog: () => [...invoiceKeys.all, 'catalog'] as const,
};

export const invoiceDetailKeys = {
  all: ['invoice-detail'] as const,
  details: () => [...invoiceDetailKeys.all, 'detail'] as const,
  detail: (invoiceId: string) => [...invoiceDetailKeys.details(), invoiceId] as const,
};

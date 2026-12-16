export const invoicePaymentKeys = {
  all: ['invoice-payment'] as const,
  details: () => [...invoicePaymentKeys.all, 'detail'] as const,
  detail: (invoiceId: string) =>
    [...invoicePaymentKeys.details(), invoiceId.trim().toLowerCase()] as const,
};

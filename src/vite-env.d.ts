/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_SOCKET_URL?: string;
  readonly VITE_SOCKET_PATH?: string;
  readonly VITE_USE_MOCK?: string;
  readonly VITE_CONTRACTS_MOCK?: string;
  readonly VITE_INVOICES_MOCK?: string;
  readonly VITE_INVOICE_DETAIL_MOCK?: string;
  readonly VITE_INVOICE_PAYMENT_MOCK?: string;
  readonly VITE_PAYMENT_HISTORY_MOCK?: string;
  readonly VITE_CONTRACT_DETAIL_MOCK?: string;
  readonly VITE_CONTRACT_CONFIRMATION_MOCK?: string;
  readonly VITE_CONTRACT_RENEWAL_MOCK?: string;
  readonly VITE_CONTRACT_TERMINATION_MOCK?: string;
  readonly VITE_CO_RESIDENTS_MOCK?: string;
  readonly VITE_CO_RESIDENT_DETAIL_MOCK?: string;
  readonly VITE_INCIDENTS_MOCK?: string;
  readonly VITE_COMPLAINTS_MOCK?: string;
  readonly VITE_COMPLAINT_DETAIL_MOCK?: string;
  readonly VITE_MESSAGES_MOCK?: string;
  readonly VITE_NOTIFICATIONS_MOCK?: string;
  readonly VITE_ROOMMATES_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

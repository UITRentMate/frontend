import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  AddSurchargeInput,
  IssueBatchInvoicesInput,
  LandlordUtilitiesInvoicesOverview,
  RecordPartialPaymentInput,
  RejectTransferInput,
  RoomMeterReadingRow,
} from '../types';

export const landlordUtilitiesApi = {
  async getOverview(
    signal?: AbortSignal,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.get<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async saveMetersDraft(
    readings: RoomMeterReadingRow[],
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.SAVE_METERS_DRAFT,
      { readings },
    );
    return response.data;
  },

  async finalizeMeters(
    readings: RoomMeterReadingRow[],
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.FINALIZE_METERS,
      { readings },
    );
    return response.data;
  },

  async addSurcharge(
    input: AddSurchargeInput,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.ADD_SURCHARGE,
      input,
    );
    return response.data;
  },

  async issueBatch(
    input: IssueBatchInvoicesInput,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.ISSUE_BATCH,
      input,
    );
    return response.data;
  },

  async approvePayment(
    invoiceId: string,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.APPROVE_PAYMENT(invoiceId),
    );
    return response.data;
  },

  async batchApprove(
    invoiceIds: string[],
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.BATCH_APPROVE,
      { invoiceIds },
    );
    return response.data;
  },

  async rejectTransfer(
    input: RejectTransferInput,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.REJECT_TRANSFER(input.invoiceId),
      { reason: input.reason },
    );
    return response.data;
  },

  async recordPartial(
    input: RecordPartialPaymentInput,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.RECORD_PARTIAL(input.invoiceId),
      { amountVnd: input.amountVnd, note: input.note },
    );
    return response.data;
  },

  async sendReminder(
    invoiceId: string,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordUtilitiesInvoicesOverview>>(
      ENDPOINTS.LANDLORD_UTILITIES_INVOICES.SEND_REMINDER(invoiceId),
    );
    return response.data;
  },
};

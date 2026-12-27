import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  LandlordDebtLedgerOverview,
  LiquidateBadDebtInput,
  RecordDebtPaymentInput,
  SendDebtReminderInput,
  UpdateLiquidationEvidenceInput,
  WaivePenaltyInput,
} from '../types';

export const landlordDebtApi = {
  async getOverview(signal?: AbortSignal): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.get<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async sendReminder(
    input: SendDebtReminderInput,
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.SEND_REMINDER(input.recordId),
      {
        channel: input.channel,
        message: input.message,
      },
    );
    return response.data;
  },

  async sendBatchReminders(
    recordIds: string[],
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.BATCH_REMIND,
      { recordIds },
    );
    return response.data;
  },

  async waivePenalty(
    input: WaivePenaltyInput,
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.WAIVE_PENALTY(input.recordId),
      {
        waiveAmountVnd: input.waiveAmountVnd,
        reason: input.reason,
      },
    );
    return response.data;
  },

  async recordPayment(
    input: RecordDebtPaymentInput,
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.RECORD_PAYMENT(input.recordId),
      input,
    );
    return response.data;
  },

  async sendReceiptToApp(
    recordId: string,
    receiptId: string,
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.SEND_RECEIPT_APP(recordId, receiptId),
      {},
    );
    return response.data;
  },

  async updateLiquidationEvidence(
    input: UpdateLiquidationEvidenceInput,
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.patch<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.UPDATE_LIQUIDATION_EVIDENCE(input.recordId),
      {
        evidenceId: input.evidenceId,
        fileName: input.fileName,
        imageUrl: input.imageUrl,
      },
    );
    return response.data;
  },

  async liquidateBadDebt(
    input: LiquidateBadDebtInput,
  ): Promise<ApiResponse<LandlordDebtLedgerOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordDebtLedgerOverview>>(
      ENDPOINTS.LANDLORD_DEBT_LEDGER.LIQUIDATE_BAD_DEBT(input.recordId),
      input,
    );
    return response.data;
  },
};

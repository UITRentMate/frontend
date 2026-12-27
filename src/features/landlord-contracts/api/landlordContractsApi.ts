import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import type {
  CreateOrUpdateContractInput,
  HandoverContractInput,
  LandlordContractsOverview,
  RenewalContractInput,
  SettleDepositInput,
  UnilateralTerminateInput,
} from '../types';

export const landlordContractsApi = {
  async getOverview(signal?: AbortSignal): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.get<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.OVERVIEW,
      { signal },
    );
    return response.data;
  },

  async createContract(
    input: CreateOrUpdateContractInput,
    options?: { asDraft?: boolean },
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.CREATE,
      { ...input, asDraft: Boolean(options?.asDraft) },
    );
    return response.data;
  },

  async saveContractDraft(
    contractId: string,
    input: CreateOrUpdateContractInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.SAVE_DRAFT(contractId),
      input,
    );
    return response.data;
  },

  async signAndSendContract(
    contractId: string,
    input: CreateOrUpdateContractInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.SIGN_AND_SEND(contractId),
      input,
    );
    return response.data;
  },

  async saveRenewalDraft(
    input: RenewalContractInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.SAVE_RENEWAL_DRAFT(input.contractId),
      input,
    );
    return response.data;
  },

  async submitRenewal(
    input: RenewalContractInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.SUBMIT_RENEWAL(input.contractId),
      input,
    );
    return response.data;
  },

  async saveHandoverDraft(
    input: HandoverContractInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.SAVE_HANDOVER_DRAFT(input.contractId),
      input,
    );
    return response.data;
  },

  async completeHandover(
    input: HandoverContractInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.COMPLETE_HANDOVER(input.contractId),
      input,
    );
    return response.data;
  },

  async saveSettlementDraft(
    input: SettleDepositInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.SAVE_SETTLEMENT_DRAFT(input.contractId),
      input,
    );
    return response.data;
  },

  async completeSettlement(
    input: SettleDepositInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.COMPLETE_SETTLEMENT(input.contractId),
      input,
    );
    return response.data;
  },

  async unilateralTerminate(
    input: UnilateralTerminateInput,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    const response = await apiClient.post<ApiResponse<LandlordContractsOverview>>(
      ENDPOINTS.LANDLORD_CONTRACTS.UNILATERAL_TERMINATE(input.contractId),
      input,
    );
    return response.data;
  },
};

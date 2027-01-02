import type { ContractDTO } from '@/features/contracts-deposits/types';

export type RenewalRequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED';

export type RenewalDecision = 'ACCEPTED' | 'REJECTED';

export interface RenewalRequestDTO {
  id: string;
  contractId: string;
  requestedById: string;
  respondedById: string | null;
  proposedEndDate: string;
  proposedRent: number | null;
  note: string | null;
  responseNote: string | null;
  status: RenewalRequestStatus;
  acceptedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
  newContractId: string | null;
}

export interface RenewedContractDTO extends ContractDTO {
  renewedFromId: string;
  depositCarried: number;
}

export interface ContractRenewalsListResponse {
  items: RenewalRequestDTO[];
}

export interface CreateContractRenewalPayload {
  proposedEndDate: string;
  proposedRent?: number;
  note?: string;
}

export interface RespondContractRenewalPayload {
  decision: RenewalDecision;
  responseNote?: string;
}

export interface RespondContractRenewalResponse {
  renewal: RenewalRequestDTO;
  newContract: RenewedContractDTO | null;
}

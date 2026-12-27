import type { ContractDTO } from '@/features/contracts-deposits/types';

export type RentalRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CreateRentalRequestPayload {
  roomId: string;
  desiredMoveInDate: string;
  durationMonths?: number | null;
  message?: string | null;
  roommateGroupId?: string | null;
}

export interface RentalRequestCreatedResponse {
  rentalRequestId: string;
  roommateGroupId?: string | null;
  status: 'PENDING';
  desiredMoveInDate: string;
  durationMonths?: number | null;
  message?: string | null;
  createdAt: string;
}

export interface RentalRequestsQueryParams {
  status?: RentalRequestStatus;
  roomId?: string;
  page?: number;
  pageSize?: number;
}

export interface RentalRequestRoomSummaryDTO {
  id: string;
  roomCode: string;
  property: {
    id: string;
    name: string;
  };
}

export interface RentalRequestRoomDetailDTO {
  id: string;
  roomCode: string;
  monthlyRent: number;
  property: {
    id: string;
    name: string;
    address: string;
  };
}

export interface RentalRequestTenantSummaryDTO {
  id: string;
  fullName: string;
}

export interface RentalRequestSummaryItemDTO {
  id: string;
  rentalRequestId: string;
  roommateGroupId?: string | null;
  roomId: string;
  status: RentalRequestStatus;
  desiredMoveInDate: string;
  durationMonths?: number | null;
  message?: string | null;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  room: RentalRequestRoomSummaryDTO;
  tenant: RentalRequestTenantSummaryDTO;
}

export interface RentalRequestDetailResponse {
  id: string;
  rentalRequestId: string;
  roommateGroupId?: string | null;
  roomId: string;
  tenantId: string;
  status: RentalRequestStatus;
  desiredMoveInDate: string;
  durationMonths?: number | null;
  message?: string | null;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  room: RentalRequestRoomDetailDTO;
  tenant: RentalRequestTenantSummaryDTO;
}

export interface PaginatedRentalRequestsResponse {
  items: RentalRequestSummaryItemDTO[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface RejectRentalRequestPayload {
  reason: string;
}

export interface RejectRentalRequestResponse {
  rentalRequestId: string;
  status: 'REJECTED';
  rejectionReason: string;
  reviewedAt: string;
}

export interface ApproveRentalRequestResponse {
  rentalRequestId: string;
  status: 'APPROVED';
  reviewedAt: string;
  contract: ContractDTO;
}

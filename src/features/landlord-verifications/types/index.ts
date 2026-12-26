import type { RefObject } from 'react';

import type { AccountStatus } from '@/types';

import type { BackendUserRole } from '@/features/auth/types/auth.types';

export type LandlordApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LandlordVerificationDTO {
  id: string;
  userId: string;
  status: LandlordApplicationStatus;
  cccdFrontUrl: string;
  cccdBackUrl: string;
  ownershipProofUrl: string;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface LandlordVerificationHistoryDTO {
  items: LandlordVerificationDTO[];
}

export interface LandlordVerificationApplicantDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: BackendUserRole;
  accountStatus: AccountStatus;
}

export interface LandlordVerificationReviewerDTO {
  id: string;
  fullName: string;
}

export interface AdminLandlordVerificationDTO extends LandlordVerificationDTO {
  applicant: LandlordVerificationApplicantDTO;
  reviewer: LandlordVerificationReviewerDTO | null;
}

export interface LandlordVerificationPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminLandlordVerificationListDTO {
  items: AdminLandlordVerificationDTO[];
  pagination: LandlordVerificationPaginationMeta;
}

export interface AdminLandlordVerificationListParams {
  status?: LandlordApplicationStatus;
  applicantId?: string;
  page?: number;
  limit?: number;
  pageSize?: number;
}

export type VerificationImageField = 'cccdFront' | 'cccdBack' | 'ownershipProof';

export interface VerificationUploadSlotProps {
  id: string;
  label: string;
  helperText: string;
  file: File | null;
  previewUrl: string | null;
  error: string | null;
  disabled: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onSelect: (file: File | null) => void;
  onClear: () => void;
}

export interface SubmitLandlordVerificationPayload {
  cccdFront: File;
  cccdBack: File;
  ownershipProof: File;
}

export interface RejectLandlordApplicationPayload {
  rejectionReason: string;
}

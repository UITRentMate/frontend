import type { DepositSubmissionState } from '@/features/contracts-deposits/utils/pr3a2Mappers';

export interface DepositReceiptUploadCardProps {
  depositSnapshot: number;
  submissionState: DepositSubmissionState;
  isSubmitting: boolean;
  serverError: string | null;
  resetSignal?: number;
  onSubmit: (payload: { amount: string; proof: File }) => void;
}

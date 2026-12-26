import type { ComplaintReasonCode } from '@/features/complaints-management/types';

export type ComplaintTargetMode = 'ticket' | 'contract' | 'room';

export interface CreateComplaintModalProps {
  open: boolean;
  initialOriginTicketId?: string;
  initialContractId?: string;
  initialReason?: ComplaintReasonCode;
  onClose: () => void;
  onCreated?: (complaintId: string) => void;
}

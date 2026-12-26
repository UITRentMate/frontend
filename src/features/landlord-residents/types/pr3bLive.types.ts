import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import type { ResidenceReportItemDTO } from '@/features/residence-reports/types';

export interface LiveAddResidentModalProps {
  isOpen: boolean;
  contracts: ContractDetailDTO[];
  initialContractId?: string;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (vars: { contractId: string; identifier: string }) => void;
}

export interface LiveCt01FormPreviewModalProps {
  resident: ResidenceReportItemDTO | null;
  propertyName: string;
  propertyAddress: string;
  onClose: () => void;
}

export interface LiveResidentDetailDrawerProps {
  resident: ResidenceReportItemDTO | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onOpenCt01: (resident: ResidenceReportItemDTO) => void;
  onRemindMissing: (residentUserId: string) => void;
  onRemoveCoResident: (contractId: string, residentUserId: string) => void;
}

import type {
  ComplaintDetailRecord,
  ComplaintEvidenceAttachment,
} from './complaintDetail.types';

export interface ComplaintBreadcrumbNavProps {
  complaintCode: string;
}

export interface ComplaintContractLinkProps {
  contractCode: string;
  contractId?: string;
  onOpenContract: (contractId: string) => void;
}

export interface ComplaintDetailFeatureProps {
  complaintId?: string;
}

export interface ComplaintDetailBreadcrumbHeaderProps {
  complaintCode: string;
  status: ComplaintDetailRecord['status'];
  onBackToList: () => void;
}

export interface ComplaintInfoMainCardProps {
  complaint: ComplaintDetailRecord;
  onPreviewAttachment: (attachment: ComplaintEvidenceAttachment) => void;
  onBackToList: () => void;
}

export interface ComplaintMetadataGridProps {
  complaint: ComplaintDetailRecord;
}

export interface ComplaintAttachmentsGridProps {
  attachments: readonly ComplaintEvidenceAttachment[];
  onPreviewAttachment: (attachment: ComplaintEvidenceAttachment) => void;
}

export interface ComplaintLinkedIncidentCardProps {
  incident: ComplaintDetailRecord['linkedIncident'];
  onViewIncident: (incidentCode: string) => void;
  onOpenContract: (contractId: string) => void;
}

export interface ComplaintRoomLandlordCardProps {
  roomContext: ComplaintDetailRecord['roomContext'];
  onOpenContract: (contractId: string) => void;
}

export interface ComplaintEvidencePreviewModalProps {
  attachment: ComplaintEvidenceAttachment | null;
  onClose: () => void;
}

export interface ComplaintDetailErrorStateProps {
  variant: 'session' | 'invalid-id' | 'not-found' | 'fetch';
  isFetching?: boolean;
  onRetry?: () => void;
  onBackToList: () => void;
  onNavigateLogin: () => void;
}

export interface ComplaintDetailRefreshBannerProps {
  isFetching: boolean;
  onRetry: () => void;
}

export interface ComplaintDetailContentProps {
  complaint: ComplaintDetailRecord;
  isError: boolean;
  isFetching: boolean;
  previewAttachment: ComplaintEvidenceAttachment | null;
  onRetry: () => void;
  onBackToList: () => void;
  onViewIncident: (incidentCode: string) => void;
  onOpenContract: (contractId: string) => void;
  onPreviewAttachment: (attachment: ComplaintEvidenceAttachment) => void;
  onClosePreview: () => void;
}

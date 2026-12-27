export type ComplaintDetailStatus = 'PENDING_RECEPTION' | 'VERIFYING' | 'RESOLVED';

export type ComplaintLinkedIncidentStatus =
  | 'NEW'
  | 'IN_PROGRESS'
  | 'PENDING_INSPECTION'
  | 'CLOSED';

export type ComplaintViewerRole = 'PRIMARY_TENANT' | 'CO_RESIDENT';

export interface ComplaintEvidenceAttachment {
  id: string;
  fileName: string;
  fileSizeLabel: string;
  mimeType?: string;
  fileUrl?: string;
  previewAlt?: string;
}

export interface ComplaintLinkedIncidentSummary {
  id: string;
  incidentCode: string;
  title: string;
  createdAt: string;
  status: ComplaintLinkedIncidentStatus;
  roomShortLabel: string;
  contractCode?: string;
  contractId?: string;
}

export interface ComplaintDetailRoomContext {
  roomId: string;
  roomLabel: string;
  contractCode?: string;
  contractId?: string;
  address: string;
  landlordName: string;
}

export interface ComplaintDetailRecord {
  id: string;
  complaintCode: string;
  title: string;
  status: ComplaintDetailStatus;
  viewerRole: ComplaintViewerRole;
  submittedAt: string;
  updatedAt?: string;
  elapsedSinceIncidentLabel: string;
  receiverLabel: string;
  detailedDescription: string;
  statusNote: string;
  attachments: ComplaintEvidenceAttachment[];
  linkedIncident: ComplaintLinkedIncidentSummary;
  roomContext: ComplaintDetailRoomContext;
}

export interface ComplaintDetailStatusVisualMeta {
  label: string;
  pillClassName: string;
  dotClassName: string;
}

export interface LinkedIncidentStatusVisualMeta {
  label: string;
  pillClassName: string;
}

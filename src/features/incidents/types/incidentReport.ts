import type { User } from '@/types';

import type { IncidentViewerRole } from './incidents.types';

export type IncidentPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface IncidentReportRoom {
  id: string;
  roomCode: string;
  contractId: string;
  contractCode?: string;
  signedAt: string | null;
  propertyName: string;
  address?: string;
  landlordName?: string;
  reporterRole: IncidentViewerRole;
}

export interface IncidentReportContract {
  id: string;
  tenantId: string;
  contractCode?: string;
  acceptedAt: string | null;
  room?: {
    id: string;
    roomCode: string;
    property?: { name?: string; address?: string };
  };
  landlord?: { fullName: string };
}

export interface IncidentReportContractPage {
  items: IncidentReportContract[];
  totalPages: number;
}

export interface IncidentReportDraft {
  category: string;
  priority: IncidentPriority;
  title: string;
  description: string;
  attachments: File[];
}

export interface CreateIncidentReportPayload extends IncidentReportDraft {
  roomId: string;
}

export interface CreatedIncidentReport {
  id: string;
  title: string;
  status?: string;
}

export type IncidentReportErrors = Partial<Record<'category' | 'title' | 'description' | 'attachments', string>>;

export interface IncidentReportFormProps {
  rooms: IncidentReportRoom[];
  room: IncidentReportRoom;
  userId: string;
  onRoomChange: (id: string) => void;
}

export interface IncidentReportSummaryProps {
  room: IncidentReportRoom;
  reporter: User;
}

export interface IncidentEvidenceFieldProps {
  files: File[];
  error?: string;
  disabled: boolean;
  onAdd: (files: FileList) => void;
  onRemove: (index: number) => void;
}

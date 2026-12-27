export type ResidenceRole = 'CONTRACT_HOLDER' | 'CO_RESIDENT';

export type ResidenceContractStatus = 'ACTIVE' | 'LIQUIDATING';

export type ResidenceRequiredField =
  | 'idCardNumber'
  | 'idCardIssuedDate'
  | 'idCardIssuedPlace'
  | 'dateOfBirth'
  | 'address';

export type ResidenceExportFormat = 'CSV' | 'XLSX';

export interface ResidenceReportFilterInput {
  roomIds?: string[];
  residentUserIds?: string[];
  newResidentsWithinDays?: number;
  onlyMissingData?: boolean;
}

export interface ResidenceReportQueryParams {
  roomIds?: string;
  residentUserIds?: string;
  newResidentsWithinDays?: number;
  onlyMissingData?: boolean;
}

export interface PropertyBasicInfoDTO {
  id: string;
  name: string;
  address: string;
}

export interface ResidenceReportAppliedFiltersDTO {
  roomIds: string[] | null;
  residentUserIds: string[] | null;
  newResidentsWithinDays: number | null;
  onlyMissingData: boolean;
}

export interface MissingFieldBreakdownDTO {
  idCardNumber: number;
  idCardIssuedDate: number;
  idCardIssuedPlace: number;
  dateOfBirth: number;
  address: number;
}

export interface ResidenceReportSummaryDTO {
  totalRecords: number;
  totalResidents: number;
  completeCount: number;
  missingCount: number;
  missingFieldBreakdown: MissingFieldBreakdownDTO;
}

export interface ResidenceReportItemDTO {
  userId: string;
  contractId: string;
  contractStatus: ResidenceContractStatus;
  roomId: string;
  roomCode: string;
  residentRole: ResidenceRole;
  fullName: string;
  phone: string;
  dateOfBirth: string | null;
  idCardNumber: string | null;
  idCardIssuedDate: string | null;
  idCardIssuedPlace: string | null;
  address: string | null;
  moveInDate: string;
  missingFields: ResidenceRequiredField[];
  isComplete: boolean;
}

export interface IncompleteResidentSummaryDTO {
  userId: string;
  roomId: string;
  roomCode: string;
  roomCodes: string[];
  residentRole: ResidenceRole;
  fullName: string;
  phone: string;
  missingFields: ResidenceRequiredField[];
}

export interface ResidenceReportResponse {
  property: PropertyBasicInfoDTO;
  generatedAt: string;
  filters: ResidenceReportAppliedFiltersDTO;
  summary: ResidenceReportSummaryDTO;
  residents: ResidenceReportItemDTO[];
  missingRequiredData: {
    missingCount: number;
    incompleteResidents: IncompleteResidentSummaryDTO[];
  };
}

export interface ExportResidenceReportRequest {
  format?: ResidenceExportFormat;
  roomIds?: string[];
  residentUserIds?: string[];
  newResidentsWithinDays?: number;
}

export interface ExportResidenceReportResult {
  blob: Blob;
  filename: string;
  contentType: string;
  rowCount: number | null;
  missingCount: number | null;
}

export interface RemindResidenceInfoRequest {
  residentUserIds?: string[];
  customMessage?: string;
}

export interface NotifiedResidentItemDTO {
  userId: string;
  fullName: string;
  roomCode: string;
  roomCodes: string[];
  missingFields: ResidenceRequiredField[];
}

export interface RemindResidenceInfoResponse {
  propertyId: string;
  sentCount: number;
  skippedCompleteCount: number;
  notifiedResidents: NotifiedResidentItemDTO[];
  skippedCompleteUserIds: string[];
}

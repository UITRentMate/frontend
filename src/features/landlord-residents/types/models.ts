export type ResidentRole = 'contract_holder' | 'roommate';

export type TemporaryResidenceStatus =
  | 'registered'
  | 'pending_submission'
  | 'ready_for_batch';

export type CccdVerificationStatus = 'verified' | 'missing';

export type LandlordResidentTab =
  | 'all'
  | 'contract_holder'
  | 'roommate'
  | 'new_arrival'
  | 'missing_cccd';

export type ResidentFloorFilter = 'all' | '1' | '2' | '3' | 'vacant';

export interface ResidentRoomOption {
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  propertyName: string;
  currentOccupants: number;
  maxOccupants: number;
  contractCode: string;
  holderName: string;
  holderPhone: string;
}

export interface LandlordResidentItem {
  id: string;
  fullName: string;
  initials: string;
  gender: string;
  birthYear: number;
  birthDateDisplay: string;
  phone: string;
  cccdMasked: string;
  cccdFull: string;
  cccdIssuingAuthority: string;
  cccdVerificationStatus: CccdVerificationStatus;
  cccdFrontUploaded: boolean;
  cccdBackUploaded: boolean;
  permanentAddress: string;
  role: ResidentRole;
  roleDescription: string;
  roomCode: string;
  floorNumber: number;
  floorLabel: string;
  contractCode: string;
  moveInDateIso: string;
  isNewArrival: boolean;
  residenceStatus: TemporaryResidenceStatus;
  reminderSentCount: number;
  lastRemindedAt?: string;
  isCleanAccount: boolean;
}

export interface ResidentCandidateAccount {
  id: string;
  fullName: string;
  initials: string;
  gender: string;
  birthYear: number;
  age: number;
  birthDateDisplay: string;
  phone: string;
  cccdMasked: string;
  cccdFull: string;
  cccdIssuingAuthority: string;
  permanentAddress: string;
  cccdVerified: boolean;
  hasTwoSidedCccd: boolean;
  isCleanAccount: boolean;
  defaultRoleLabel: string;
}

export interface LandlordResidentsSummary {
  totalResidentsCount: number;
  newArrivalsDeltaCount: number;
  occupiedRoomsCount: number;
  totalRoomsCount: number;
  batchNeededCount: number;
  missingCccdCount: number;
  vacantSlotsCount: number;
  totalCapacityQuota: number;
}

export interface LandlordResidentsOverview {
  propertyName: string;
  todayDateIso: string;
  summary: LandlordResidentsSummary;
  rooms: ResidentRoomOption[];
  residents: LandlordResidentItem[];
  candidateDirectory: ResidentCandidateAccount[];
}

export interface ResidentFilterInput {
  activeTab: LandlordResidentTab;
  searchQuery: string;
  floorFilter: ResidentFloorFilter;
}

export type LandlordResidentMutationAction =
  | 'add-resident'
  | 'remove-resident'
  | 'remind-cccd'
  | 'mark-registered';

export interface AddResidentToRoomInput {
  roomCode: string;
  candidateId?: string;
  phone: string;
  fullName: string;
  gender: string;
  birthDateDisplay: string;
  cccdFull: string;
  cccdIssuingAuthority: string;
  permanentAddress: string;
  hasTwoSidedCccd: boolean;
  moveInDateIso: string;
}

export interface RemoveResidentInput {
  residentId: string;
  reason: string;
}

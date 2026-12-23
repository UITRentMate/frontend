export type AdminRegionId = 'all' | 'q10' | 'thu-duc' | 'q7' | 'cau-giay';

export type AdminDateRangeId = '7d' | '30d' | 'month';

export type AdminKycStatus = 'pending' | 'needs_supplement' | 'approved' | 'rejected';

export type AdminKycFilterTab = 'pending' | 'approved' | 'rejected' | 'all';

export type AdminKycDocumentTab = 'id-card' | 'ownership' | 'business-license';

export type AdminOwnershipPage = 1 | 2;

export type AdminAuditStatus = 'success' | 'warning' | 'danger';

export type AdminAuditActorRole = 'SA' | 'MOD' | 'BOT';

export interface AdminKpiSummary {
  totalUsers: number;
  tenantUsers: number;
  landlordUsers: number;
  userGrowthPercent: number;
  totalRooms: number;
  propertyClusters: number;
  occupancyRate: number;
  monthlyTransactions: number;
  newContractsCount: number;
  safetyCasesCount: number;
  urgentCasesCount: number;
  resolutionRatePercent: number;
  avgProcessingMinutes: number;
  approvalRatePercent: number;
  urgentDisputesCount: number;
}

export interface AdminTrendPoint {
  dateLabel: string;
  tenants: number;
  verifiedLandlords: number;
}

export interface AdminRegionOccupancy {
  regionId: Exclude<AdminRegionId, 'all'>;
  regionLabel: string;
  universityCluster: string;
  occupancyPercent: number;
  totalRooms: number;
  growthPercent: number;
  trendFactor: number;
}

export interface AdminSafetyBreakdownItem {
  id: string;
  label: string;
  count: number;
  percent: number;
  colorHex: string;
}

export interface AdminAuditLogEntry {
  id: string;
  timeLabel: string;
  actorCode: AdminAuditActorRole;
  actorName: string;
  actionTitle: string;
  actionDetail: string;
  targetLabel: string;
  status: AdminAuditStatus;
  statusLabel: string;
}

export interface AdminKycCrossCheckItem {
  id: string;
  label: string;
  value: string;
  badgeText: string;
  matched: boolean;
}

export interface AdminKycChecklistState {
  idCardAuthentic: boolean;
  identityMatchesAccount: boolean;
  ownershipValid: boolean;
}

export interface AdminKycReviewHistoryItem {
  id: string;
  timeLabel: string;
  actorName: string;
  summary: string;
}

export interface AdminKycIdCardDocument {
  number: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  originPlace: string;
  residencePlace: string;
  issueDate: string;
  expiryDate: string;
  identifyingFeature: string;
  issuedBy: string;
  mrzLine1: string;
  mrzLine2: string;
  mrzLine3: string;
}

export interface AdminKycOwnershipDocument {
  isMissing: boolean;
  missingNote?: string;
  serialNumber: string;
  bookEntryNumber: string;
  ownerName: string;
  ownerBirthYear: string;
  ownerIdNumber: string;
  ownerAddress: string;
  plotNumber: string;
  mapSheetNumber: string;
  address: string;
  areaM2: number;
  areaWords: string;
  usageForm: string;
  landPurpose: string;
  usageTerm: string;
  houseType: string;
  constructionAreaM2: number;
  floorAreaM2: number;
  floorsLabel: string;
  structure: string;
  grade: string;
  issuedPlace: string;
  issuedDate: string;
  pageCount: number;
}

export interface AdminKycBusinessLicenseDocument {
  documentKind: 'hkd' | 'authorization';
  title: string;
  licenseNumber: string;
  registeredDate: string;
  taxCode: string;
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  industryText: string;
  industryCodes: string;
  capitalVnd: number;
  capitalWords: string;
  representativeName: string;
  representativeBirthYear: string;
  representativeIdNumber: string;
  representativeIssueDate: string;
  representativeIssuedBy: string;
  issuingAuthority: string;
}

export interface AdminKycApplication {
  id: string;
  kycCode: string;
  referenceCode: string;
  fullName: string;
  phoneMasked: string;
  phoneFull: string;
  email: string;
  linkedSinceLabel: string;
  otpVerifiedLabel: string;
  accountHistory: string;
  violationCount: number;
  trustScore: number;
  propertyName: string;
  regionId: Exclude<AdminRegionId, 'all'>;
  regionLabel: string;
  address: string;
  roomCount: number;
  submittedAtLabel: string;
  slaLabel: string;
  isOverdue: boolean;
  status: AdminKycStatus;
  reviewerName: string;
  documentTags: Array<{
    label: string;
    tone: 'brand' | 'eco' | 'neutral' | 'danger';
  }>;
  checklist: AdminKycChecklistState;
  internalNote: string;
  rejectionReason?: string;
  crossChecks: AdminKycCrossCheckItem[];
  idCard: AdminKycIdCardDocument;
  ownershipCert: AdminKycOwnershipDocument;
  businessLicense: AdminKycBusinessLicenseDocument;
  reviewHistory: AdminKycReviewHistoryItem[];
}

export interface AdminPortalOverview {
  lastSyncedLabel: string;
  kpis: AdminKpiSummary;
  trendsByRange: Record<AdminDateRangeId, AdminTrendPoint[]>;
  regionOccupancy: AdminRegionOccupancy[];
  safetyBreakdown: AdminSafetyBreakdownItem[];
  auditLogs: AdminAuditLogEntry[];
  kycApplications: AdminKycApplication[];
}

export interface SaveKycDraftInput {
  kycId: string;
  checklist: AdminKycChecklistState;
  internalNote: string;
}

export interface ApproveKycInput {
  kycId: string;
  checklist: AdminKycChecklistState;
  internalNote: string;
}

export interface RejectKycInput {
  kycId: string;
  mode: 'reject' | 'needs_supplement';
  reason: string;
  internalNote: string;
}

export type AdminMutationAction = 'save-draft' | 'approve' | 'reject';

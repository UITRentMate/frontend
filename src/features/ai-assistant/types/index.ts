import type { ApiError } from '@/types';
import type { CompatibilityFactor } from '@/features/roommate-matching-api/types';

export type AiStatus = 'OK' | 'DEGRADED';

export interface SuggestedLink {
  label: string;
  path: string;
}

export interface AiHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiAssistantQueryRequest {
  question: string;
  history?: AiHistoryMessage[];
}

export type AiAssistantReferenceType =
  | 'CONTRACT'
  | 'INVOICE'
  | 'PAYMENT_PROOF'
  | 'RENEWAL_REQUEST'
  | 'TERMINATION_NOTICE'
  | 'LIQUIDATION'
  | 'REPAIR_TICKET'
  | 'COMPLAINT'
  | 'VIEWING_APPOINTMENT'
  | 'RENTAL_REQUEST'
  | 'PROPERTY'
  | 'ROOM'
  | 'LANDLORD_APPLICATION'
  | 'AUDIT_LOG'
  | 'PLATFORM_STATS';

export interface AiAssistantReference {
  type: AiAssistantReferenceType;
  id: string;
  label: string;
}

export interface AiAssistantQueryResponse {
  aiStatus: AiStatus;
  fallbackUsed: boolean;
  answer: string;
  foundRelevantData: boolean;
  references: AiAssistantReference[];
  suggestedLinks?: SuggestedLink[];
}

export interface AiRoomCard {
  roomId: string;
  roomCode: string;
  title: string;
  monthlyRent: number;
  areaM2: number;
  address: string;
  propertyName: string;
  coverImageUrl: string | null;
}

export type AiPendingActionStatus = 'DRAFT' | 'SUBMITTED' | 'CANCELLED';

export type AiPendingActionType =
  | 'CREATE_REPAIR_TICKET'
  | 'CREATE_VIEWING_APPOINTMENT';

export interface AiRepairTicketDraftPayload {
  roomId: string | null;
  propertyId: string;
  roomLabel: string;
  scope: 'ROOM' | 'COMMON_AREA';
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export interface AiViewingAppointmentDraftPayload {
  roomId: string;
  roomCode: string;
  roomTitle: string;
  propertyName: string;
  address: string;
  proposedSlots: string[];
  contactPhone: string;
  note: string;
}

export interface AiPendingAction {
  type: AiPendingActionType;
  status: AiPendingActionStatus;
  summary: string;
  payload: AiRepairTicketDraftPayload | AiViewingAppointmentDraftPayload;
  resultId?: string;
  resultPath?: string;
}

export interface AiMessageMetadata {
  aiStatus?: AiStatus;
  fallbackUsed?: boolean;
  foundRelevantData?: boolean;
  references?: AiAssistantReference[];
  suggestedLinks?: SuggestedLink[];
  roomCards?: AiRoomCard[];
  pendingAction?: AiPendingAction | null;
}

export interface AiAssistantHistoryMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: AiMessageMetadata | null;
  createdAt: string;
}

export interface AiAssistantStreamDoneResponse extends AiAssistantQueryResponse {
  assistantMessageId: string;
  roomCards: AiRoomCard[];
  pendingAction: AiPendingAction | null;
}

export interface AiUpdateActionStatusRequest {
  status: 'SUBMITTED' | 'CANCELLED';
  resultId?: string;
  resultPath?: string;
}

export interface AiRoomSearchRequest {
  query: string;
  page?: number;
  pageSize?: number;
}

export type AiRoomSearchMatchType = 'EXACT' | 'SIMILAR' | 'NONE';

export interface AiParsedRoomCriteria {
  minPrice: number | null;
  maxPrice: number | null;
  minArea: number | null;
  capacity: number | null;
  locationKeyword: string | null;
  amenities: string[];
  petFriendlyHint: boolean;
}

export interface AiRoomSearchItem {
  roomId: string;
  roomCode: string;
  title: string;
  monthlyRent: number;
  areaM2: number;
  maxOccupants: number;
  occupancyStatus: 'VACANT';
  coverImageUrl: string | null;
  address: string;
  propertyId: string;
  propertyName: string;
  amenities: string[];
  matchExplanation: string;
}

export interface AiRoomSearchPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface AiRoomSearchResponse {
  aiStatus: AiStatus;
  fallbackUsed: boolean;
  fallbackNotice?: string;
  matchType: AiRoomSearchMatchType;
  parsedCriteria: AiParsedRoomCriteria;
  rooms: AiRoomSearchItem[];
  pagination: AiRoomSearchPagination;
  suggestedAdjustments: string[];
  suggestedLinks: SuggestedLink[];
}

export interface AiMatchExplanationRequest {
  candidateProfileId: string;
}

export interface AiMatchExplanationResponse {
  aiStatus: AiStatus;
  fallbackUsed: boolean;
  fallbackNotice?: string;
  candidateProfileId: string;
  score: number;
  factors: CompatibilityFactor[];
  summary: string;
  highlights: string[];
  considerations: string[];
}

export interface AiRateLimitedError extends ApiError {
  retryAfterSeconds?: number;
}

export * from './components';

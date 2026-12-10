import type { ApiError } from '../../../types/api.types';
import type {
  ComplaintDetailErrorStateProps,
} from '../types/complaintDetailComponents';
import type {
  ComplaintDetailRecord,
  ComplaintDetailRoomContext,
  ComplaintDetailStatus,
  ComplaintEvidenceAttachment,
  ComplaintLinkedIncidentStatus,
  ComplaintLinkedIncidentSummary,
  ComplaintViewerRole,
} from '../types/complaintDetail.types';

/** Maximum number of evidence attachments accepted per complaint detail payload. */
export const MAX_COMPLAINT_ATTACHMENTS = 20;

const MAX_INLINE_DATA_IMAGE_LENGTH = 5 * 1024 * 1024;
const DEFAULT_RECEIVER_LABEL = 'Quản trị viên hệ thống (Admin) RentMate';
const MISSING_LABEL_FALLBACK = 'Chưa cập nhật';

const VALID_COMPLAINT_STATUSES: ReadonlySet<string> = new Set<ComplaintDetailStatus>([
  'PENDING_RECEPTION',
  'VERIFYING',
  'RESOLVED',
]);

const VALID_LINKED_INCIDENT_STATUSES: ReadonlySet<string> =
  new Set<ComplaintLinkedIncidentStatus>([
    'NEW',
    'IN_PROGRESS',
    'PENDING_INSPECTION',
    'CLOSED',
  ]);

const SAFE_RASTER_DATA_IMAGE_REGEX =
  /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

const BIDI_AND_CONTROL_SINGLE_LINE_REGEX = /[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;
const HAS_BIDI_OR_CONTROL_SINGLE_LINE_REGEX = /[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/;
const BIDI_AND_CONTROL_MULTI_LINE_REGEX =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

/**
 * Type guard verifying whether a value is a supported complaint detail status.
 */
export function isValidComplaintDetailStatus(value: unknown): value is ComplaintDetailStatus {
  return typeof value === 'string' && VALID_COMPLAINT_STATUSES.has(value);
}

/**
 * Type guard verifying whether a value is a supported linked incident status.
 */
export function isValidLinkedIncidentStatus(
  value: unknown
): value is ComplaintLinkedIncidentStatus {
  return typeof value === 'string' && VALID_LINKED_INCIDENT_STATUSES.has(value);
}

/**
 * Normalizes a complaint, incident, or contract identifier while blocking control/BiDi chars and dot-segments.
 */
export function normalizeComplaintDetailId(rawId: string | undefined): string {
  if (typeof rawId !== 'string') return '';
  const cleaned = rawId
    .replace(BIDI_AND_CONTROL_SINGLE_LINE_REGEX, '')
    .trim()
    .slice(0, 100)
    .trim();
  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return '';
  }
  return cleaned;
}

/**
 * Validates that an attachment URL is a safe relative path, https URL (or dev localhost http), or raster data image.
 */
export function isSafeComplaintAttachmentUrl(
  rawUrl: unknown,
  allowLocalHttp = Boolean((import.meta as { env?: { DEV?: boolean } })?.env?.DEV)
): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || HAS_BIDI_OR_CONTROL_SINGLE_LINE_REGEX.test(trimmed)) return false;

  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.startsWith('/\\');
  }

  if (SAFE_RASTER_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed.length <= MAX_INLINE_DATA_IMAGE_LENGTH;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) return false;
    if (parsed.protocol === 'https:') return true;
    if (
      allowLocalHttp &&
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Formats an attachment size value (string label or byte number) for display.
 */
export function formatComplaintAttachmentSize(rawSize: unknown): string {
  if (typeof rawSize === 'string' && rawSize.trim()) {
    return rawSize.replace(BIDI_AND_CONTROL_SINGLE_LINE_REGEX, '').trim().slice(0, 64);
  }
  if (typeof rawSize !== 'number' || !Number.isFinite(rawSize) || rawSize < 0) {
    return 'Không rõ dung lượng';
  }
  if (rawSize < 1024) return `${Math.round(rawSize)} B`;
  if (rawSize < 1024 * 1024) return `${Math.round(rawSize / 1024)} KB`;
  return `${(rawSize / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Determines whether a failed complaint detail query should retry (skips all 4xx client errors).
 */
export function shouldRetryComplaintDetailQuery(failureCount: number, error: unknown): boolean {
  const statusCode = (error as Partial<ApiError> | null)?.statusCode;
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return failureCount < 1;
}

/**
 * Maps session, route parameter, and HTTP failure codes to the matching UI error state variant.
 */
export function resolveComplaintErrorVariant(options: {
  hasSession: boolean;
  hasValidId: boolean;
  errorStatusCode?: number;
}): ComplaintDetailErrorStateProps['variant'] | null {
  if (!options.hasSession || options.errorStatusCode === 401) {
    return 'session';
  }
  if (!options.hasValidId) {
    return 'invalid-id';
  }
  if (
    options.errorStatusCode === 400 ||
    options.errorStatusCode === 403 ||
    options.errorStatusCode === 404
  ) {
    return 'not-found';
  }
  return options.errorStatusCode !== undefined ? 'fetch' : null;
}

/**
 * Checks whether a normalized linked incident summary represents a navigable incident record.
 */
export function hasNavigableLinkedIncident(incident: ComplaintLinkedIncidentSummary): boolean {
  if (Boolean(incident.id.trim())) return true;
  const code = incident.incidentCode.trim();
  return Boolean(code) && code !== MISSING_LABEL_FALLBACK;
}

function readCleanString(
  value: unknown,
  fallback = '',
  maxLen = 500,
  allowMultiline = false
): string {
  if (typeof value !== 'string') return fallback;
  const stripRegex = allowMultiline
    ? BIDI_AND_CONTROL_MULTI_LINE_REGEX
    : BIDI_AND_CONTROL_SINGLE_LINE_REGEX;
  const cleaned = value.replace(stripRegex, '').trim().slice(0, maxLen).trim();
  return cleaned || fallback;
}

function normalizeAttachmentItem(rawItem: unknown): ComplaintEvidenceAttachment | null {
  if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
    return null;
  }
  const item = rawItem as Record<string, unknown>;
  const id = readCleanString(item.id, '', 100);
  const fileName = readCleanString(item.fileName, '', 255);
  if (!id || !fileName) return null;

  const rawSizeInput = readCleanString(item.fileSizeLabel, '', 64) || item.fileSizeBytes;
  const normalized: ComplaintEvidenceAttachment = {
    id,
    fileName,
    fileSizeLabel: formatComplaintAttachmentSize(rawSizeInput),
  };

  const mimeType = readCleanString(item.mimeType, '', 120);
  if (mimeType) normalized.mimeType = mimeType;
  if (isSafeComplaintAttachmentUrl(item.fileUrl)) {
    normalized.fileUrl = item.fileUrl.trim();
  }
  const previewAlt = readCleanString(item.previewAlt, '', 255);
  if (previewAlt) normalized.previewAlt = previewAlt;

  return normalized;
}

function normalizeAttachments(rawAttachments: unknown): ComplaintEvidenceAttachment[] {
  if (!Array.isArray(rawAttachments)) return [];
  const items: ComplaintEvidenceAttachment[] = [];
  const seenIds = new Set<string>();

  for (const rawItem of rawAttachments.slice(0, MAX_COMPLAINT_ATTACHMENTS)) {
    const normalizedItem = normalizeAttachmentItem(rawItem);
    if (!normalizedItem || seenIds.has(normalizedItem.id)) continue;
    seenIds.add(normalizedItem.id);
    items.push(normalizedItem);
  }
  return items;
}

function normalizeLinkedIncident(rawIncident: unknown): ComplaintLinkedIncidentSummary {
  if (!rawIncident || typeof rawIncident !== 'object' || Array.isArray(rawIncident)) {
    return {
      id: '',
      incidentCode: MISSING_LABEL_FALLBACK,
      title: 'Sự cố liên quan',
      createdAt: MISSING_LABEL_FALLBACK,
      status: 'NEW',
      roomShortLabel: MISSING_LABEL_FALLBACK,
    };
  }
  const inc = rawIncident as Record<string, unknown>;
  const summary: ComplaintLinkedIncidentSummary = {
    id: readCleanString(inc.id, '', 100),
    incidentCode: readCleanString(inc.incidentCode, MISSING_LABEL_FALLBACK, 100),
    title: readCleanString(inc.title, 'Sự cố liên quan', 255),
    createdAt: readCleanString(inc.createdAt, MISSING_LABEL_FALLBACK, 64),
    status: isValidLinkedIncidentStatus(inc.status) ? inc.status : 'NEW',
    roomShortLabel: readCleanString(inc.roomShortLabel, MISSING_LABEL_FALLBACK, 64),
  };

  const contractCode = readCleanString(inc.contractCode, '', 100);
  const contractId = normalizeComplaintDetailId(
    typeof inc.contractId === 'string' ? inc.contractId : undefined
  );
  if (contractCode) summary.contractCode = contractCode;
  if (contractId) summary.contractId = contractId;
  return summary;
}

function normalizeRoomContext(rawRoom: unknown): ComplaintDetailRoomContext {
  if (!rawRoom || typeof rawRoom !== 'object' || Array.isArray(rawRoom)) {
    return {
      roomId: '',
      roomLabel: MISSING_LABEL_FALLBACK,
      address: MISSING_LABEL_FALLBACK,
      landlordName: MISSING_LABEL_FALLBACK,
    };
  }
  const room = rawRoom as Record<string, unknown>;
  const context: ComplaintDetailRoomContext = {
    roomId: readCleanString(room.roomId, '', 100),
    roomLabel: readCleanString(room.roomLabel, MISSING_LABEL_FALLBACK, 120),
    address: readCleanString(room.address, MISSING_LABEL_FALLBACK, 300),
    landlordName: readCleanString(room.landlordName, MISSING_LABEL_FALLBACK, 160),
  };

  const contractCode = readCleanString(room.contractCode, '', 100);
  const contractId = normalizeComplaintDetailId(
    typeof room.contractId === 'string' ? room.contractId : undefined
  );
  if (contractCode) context.contractCode = contractCode;
  if (contractId) context.contractId = contractId;
  return context;
}

/**
 * Validates and normalizes a raw `/complaints/:id` response object into a `ComplaintDetailRecord`.
 */
export function normalizeComplaintDetailRecord(raw: unknown): ComplaintDetailRecord {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Dữ liệu chi tiết khiếu nại từ máy chủ không đúng định dạng.');
  }
  const record = raw as Record<string, unknown>;
  const id = normalizeComplaintDetailId(typeof record.id === 'string' ? record.id : undefined);
  const complaintCode = readCleanString(record.complaintCode, '', 100);
  if (!id || !complaintCode) {
    throw new Error('Dữ liệu chi tiết khiếu nại từ máy chủ thiếu mã định danh.');
  }

  const viewerRole: ComplaintViewerRole =
    record.viewerRole === 'CO_RESIDENT' ? 'CO_RESIDENT' : 'PRIMARY_TENANT';

  const normalizedRecord: ComplaintDetailRecord = {
    id,
    complaintCode,
    title: readCleanString(record.title, 'Khiếu nại sự cố', 255),
    status: isValidComplaintDetailStatus(record.status) ? record.status : 'PENDING_RECEPTION',
    viewerRole,
    submittedAt: readCleanString(record.submittedAt, MISSING_LABEL_FALLBACK, 64),
    elapsedSinceIncidentLabel: readCleanString(
      record.elapsedSinceIncidentLabel,
      'Chưa ghi nhận',
      64
    ),
    receiverLabel: readCleanString(record.receiverLabel, DEFAULT_RECEIVER_LABEL, 200),
    detailedDescription: readCleanString(
      record.detailedDescription,
      'Chưa có mô tả chi tiết cho khiếu nại này.',
      4000,
      true
    ),
    statusNote: readCleanString(record.statusNote, '', 2000, true),
    attachments: normalizeAttachments(record.attachments),
    linkedIncident: normalizeLinkedIncident(record.linkedIncident),
    roomContext: normalizeRoomContext(record.roomContext),
  };

  const updatedAt = readCleanString(record.updatedAt, '', 64);
  if (updatedAt) normalizedRecord.updatedAt = updatedAt;
  return normalizedRecord;
}

/**
 * Looks up a mock complaint detail by either `id` or `complaintCode` (case-insensitive).
 */
export function findMockComplaintDetailById(
  recordsById: Readonly<Record<string, ComplaintDetailRecord>>,
  rawId: string
): ComplaintDetailRecord | null {
  const cleanId = normalizeComplaintDetailId(rawId).toLowerCase();
  if (!cleanId) return null;

  if (Object.hasOwn(recordsById, cleanId)) {
    return recordsById[cleanId];
  }
  for (const key of Object.keys(recordsById)) {
    const entry = recordsById[key];
    if (entry.id.toLowerCase() === cleanId || entry.complaintCode.toLowerCase() === cleanId) {
      return entry;
    }
  }
  return null;
}

import {
  isValidUuidV4,
  validateImageUploadFile,
  validatePagination,
} from '@/utils/contractValidators';

import type {
  ComplaintReasonCode,
  ManagedComplaintsListQueryParams,
  RequestComplaintEvidencePayload,
  ResolveComplaintPayload,
} from '../types';

const VALID_REASON_CODES: ReadonlySet<ComplaintReasonCode> = new Set([
  'UNRESOLVED_REPAIR_72H',
  'LIQUIDATION_DISPUTE',
  'FRAUD',
  'ILLEGAL_PRICE_CHANGE',
  'PROPERTY_MISREPRESENTATION',
  'OTHER',
]);

export function validateCreateComplaintPayload(payload: {
  originTicketId?: string;
  contractId?: string;
  targetRoomId?: string;
  targetUserId?: string;
  reason: ComplaintReasonCode;
  subject: string;
  description: string;
  evidence?: { type: string; size: number } | null;
}): string | null {
  const { originTicketId, contractId, targetRoomId, targetUserId } = payload;

  if (!originTicketId && !contractId && !targetRoomId && !targetUserId) {
    return 'Cần cung cấp ít nhất một đối tượng khiếu nại (originTicketId, contractId, targetRoomId hoặc targetUserId).';
  }
  if (originTicketId && contractId) {
    return 'Không được truyền đồng thời cả originTicketId và contractId.';
  }

  for (const [label, value] of [
    ['Mã phiếu sự cố', originTicketId],
    ['Mã hợp đồng', contractId],
    ['Mã phòng trọ', targetRoomId],
    ['Mã người dùng bị khiếu nại', targetUserId],
  ] as const) {
    if (value !== undefined && !isValidUuidV4(value)) {
      return `${label} không đúng định dạng UUID v4.`;
    }
  }

  if (!VALID_REASON_CODES.has(payload.reason)) {
    return 'Mã lý do khiếu nại không hợp lệ.';
  }

  const subject = payload.subject.trim();
  if (subject.length < 5 || subject.length > 150) {
    return 'Tiêu đề khiếu nại phải từ 5 đến 150 ký tự.';
  }

  const description = payload.description.trim();
  if (description.length < 10 || description.length > 2000) {
    return 'Nội dung mô tả khiếu nại phải từ 10 đến 2000 ký tự.';
  }

  if (payload.evidence) {
    return validateImageUploadFile(payload.evidence, 'Ảnh bằng chứng');
  }

  return null;
}

export function validateSubmitComplaintEvidencePayload(payload: {
  evidence?: { type: string; size: number } | null;
  evidenceNote?: string;
}): string | null {
  const hasFile = Boolean(payload.evidence);
  const note = payload.evidenceNote?.trim() ?? '';
  const hasNote = note.length > 0;

  if (!hasFile && !hasNote) {
    return 'Vui lòng đính kèm ảnh bằng chứng hoặc nhập ghi chú giải trình.';
  }
  if (payload.evidenceNote !== undefined && (note.length < 5 || note.length > 2000)) {
    return 'Ghi chú giải trình bằng chứng phải từ 5 đến 2000 ký tự.';
  }
  if (payload.evidence) {
    return validateImageUploadFile(payload.evidence, 'Ảnh bằng chứng bổ sung');
  }
  return null;
}

export function validateRequestEvidencePayload(
  payload: RequestComplaintEvidencePayload,
): string | null {
  if (!isValidUuidV4(payload.recipientUserId)) {
    return 'Mã người nhận không đúng định dạng UUID v4.';
  }
  const message = payload.message.trim();
  if (message.length < 10 || message.length > 1000) {
    return 'Nội dung yêu cầu bổ sung bằng chứng phải từ 10 đến 1000 ký tự.';
  }
  return null;
}

export function validateResolveComplaintPayload(
  payload: ResolveComplaintPayload,
): string | null {
  if (payload.status !== 'RESOLVED' && payload.status !== 'REJECTED') {
    return 'Quyết định cuối chỉ chấp nhận RESOLVED hoặc REJECTED.';
  }
  const resolution = payload.resolution.trim();
  if (resolution.length < 10 || resolution.length > 2000) {
    return 'Kết luận xử lý phải từ 10 đến 2000 ký tự.';
  }
  return null;
}

export function buildComplaintsListParams(
  params: ManagedComplaintsListQueryParams = {},
): ManagedComplaintsListQueryParams {
  const limitOrPageSize = params.limit ?? params.pageSize;
  const err = validatePagination(params.page, limitOrPageSize);
  if (err) throw new Error(err);
  if (params.page !== undefined && params.page > 10_000) {
    throw new Error('page tối đa 10000.');
  }

  const query: ManagedComplaintsListQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.contractId) {
    if (!isValidUuidV4(params.contractId)) {
      throw new Error('Mã hợp đồng không đúng định dạng UUID v4.');
    }
    query.contractId = params.contractId.trim();
  }
  if (params.originTicketId) {
    if (!isValidUuidV4(params.originTicketId)) {
      throw new Error('Mã phiếu sự cố không đúng định dạng UUID v4.');
    }
    query.originTicketId = params.originTicketId.trim();
  }
  if (params.keyword !== undefined) {
    const keyword = params.keyword.trim();
    if (keyword.length === 0 || keyword.length > 100) {
      throw new Error('Từ khóa tìm kiếm phải từ 1 đến 100 ký tự.');
    }
    query.keyword = keyword;
  }
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) {
    query.limit = params.limit;
  } else if (params.pageSize !== undefined) {
    query.pageSize = params.pageSize;
  }
  return query;
}

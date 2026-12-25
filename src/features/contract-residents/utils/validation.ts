import {
  isValidEmail,
  isValidUuidV4,
  isValidVnPhone,
  validatePagination,
} from '@/utils/contractValidators';

import type { ResidentInvitationsQueryParams } from '../types';

export function validateResidentIdentifier(identifier: string): string | null {
  const trimmed = identifier.trim();
  if (trimmed.length === 0) {
    return 'Vui lòng nhập email hoặc số điện thoại người được mời.';
  }
  if (isValidUuidV4(trimmed)) {
    return 'Không hỗ trợ mời bằng UUID; vui lòng nhập email hoặc số điện thoại.';
  }
  if (!isValidEmail(trimmed) && !isValidVnPhone(trimmed)) {
    return 'Định danh người được mời phải là email hoặc số điện thoại 10 chữ số bắt đầu bằng 0.';
  }
  return null;
}

export function buildResidentInvitationsParams(
  params: ResidentInvitationsQueryParams = {},
): ResidentInvitationsQueryParams {
  const limitOrPageSize = params.limit ?? params.pageSize;
  const err = validatePagination(params.page, limitOrPageSize);
  if (err) throw new Error(err);

  const query: ResidentInvitationsQueryParams = {};
  if (params.status) query.status = params.status;
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) {
    query.limit = params.limit;
  } else if (params.pageSize !== undefined) {
    query.pageSize = params.pageSize;
  }
  return query;
}

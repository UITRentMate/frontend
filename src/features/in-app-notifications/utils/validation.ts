import { validatePagination } from '@/utils/contractValidators';

import type { NotificationsListQueryParams } from '../types';

const EVENT_TYPE_REGEX = /^[A-Z0-9_]{1,40}$/;

export function buildNotificationsListParams(
  params: NotificationsListQueryParams = {},
): NotificationsListQueryParams {
  const limitOrPageSize = params.limit ?? params.pageSize;
  const err = validatePagination(params.page, limitOrPageSize);
  if (err) throw new Error(err);
  if (params.page !== undefined && params.page > 10_000) {
    throw new Error('page tối đa 10000.');
  }

  const query: NotificationsListQueryParams = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) {
    query.limit = params.limit;
  } else if (params.pageSize !== undefined) {
    query.pageSize = params.pageSize;
  }
  if (params.isRead !== undefined) query.isRead = params.isRead;
  if (params.category) query.category = params.category;
  if (params.eventType !== undefined) {
    const trimmed = params.eventType.trim();
    if (!EVENT_TYPE_REGEX.test(trimmed)) {
      throw new Error('eventType chỉ được gồm chữ in hoa, số và dấu gạch dưới (1–40 ký tự).');
    }
    query.eventType = trimmed;
  }
  return query;
}

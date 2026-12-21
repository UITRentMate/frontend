import { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { ENDPOINTS } from '@/api/endpoints';
import {
  MockHttpError,
  installMockAdapter,
  registerMockHandler,
  type MockRouteHandler,
} from '@/api/mockAdapter';
import { apiClient } from '@/lib/apiClient';
import type { ApiResponse } from '@/types';

import { mockLandlordUtilitiesService } from '../services/mockLandlordUtilitiesService';
import type { LandlordUtilitiesInvoicesOverview, RoomMeterReadingRow } from '../types';

function assertNotAborted(config: InternalAxiosRequestConfig): void {
  if (config.signal?.aborted) {
    throw new AxiosError('Request canceled', AxiosError.ERR_CANCELED, config);
  }
}

function toPayloadRecord(payload: unknown): Record<string, unknown> {
  if (payload === undefined) {
    return {};
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    throw new MockHttpError('Dữ liệu gửi lên không hợp lệ.', 400, 'Bad Request');
  }
  return payload as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, key: string, fallback = ''): string {
  const value = record[key];
  return typeof value === 'string' ? value : fallback;
}

function readNumber(record: Record<string, unknown>, key: string, fallback = 0): number {
  const value = record[key];
  return typeof value === 'number' && !Number.isNaN(value) ? value : fallback;
}

function readBoolean(record: Record<string, unknown>, key: string, fallback = false): boolean {
  const value = record[key];
  return typeof value === 'boolean' ? value : fallback;
}

function readStringArray(record: Record<string, unknown>, key: string): string[] {
  const value = record[key];
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function readMeterRows(record: Record<string, unknown>): RoomMeterReadingRow[] {
  const value = record.readings;
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is RoomMeterReadingRow => typeof item === 'object' && item !== null);
}

function rethrowAsHttpError(err: unknown): never {
  if (err instanceof MockHttpError) {
    throw err;
  }
  const status =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode?: number }).statusCode)
      : 400;
  const statusText =
    status === 404 ? 'Not Found' : status === 422 ? 'Unprocessable Entity' : 'Bad Request';
  const message = err instanceof Error ? err.message : 'Thao tác điện nước & hóa đơn thất bại.';
  throw new MockHttpError(message, status, statusText);
}

export const landlordUtilitiesMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.LANDLORD_UTILITIES_INVOICES.OVERVIEW;
  const isSaveMeters =
    method === 'post' && path === ENDPOINTS.LANDLORD_UTILITIES_INVOICES.SAVE_METERS_DRAFT;
  const isFinalizeMeters =
    method === 'post' && path === ENDPOINTS.LANDLORD_UTILITIES_INVOICES.FINALIZE_METERS;
  const isAddSurcharge =
    method === 'post' && path === ENDPOINTS.LANDLORD_UTILITIES_INVOICES.ADD_SURCHARGE;
  const isIssueBatch =
    method === 'post' && path === ENDPOINTS.LANDLORD_UTILITIES_INVOICES.ISSUE_BATCH;
  const isBatchApprove =
    method === 'post' && path === ENDPOINTS.LANDLORD_UTILITIES_INVOICES.BATCH_APPROVE;

  const approveMatch = /^\/landlord\/invoices\/([^/]+)\/approve$/.exec(path);
  const rejectMatch = /^\/landlord\/invoices\/([^/]+)\/reject$/.exec(path);
  const partialMatch = /^\/landlord\/invoices\/([^/]+)\/partial$/.exec(path);
  const remindMatch = /^\/landlord\/invoices\/([^/]+)\/remind$/.exec(path);

  const isMatched =
    isOverview ||
    isSaveMeters ||
    isFinalizeMeters ||
    isAddSurcharge ||
    isIssueBatch ||
    isBatchApprove ||
    Boolean(method === 'post' && (approveMatch || rejectMatch || partialMatch || remindMatch));

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  let data: ApiResponse<LandlordUtilitiesInvoicesOverview> | null = null;

  try {
    if (isOverview) {
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () => mockLandlordUtilitiesService.getOverview(),
        'Tải dữ liệu điện nước & hóa đơn thành công.',
      );
    } else if (isSaveMeters) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () => mockLandlordUtilitiesService.saveMetersDraft(readMeterRows(body)),
        'Đã lưu tạm nháp chỉ số điện nước.',
      );
    } else if (isFinalizeMeters) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () => mockLandlordUtilitiesService.finalizeMeters(readMeterRows(body)),
        'Đã hoàn tất chốt số công tơ toàn bộ 19 phòng!',
      );
    } else if (isAddSurcharge) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () =>
          mockLandlordUtilitiesService.addSurcharge({
            roomCode: readString(body, 'roomCode'),
            title: readString(body, 'title'),
            amountVnd: readNumber(body, 'amountVnd'),
            isDiscount: readBoolean(body, 'isDiscount'),
          }),
        'Đã cập nhật khoản điều chỉnh vào hóa đơn.',
      );
    } else if (isIssueBatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () =>
          mockLandlordUtilitiesService.issueBatchInvoices({
            roomCodes: readStringArray(body, 'roomCodes'),
            asDraft: readBoolean(body, 'asDraft'),
          }),
        readBoolean(body, 'asDraft')
          ? 'Đã lưu bản nháp hàng đợi phát hành.'
          : 'Đã phát hành hóa đơn định kỳ & gửi thông báo tới khách thuê.',
      );
    } else if (isBatchApprove) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () => mockLandlordUtilitiesService.batchApprovePayments(readStringArray(body, 'invoiceIds')),
        'Đã duyệt nhanh các khoản chuyển khoản vào sổ sách.',
      );
    } else if (approveMatch) {
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () => mockLandlordUtilitiesService.approvePayment(decodeURIComponent(approveMatch[1])),
        'Đã duyệt xác nhận thu đủ tiền hóa đơn.',
      );
    } else if (rejectMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () =>
          mockLandlordUtilitiesService.rejectTransfer({
            invoiceId: decodeURIComponent(rejectMatch[1]),
            reason: readString(body, 'reason'),
          }),
        'Đã từ chối bill & chuyển trạng thái hóa đơn về Chưa thanh toán.',
      );
    } else if (partialMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () =>
          mockLandlordUtilitiesService.recordPartialPayment({
            invoiceId: decodeURIComponent(partialMatch[1]),
            amountVnd: readNumber(body, 'amountVnd'),
            note: readString(body, 'note'),
          }),
        'Đã ghi nhận khoản thanh toán một phần.',
      );
    } else if (remindMatch) {
      data = await mockLandlordUtilitiesService.wrapApiOverview(
        () => mockLandlordUtilitiesService.sendReminder(decodeURIComponent(remindMatch[1])),
        'Đã gửi thông báo nhắc nộp tiền hóa đơn qua App/SMS RentMate.',
      );
    }
  } catch (err) {
    rethrowAsHttpError(err);
  }

  assertNotAborted(config);

  if (data === null) {
    return null;
  }

  return { data, status: 200, statusText: 'OK', headers: {}, config };
};

export function registerLandlordUtilitiesMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(landlordUtilitiesMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}

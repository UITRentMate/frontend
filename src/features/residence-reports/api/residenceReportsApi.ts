import { ENDPOINTS } from '@/api/endpoints';
import { apiClient } from '@/lib/apiClient';
import {
  assertUuid,
  extractSafeDownloadFilename,
  mapContractApiError,
} from '@/utils/contractValidators';

import type {
  ExportResidenceReportRequest,
  ExportResidenceReportResult,
  RemindResidenceInfoRequest,
  RemindResidenceInfoResponse,
  ResidenceReportFilterInput,
  ResidenceReportResponse,
} from '../types';
import {
  buildResidenceReportQueryParams,
  validateExportResidenceReportPayload,
  validateRemindResidencePayload,
} from '../utils/validation';

const RESIDENCE_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  PROPERTY_NOT_FOUND:
    'Khu trọ không tồn tại hoặc bạn không có quyền truy cập.',
  INVALID_RESIDENT_RECIPIENTS:
    'Danh sách người nhận chứa tài khoản không phải cư dân hiện tại của khu trọ này.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa hoặc chưa kích hoạt.',
  UNSUPPORTED_MEDIA_TYPE: 'Yêu cầu bắt buộc Content-Type: application/json.',
  FORBIDDEN: 'Chỉ Chủ trọ mới được phép truy cập báo cáo tạm trú.',
  VALIDATION_ERROR: 'Tham số báo cáo tạm trú không hợp lệ.',
};

function parseOptionalCount(raw: unknown): number | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
}

function readHeaderValue(headers: unknown, name: string): string | undefined {
  if (!headers || typeof headers !== 'object') return undefined;
  const headerObj = headers as { get?: (key: string) => unknown } & Record<string, unknown>;
  if (typeof headerObj.get === 'function') {
    const val = headerObj.get(name);
    if (typeof val === 'string') return val;
  }
  const direct = headerObj[name] ?? headerObj[name.toLowerCase()];
  return typeof direct === 'string' ? direct : undefined;
}

async function parseBlobErrorBody(
  blob: unknown,
): Promise<{
  code?: string;
  message?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}> {
  if (!(blob instanceof Blob)) return {};
  try {
    const text = await blob.text();
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as {
        code?: string;
        message?: string;
        traceId?: string;
        errors?: Record<string, string[]>;
      };
    }
  } catch {
    return {};
  }
  return {};
}

export function triggerResidenceReportDownload(
  result: Pick<ExportResidenceReportResult, 'blob' | 'filename'>,
): void {
  const url = URL.createObjectURL(result.blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = result.filename;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const residenceReportsApi = {
  async getPreview(
    propertyId: string,
    params?: ResidenceReportFilterInput,
    signal?: AbortSignal,
  ): Promise<ResidenceReportResponse> {
    const id = assertUuid(propertyId, 'Mã khu trọ');
    const query = buildResidenceReportQueryParams(params);
    try {
      const response = await apiClient.get<ResidenceReportResponse>(
        ENDPOINTS.RESIDENCE_REPORTS.PREVIEW(id),
        { params: query, signal },
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        RESIDENCE_ERROR_MESSAGES,
        'Không thể tải danh sách khai báo tạm trú.',
      );
    }
  },

  async exportReport(
    propertyId: string,
    payload: ExportResidenceReportRequest = {},
  ): Promise<ExportResidenceReportResult> {
    const id = assertUuid(propertyId, 'Mã khu trọ');
    const err = validateExportResidenceReportPayload(payload);
    if (err) throw new Error(err);

    const ext = payload.format === 'XLSX' ? 'xlsx' : 'csv';
    const fallbackFilename = `khai-bao-tam-tru.${ext}`;

    try {
      const response = await apiClient.post<Blob>(
        ENDPOINTS.RESIDENCE_REPORTS.EXPORT(id),
        payload,
        {
          responseType: 'blob',
          // Keep 401 going through silent refresh; parse JSON error blobs for other 4xx/5xx
          validateStatus: (status) =>
            status === 200 || (status >= 400 && status !== 401),
        },
      );

      if (response.status >= 400) {
        const errBody = await parseBlobErrorBody(response.data);
        throw mapContractApiError(
          { ...errBody, statusCode: response.status },
          RESIDENCE_ERROR_MESSAGES,
          'Không thể xuất file danh sách khai báo tạm trú.',
        );
      }

      const disposition = readHeaderValue(response.headers, 'content-disposition');
      const contentType =
        readHeaderValue(response.headers, 'content-type') ??
        (ext === 'xlsx'
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'text/csv; charset=utf-8');

      return {
        blob: response.data,
        filename: extractSafeDownloadFilename(disposition, fallbackFilename),
        contentType,
        rowCount: parseOptionalCount(
          readHeaderValue(response.headers, 'x-export-row-count'),
        ),
        missingCount: parseOptionalCount(
          readHeaderValue(response.headers, 'x-export-missing-count'),
        ),
      };
    } catch (error) {
      throw mapContractApiError(
        error,
        RESIDENCE_ERROR_MESSAGES,
        'Không thể xuất file danh sách khai báo tạm trú.',
      );
    }
  },

  async remindMissingInfo(
    propertyId: string,
    payload: RemindResidenceInfoRequest = {},
  ): Promise<RemindResidenceInfoResponse> {
    const id = assertUuid(propertyId, 'Mã khu trọ');
    const err = validateRemindResidencePayload(payload);
    if (err) throw new Error(err);

    const body: RemindResidenceInfoRequest = {
      ...(payload.residentUserIds !== undefined
        ? { residentUserIds: payload.residentUserIds.map((u) => u.trim()) }
        : {}),
      ...(payload.customMessage !== undefined
        ? { customMessage: payload.customMessage.trim() }
        : {}),
    };

    try {
      const response = await apiClient.post<RemindResidenceInfoResponse>(
        ENDPOINTS.RESIDENCE_REPORTS.REMIND(id),
        body,
      );
      return response.data;
    } catch (error) {
      throw mapContractApiError(
        error,
        RESIDENCE_ERROR_MESSAGES,
        'Không thể gửi thông báo nhắc bổ sung CCCD.',
      );
    }
  },
};

export default residenceReportsApi;

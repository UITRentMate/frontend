import { isValidUuidV4 } from '@/utils/contractValidators';

import type {
  ExportResidenceReportRequest,
  RemindResidenceInfoRequest,
  ResidenceReportFilterInput,
  ResidenceReportQueryParams,
} from '../types';

const MAX_UUID_LIST = 200;
const MAX_DAYS = 3650;
const MAX_CUSTOM_MESSAGE_LENGTH = 300;

function validateUuidArray(ids: string[], label: string): string | null {
  if (ids.length === 0) {
    return `${label} phải có ít nhất 1 phần tử nếu được truyền.`;
  }
  if (ids.length > MAX_UUID_LIST) {
    return `${label} tối đa ${MAX_UUID_LIST} phần tử.`;
  }
  for (const id of ids) {
    if (!isValidUuidV4(id)) {
      return `${label} chứa UUID v4 không hợp lệ.`;
    }
  }
  return null;
}

function validateRecentDays(days: number): string | null {
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) {
    return `newResidentsWithinDays phải là số nguyên từ 1 đến ${MAX_DAYS}.`;
  }
  return null;
}

export function buildResidenceReportQueryParams(
  params: ResidenceReportFilterInput = {},
): ResidenceReportQueryParams {
  const query: ResidenceReportQueryParams = {};

  if (params.roomIds !== undefined) {
    const err = validateUuidArray(params.roomIds, 'roomIds');
    if (err) throw new Error(err);
    query.roomIds = params.roomIds.map((id) => id.trim()).join(',');
  }

  if (params.residentUserIds !== undefined) {
    const err = validateUuidArray(params.residentUserIds, 'residentUserIds');
    if (err) throw new Error(err);
    query.residentUserIds = params.residentUserIds
      .map((id) => id.trim())
      .join(',');
  }

  if (params.newResidentsWithinDays !== undefined) {
    const err = validateRecentDays(params.newResidentsWithinDays);
    if (err) throw new Error(err);
    query.newResidentsWithinDays = params.newResidentsWithinDays;
  }

  if (params.onlyMissingData !== undefined) {
    query.onlyMissingData = params.onlyMissingData;
  }

  return query;
}

export function validateExportResidenceReportPayload(
  payload: ExportResidenceReportRequest = {},
): string | null {
  if (
    payload.format !== undefined &&
    payload.format !== 'CSV' &&
    payload.format !== 'XLSX'
  ) {
    return 'Định dạng xuất file chỉ chấp nhận CSV hoặc XLSX.';
  }
  if (payload.roomIds !== undefined) {
    const err = validateUuidArray(payload.roomIds, 'roomIds');
    if (err) return err;
  }
  if (payload.residentUserIds !== undefined) {
    const err = validateUuidArray(payload.residentUserIds, 'residentUserIds');
    if (err) return err;
  }
  if (payload.newResidentsWithinDays !== undefined) {
    return validateRecentDays(payload.newResidentsWithinDays);
  }
  return null;
}

export function validateRemindResidencePayload(
  payload: RemindResidenceInfoRequest = {},
): string | null {
  if (payload.residentUserIds !== undefined) {
    const err = validateUuidArray(payload.residentUserIds, 'residentUserIds');
    if (err) return err;
  }
  if (payload.customMessage !== undefined) {
    if (payload.customMessage.length > MAX_CUSTOM_MESSAGE_LENGTH) {
      return `Lời nhắn nhắc nhở không được vượt quá ${MAX_CUSTOM_MESSAGE_LENGTH} ký tự.`;
    }
    if (payload.customMessage.trim().length === 0) {
      return 'Lời nhắn nhắc nhở không được chỉ chứa khoảng trắng.';
    }
  }
  return null;
}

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

import { mockLandlordContractsService } from '../services/mockLandlordContractsService';
import type {
  CreateOrUpdateContractInput,
  HandoverChecklistItem,
  LandlordContractsOverview,
  RenewalTermOption,
  RoomReleaseStatus,
} from '../types';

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
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function readChecklist(record: Record<string, unknown>): HandoverChecklistItem[] {
  const raw = record.checklist;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is HandoverChecklistItem => typeof item === 'object' && item !== null);
}

function readContractInput(body: Record<string, unknown>): CreateOrUpdateContractInput {
  return {
    contractId: typeof body.contractId === 'string' ? body.contractId : undefined,
    roomCode: readString(body, 'roomCode'),
    tenantName: readString(body, 'tenantName'),
    tenantPhone: readString(body, 'tenantPhone'),
    tenantEmail: readString(body, 'tenantEmail'),
    tenantCccd: readString(body, 'tenantCccd'),
    durationMonths: readNumber(body, 'durationMonths', 12),
    startDateIso: readString(body, 'startDateIso'),
    endDateIso: readString(body, 'endDateIso'),
    monthlyRentVnd: readNumber(body, 'monthlyRentVnd'),
    depositVnd: readNumber(body, 'depositVnd'),
    electricityRateVnd: readNumber(body, 'electricityRateVnd', 3500),
    waterRateVnd: readNumber(body, 'waterRateVnd', 20000),
    paymentDueDayLabel: readString(body, 'paymentDueDayLabel', 'Ngày 05 hàng tháng'),
    initialElectricReading: readNumber(body, 'initialElectricReading'),
    initialWaterReading: readNumber(body, 'initialWaterReading'),
    electricMeterPhotoUrl:
      typeof body.electricMeterPhotoUrl === 'string' ? body.electricMeterPhotoUrl : undefined,
    waterMeterPhotoUrl:
      typeof body.waterMeterPhotoUrl === 'string' ? body.waterMeterPhotoUrl : undefined,
    includePropertyRules: readBoolean(body, 'includePropertyRules', true),
    extraAgreement: readString(body, 'extraAgreement'),
  };
}

function rethrowAsHttpError(err: unknown): never {
  if (err instanceof MockHttpError) {
    throw err;
  }
  const status =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode?: number }).statusCode)
      : 400;
  const message = err instanceof Error ? err.message : 'Thao tác hợp đồng thất bại.';
  throw new MockHttpError(message, status, status === 404 ? 'Not Found' : 'Bad Request');
}

export const landlordContractsMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.LANDLORD_CONTRACTS.OVERVIEW;
  const isCreate = method === 'post' && path === ENDPOINTS.LANDLORD_CONTRACTS.CREATE;

  const draftMatch = /^\/landlord\/contracts\/([^/]+)\/draft$/.exec(path);
  const signMatch = /^\/landlord\/contracts\/([^/]+)\/sign$/.exec(path);
  const renewDraftMatch = /^\/landlord\/contracts\/([^/]+)\/renew-draft$/.exec(path);
  const renewMatch = /^\/landlord\/contracts\/([^/]+)\/renew$/.exec(path);
  const handoverDraftMatch = /^\/landlord\/contracts\/([^/]+)\/handover-draft$/.exec(path);
  const handoverMatch = /^\/landlord\/contracts\/([^/]+)\/handover$/.exec(path);
  const settleDraftMatch = /^\/landlord\/contracts\/([^/]+)\/settle-deposit-draft$/.exec(path);
  const settleMatch = /^\/landlord\/contracts\/([^/]+)\/settle-deposit$/.exec(path);
  const unilateralMatch = /^\/landlord\/contracts\/([^/]+)\/unilateral-terminate$/.exec(path);

  const isMatched =
    isOverview ||
    isCreate ||
    Boolean(
      method === 'post' &&
        (draftMatch ||
          signMatch ||
          renewDraftMatch ||
          renewMatch ||
          handoverDraftMatch ||
          handoverMatch ||
          settleDraftMatch ||
          settleMatch ||
          unilateralMatch),
    );

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  let data: ApiResponse<LandlordContractsOverview> | null = null;

  try {
    if (isOverview) {
      data = await mockLandlordContractsService.wrapApiOverview(
        () => mockLandlordContractsService.getOverview(),
        'Tải danh sách hợp đồng thuê thành công.',
      );
    } else if (isCreate) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.createContract(readContractInput(body), {
            asDraft: readBoolean(body, 'asDraft'),
          }),
        'Đã tạo hợp đồng thuê mới.',
      );
    } else if (draftMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.saveContractDraft(
            decodeURIComponent(draftMatch[1]),
            readContractInput(body),
          ),
        'Đã lưu bản thảo hợp đồng.',
      );
    } else if (signMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.signAndSendContract(
            decodeURIComponent(signMatch[1]),
            readContractInput(body),
          ),
        'Đã ký số và gửi hợp đồng cho người thuê.',
      );
    } else if (renewDraftMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.saveRenewalDraft({
            contractId: decodeURIComponent(renewDraftMatch[1]),
            termOption: (readString(body, 'termOption', '12m') as RenewalTermOption) || '12m',
            newStartDateIso: readString(body, 'newStartDateIso'),
            newEndDateIso: readString(body, 'newEndDateIso'),
            newMonthlyRentVnd: readNumber(body, 'newMonthlyRentVnd'),
            newDepositVnd: readNumber(body, 'newDepositVnd'),
            extraAgreement: readString(body, 'extraAgreement'),
          }),
        'Đã lưu bản thảo gia hạn.',
      );
    } else if (renewMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.submitRenewal({
            contractId: decodeURIComponent(renewMatch[1]),
            termOption: (readString(body, 'termOption', '12m') as RenewalTermOption) || '12m',
            newStartDateIso: readString(body, 'newStartDateIso'),
            newEndDateIso: readString(body, 'newEndDateIso'),
            newMonthlyRentVnd: readNumber(body, 'newMonthlyRentVnd'),
            newDepositVnd: readNumber(body, 'newDepositVnd'),
            extraAgreement: readString(body, 'extraAgreement'),
          }),
        'Đã gửi đề xuất gia hạn hợp đồng.',
      );
    } else if (handoverDraftMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.saveHandoverDraft({
            contractId: decodeURIComponent(handoverDraftMatch[1]),
            electricNewReading: readNumber(body, 'electricNewReading'),
            waterNewReading: readNumber(body, 'waterNewReading'),
            electricPhotoUrl: readString(body, 'electricPhotoUrl'),
            waterPhotoUrl: readString(body, 'waterPhotoUrl'),
            checklist: readChecklist(body),
            tenantConfirmed: readBoolean(body, 'tenantConfirmed'),
          }),
        'Đã lưu nháp biên bản bàn giao.',
      );
    } else if (handoverMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.completeHandover({
            contractId: decodeURIComponent(handoverMatch[1]),
            electricNewReading: readNumber(body, 'electricNewReading'),
            waterNewReading: readNumber(body, 'waterNewReading'),
            electricPhotoUrl: readString(body, 'electricPhotoUrl'),
            waterPhotoUrl: readString(body, 'waterPhotoUrl'),
            checklist: readChecklist(body),
            tenantConfirmed: readBoolean(body, 'tenantConfirmed'),
          }),
        'Đã hoàn tất bàn giao phòng & kết chuyển cọc.',
      );
    } else if (settleDraftMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.saveSettlementDraft({
            contractId: decodeURIComponent(settleDraftMatch[1]),
            releaseStatus: (readString(body, 'releaseStatus', 'vacant') as RoomReleaseStatus) || 'vacant',
            bothPartiesAgreed: readBoolean(body, 'bothPartiesAgreed'),
            receiptTransactionCode: readString(body, 'receiptTransactionCode'),
          }),
        'Đã lưu bản thảo quyết toán cọc.',
      );
    } else if (settleMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.completeSettlement({
            contractId: decodeURIComponent(settleMatch[1]),
            releaseStatus: (readString(body, 'releaseStatus', 'vacant') as RoomReleaseStatus) || 'vacant',
            bothPartiesAgreed: readBoolean(body, 'bothPartiesAgreed'),
            receiptTransactionCode: readString(body, 'receiptTransactionCode'),
          }),
        'Đã hoàn tất thanh lý & quyết toán tiền cọc.',
      );
    } else if (unilateralMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordContractsService.wrapApiOverview(
        () =>
          mockLandlordContractsService.unilateralTerminate({
            contractId: decodeURIComponent(unilateralMatch[1]),
            inspectionPdfName: readString(body, 'inspectionPdfName'),
            roomConditionPhotos: readStringArray(body, 'roomConditionPhotos'),
            landlordDeclared: readBoolean(body, 'landlordDeclared'),
          }),
        'Đã kích hoạt đơn phương thanh lý hợp đồng.',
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

export function registerLandlordContractsMockAdapter(): () => void {
  const unregisterHandler = registerMockHandler(landlordContractsMockHandler);
  const uninstallAdapter = installMockAdapter(apiClient);
  return () => {
    unregisterHandler();
    uninstallAdapter();
  };
}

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

import { mockLandlordDebtService } from '../services/mockLandlordDebtService';
import type { LandlordDebtLedgerOverview } from '../types';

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
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function readBoolean(record: Record<string, unknown>, key: string): boolean {
  return record[key] === true;
}

export const landlordDebtMockHandler: MockRouteHandler = async ({
  method,
  path,
  payload,
  config,
}) => {
  const isOverview = method === 'get' && path === ENDPOINTS.LANDLORD_DEBT_LEDGER.OVERVIEW;
  const isBatchRemind = method === 'post' && path === ENDPOINTS.LANDLORD_DEBT_LEDGER.BATCH_REMIND;

  const remindMatch = /^\/landlord\/debt-ledger\/([^/]+)\/remind$/.exec(path);
  const waiveMatch = /^\/landlord\/debt-ledger\/([^/]+)\/waive-penalty$/.exec(path);
  const paymentMatch = /^\/landlord\/debt-ledger\/([^/]+)\/payments$/.exec(path);
  const sendReceiptMatch = /^\/landlord\/debt-ledger\/([^/]+)\/receipts\/([^/]+)\/send-app$/.exec(
    path,
  );
  const evidenceMatch = /^\/landlord\/debt-ledger\/([^/]+)\/liquidation-evidence$/.exec(path);
  const liquidateMatch = /^\/landlord\/debt-ledger\/([^/]+)\/liquidate$/.exec(path);

  const isMatched =
    isOverview ||
    isBatchRemind ||
    Boolean(method === 'post' && remindMatch) ||
    Boolean(method === 'post' && waiveMatch) ||
    Boolean(method === 'post' && paymentMatch) ||
    Boolean(method === 'post' && sendReceiptMatch) ||
    Boolean(method === 'patch' && evidenceMatch) ||
    Boolean(method === 'post' && liquidateMatch);

  if (!isMatched) {
    return null;
  }

  assertNotAborted(config);

  let data: LandlordDebtLedgerOverview | null = null;

  try {
    if (isOverview) {
      data = await mockLandlordDebtService.getOverview();
    } else if (isBatchRemind) {
      const body = toPayloadRecord(payload);
      const recordIds = Array.isArray(body.recordIds)
        ? body.recordIds.filter((item): item is string => typeof item === 'string')
        : [];
      data = await mockLandlordDebtService.sendBatchReminders(recordIds);
    } else if (method === 'post' && remindMatch) {
      const body = toPayloadRecord(payload);
      const rawChannel = readString(body, 'channel', 'SMS');
      const channel =
        rawChannel === 'Zalo' || rawChannel === 'App' || rawChannel === 'SMS' ? rawChannel : 'SMS';
      data = await mockLandlordDebtService.sendReminder({
        recordId: decodeURIComponent(remindMatch[1]),
        channel,
        message: readString(body, 'message') || undefined,
      });
    } else if (method === 'post' && waiveMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordDebtService.waivePenalty({
        recordId: decodeURIComponent(waiveMatch[1]),
        waiveAmountVnd: readNumber(body, 'waiveAmountVnd', 0),
        reason: readString(body, 'reason'),
      });
    } else if (method === 'post' && paymentMatch) {
      const body = toPayloadRecord(payload);
      const methodRaw = readString(body, 'method', 'bank_transfer');
      data = await mockLandlordDebtService.recordPayment({
        recordId: decodeURIComponent(paymentMatch[1]),
        amountVnd: readNumber(body, 'amountVnd', 0),
        method: methodRaw === 'cash' ? 'cash' : 'bank_transfer',
        paidDate: readString(body, 'paidDate'),
        note: readString(body, 'note'),
        billImageUrl: readString(body, 'billImageUrl') || undefined,
        printAfterSave: readBoolean(body, 'printAfterSave'),
      });
    } else if (method === 'post' && sendReceiptMatch) {
      data = await mockLandlordDebtService.sendReceiptToApp(
        decodeURIComponent(sendReceiptMatch[1]),
        decodeURIComponent(sendReceiptMatch[2]),
      );
    } else if (method === 'patch' && evidenceMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordDebtService.updateLiquidationEvidence({
        recordId: decodeURIComponent(evidenceMatch[1]),
        evidenceId: readString(body, 'evidenceId'),
        fileName: readString(body, 'fileName'),
        imageUrl: readString(body, 'imageUrl'),
      });
    } else if (method === 'post' && liquidateMatch) {
      const body = toPayloadRecord(payload);
      data = await mockLandlordDebtService.liquidateBadDebt({
        recordId: decodeURIComponent(liquidateMatch[1]),
        confirmedNotice: readBoolean(body, 'confirmedNotice'),
        confirmedLiability: readBoolean(body, 'confirmedLiability'),
        cleaningFeeVnd:
          typeof body.cleaningFeeVnd === 'number' ? body.cleaningFeeVnd : undefined,
      });
    }
  } catch (error: unknown) {
    if (error instanceof MockHttpError) {
      throw error;
    }
    const status =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? Number((error as { statusCode?: number }).statusCode) || 422
        : 422;
    const message =
      error instanceof Error ? error.message : 'Không thể xử lý yêu cầu sổ công nợ.';
    throw new MockHttpError(message, status, status === 404 ? 'Not Found' : 'Unprocessable Entity');
  }

  if (!data) {
    return null;
  }

  const envelope: ApiResponse<LandlordDebtLedgerOverview> = {
    success: true,
    message: 'OK',
    data,
    timestamp: new Date().toISOString(),
  };

  return {
    data: envelope,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
};

export function registerLandlordDebtMockAdapter(): () => void {
  const unregister = registerMockHandler(landlordDebtMockHandler);
  const cleanupAdapter = installMockAdapter(apiClient);
  return () => {
    unregister();
    cleanupAdapter();
  };
}

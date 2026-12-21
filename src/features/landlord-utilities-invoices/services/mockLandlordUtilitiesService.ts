import type { ApiResponse } from '@/types';

import type {
  AddSurchargeInput,
  BatchInvoiceDraftItem,
  InvoiceLineItem,
  IssueBatchInvoicesInput,
  LandlordPeriodicInvoice,
  LandlordUtilitiesInvoicesOverview,
  RecordPartialPaymentInput,
  RejectTransferInput,
  RoomMeterReadingRow,
} from '../types';
import {
  calculateMeterRowMetrics,
  formatCompactK,
  formatVnd,
  validateMeterBatchReady,
  validatePartialPaymentInput,
  validateSurchargeInput,
} from '../utils/helpers';
import { createMockLandlordUtilitiesOverview, recomputeUtilitiesSummary } from './mockData';

function buildSummaryDetailsLines(
  rentAmountVnd: number,
  electricCostVnd: number,
  waterCostVnd: number,
  fixedServiceVnd: number,
  adjustmentDeltaVnd: number,
): string[] {
  const lines = [
    `Phòng: ${formatCompactK(rentAmountVnd)} + Điện: ${formatCompactK(electricCostVnd)}`,
    `Nước: ${formatCompactK(waterCostVnd)} + Dịch vụ: ${formatCompactK(fixedServiceVnd)}`,
  ];
  if (adjustmentDeltaVnd !== 0) {
    lines.push(
      adjustmentDeltaVnd > 0
        ? `Phụ thu / Nợ cũ: +${formatVnd(adjustmentDeltaVnd)}`
        : `Chiết khấu: -${formatVnd(Math.abs(adjustmentDeltaVnd))}`,
    );
  }
  return lines;
}

function buildSyncedInvoiceFromBatch(
  inv: LandlordPeriodicInvoice,
  draft: BatchInvoiceDraftItem,
  meter?: RoomMeterReadingRow,
): LandlordPeriodicInvoice {
  const electricOld = meter?.electricOld ?? inv.electricOld;
  const electricNew = meter?.electricNew ?? electricOld + draft.electricUsedKwh;
  const waterRate = meter?.waterRateVnd ?? 15000;
  const waterPerPerson = meter?.waterPerPersonVnd ?? 50000;
  const occupants = meter?.occupantsCount ?? inv.waterOccupants ?? 1;
  const isMeteredWater = (meter?.waterMode ?? inv.waterMode) === 'metered';

  const baseItems: InvoiceLineItem[] = [
    {
      id: `li-${inv.roomCode.replace('.', '').toLowerCase()}-rent`,
      kind: 'rent',
      title: 'Tiền thuê phòng định kỳ',
      subtitle: `Hợp đồng ${inv.contractCode}`,
      basisLabel: 'Tròn tháng',
      unitPriceLabel: formatVnd(draft.rentVnd),
      amountVnd: draft.rentVnd,
    },
    {
      id: `li-${inv.roomCode.replace('.', '').toLowerCase()}-elec`,
      kind: 'electric',
      title: 'Tiền điện sinh hoạt',
      subtitle: `Công tơ ${inv.roomCode}`,
      basisLabel: `${electricOld} → ${electricNew} (${draft.electricUsedKwh} kWh)`,
      unitPriceLabel: `${formatVnd(inv.electricRateVnd)}/kWh`,
      amountVnd: draft.electricCostVnd,
      ocrVerified: meter?.ocrScanned ?? false,
      photoUrl: meter?.meterPhotoUrl ?? inv.electricMeterPhotoUrl,
    },
    {
      id: `li-${inv.roomCode.replace('.', '').toLowerCase()}-water`,
      kind: 'water',
      title: isMeteredWater ? 'Tiền nước đồng hồ' : `Tiền nước sinh hoạt (Khoán ${occupants} người)`,
      subtitle: isMeteredWater ? 'Đồng hồ nước riêng' : `${occupants} nhân khẩu thường trú`,
      basisLabel: isMeteredWater
        ? `${meter?.waterOld ?? inv.waterOld ?? 0} → ${meter?.waterNew ?? inv.waterNew ?? 0} (${draft.waterUsedM3 ?? 0} m³)`
        : `${occupants} người`,
      unitPriceLabel: isMeteredWater ? `${formatVnd(waterRate)}/m³` : `${formatVnd(waterPerPerson)}/người`,
      amountVnd: draft.waterCostVnd,
      photoUrl: meter?.waterPhotoUrl,
    },
  ];

  if (draft.serviceVnd > 0) {
    baseItems.push({
      id: `li-${inv.roomCode.replace('.', '').toLowerCase()}-svc`,
      kind: 'service',
      title: 'Dịch vụ chung & Vệ sinh',
      subtitle: 'Internet, Rác & Vệ sinh hành lang',
      basisLabel: 'Gói cố định',
      unitPriceLabel: formatVnd(draft.serviceVnd),
      amountVnd: draft.serviceVnd,
    });
  }

  const preservedAdjustments = inv.lineItems.filter(
    (li) => li.kind === 'surcharge' || li.kind === 'discount' || li.kind === 'penalty',
  );

  const adjustmentSumInLines = preservedAdjustments.reduce((sum, li) => sum + li.amountVnd, 0);
  if (draft.priorDebtAndSurchargeVnd !== 0 && adjustmentSumInLines === 0) {
    preservedAdjustments.push({
      id: `li-${inv.roomCode.replace('.', '').toLowerCase()}-adj-sync`,
      kind: draft.priorDebtAndSurchargeVnd > 0 ? 'surcharge' : 'discount',
      title: draft.surchargeReason || 'Phụ thu / Nợ kỳ trước chuyển sang',
      subtitle: 'Đồng bộ từ hàng đợi phát hành',
      basisLabel: 'Theo kỳ đối soát',
      unitPriceLabel: formatVnd(draft.priorDebtAndSurchargeVnd),
      amountVnd: draft.priorDebtAndSurchargeVnd,
    });
  }

  return {
    ...inv,
    electricOld,
    electricNew,
    electricUsedKwh: draft.electricUsedKwh,
    electricCostVnd: draft.electricCostVnd,
    electricMeterPhotoUrl: meter?.meterPhotoUrl ?? inv.electricMeterPhotoUrl,
    waterOld: isMeteredWater ? (meter?.waterOld ?? inv.waterOld) : undefined,
    waterNew: isMeteredWater ? (meter?.waterNew ?? inv.waterNew) : undefined,
    waterUsedM3: isMeteredWater ? (draft.waterUsedM3 ?? inv.waterUsedM3) : undefined,
    waterCostVnd: draft.waterCostVnd,
    rentAmountVnd: draft.rentVnd,
    fixedServiceVnd: draft.serviceVnd,
    totalAmountVnd: draft.totalAmountVnd,
    lineItems: [...baseItems, ...preservedAdjustments],
    summaryDetailsLines: buildSummaryDetailsLines(
      draft.rentVnd,
      draft.electricCostVnd,
      draft.waterCostVnd,
      draft.serviceVnd,
      draft.priorDebtAndSurchargeVnd,
    ),
    status: inv.status === 'paid' || inv.status === 'pending_approval' ? inv.status : 'unpaid',
  };
}

class MockLandlordUtilitiesService {
  private overview: LandlordUtilitiesInvoicesOverview = createMockLandlordUtilitiesOverview();

  reset(): void {
    this.overview = createMockLandlordUtilitiesOverview();
  }

  private buildSnapshot(): LandlordUtilitiesInvoicesOverview {
    return {
      ...this.overview,
      summary: recomputeUtilitiesSummary(
        this.overview.meterReadings,
        this.overview.batchQueue,
        this.overview.invoices,
        this.overview.metersFinalized,
      ),
      meterReadings: this.overview.meterReadings.map((r) => ({ ...r })),
      batchQueue: this.overview.batchQueue.map((b) => ({ ...b })),
      invoices: this.overview.invoices.map((inv) => ({
        ...inv,
        lineItems: inv.lineItems.map((li) => ({ ...li })),
        transferProof: inv.transferProof ? { ...inv.transferProof } : undefined,
      })),
    };
  }

  private findInvoiceIndex(invoiceId: string): number {
    const index = this.overview.invoices.findIndex((item) => item.id === invoiceId);
    if (index === -1) {
      throw Object.assign(new Error(`Không tìm thấy hóa đơn mã ${invoiceId}.`), {
        statusCode: 404,
      });
    }
    return index;
  }

  async getOverview(): Promise<LandlordUtilitiesInvoicesOverview> {
    return this.buildSnapshot();
  }

  async saveMetersDraft(
    readings: RoomMeterReadingRow[],
  ): Promise<LandlordUtilitiesInvoicesOverview> {
    this.overview.meterReadings = readings.map((r) => ({ ...r }));
    return this.getOverview();
  }

  async finalizeMeters(
    readings: RoomMeterReadingRow[],
  ): Promise<LandlordUtilitiesInvoicesOverview> {
    const error = validateMeterBatchReady(readings);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 422 });
    }

    this.overview.meterReadings = readings.map((row) => ({ ...row, isLocked: true }));
    this.overview.metersFinalized = true;

    // Sync locked meter consumption directly into batchQueue items
    const meterMap = Object.fromEntries(readings.map((row) => [row.roomCode, row]));
    this.overview.batchQueue = this.overview.batchQueue.map((draft) => {
      const meter = meterMap[draft.roomCode];
      if (!meter) {
        return draft;
      }
      const calc = calculateMeterRowMetrics(meter);
      const totalAmountVnd =
        draft.rentVnd +
        draft.serviceVnd +
        calc.electricCostVnd +
        calc.waterCostVnd +
        draft.priorDebtAndSurchargeVnd;
      return {
        ...draft,
        electricUsedKwh: calc.electricUsedKwh,
        electricCostVnd: calc.electricCostVnd,
        waterUsedM3: calc.waterUsedM3 ?? undefined,
        waterCostVnd: calc.waterCostVnd,
        totalAmountVnd,
      };
    });

    return this.getOverview();
  }

  async addSurcharge(input: AddSurchargeInput): Promise<LandlordUtilitiesInvoicesOverview> {
    const error = validateSurchargeInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }

    const signedDelta = input.isDiscount ? -Math.abs(input.amountVnd) : Math.abs(input.amountVnd);

    const queueIndex = this.overview.batchQueue.findIndex(
      (item) => item.roomCode === input.roomCode,
    );
    if (queueIndex === -1) {
      throw Object.assign(new Error(`Không tìm thấy phòng ${input.roomCode} trong hàng đợi.`), {
        statusCode: 404,
      });
    }

    const currentQueue = this.overview.batchQueue[queueIndex];
    const nextExtra = currentQueue.priorDebtAndSurchargeVnd + signedDelta;
    this.overview.batchQueue[queueIndex] = {
      ...currentQueue,
      priorDebtAndSurchargeVnd: nextExtra,
      surchargeReason: input.title.trim(),
      totalAmountVnd: Math.max(0, currentQueue.totalAmountVnd + signedDelta),
      controlStatus: nextExtra > 0 ? 'carryover' : 'eligible',
    };

    const invIndex = this.overview.invoices.findIndex((item) => item.roomCode === input.roomCode);
    if (invIndex !== -1) {
      const inv = this.overview.invoices[invIndex];
      const nextTotal = Math.max(0, inv.totalAmountVnd + signedDelta);
      const nextSurchargeVnd = inv.surchargeVnd + (input.isDiscount ? 0 : Math.abs(input.amountVnd));
      const nextDiscountVnd = inv.discountVnd + (input.isDiscount ? Math.abs(input.amountVnd) : 0);
      this.overview.invoices[invIndex] = {
        ...inv,
        surchargeVnd: nextSurchargeVnd,
        discountVnd: nextDiscountVnd,
        totalAmountVnd: nextTotal,
        summaryDetailsLines: buildSummaryDetailsLines(
          inv.rentAmountVnd,
          inv.electricCostVnd,
          inv.waterCostVnd,
          inv.fixedServiceVnd,
          nextSurchargeVnd + inv.latePenaltyVnd + inv.priorDebtVnd - nextDiscountVnd,
        ),
        lineItems: [
          ...inv.lineItems,
          {
            id: `li-adj-${Date.now()}`,
            kind: input.isDiscount ? 'discount' : 'surcharge',
            title: input.title.trim(),
            subtitle: input.isDiscount ? 'Chiết khấu / Giảm trừ' : 'Phụ phí phát sinh',
            basisLabel: 'Điều chỉnh bởi Chủ trọ',
            unitPriceLabel: `${signedDelta.toLocaleString('vi-VN')} đ`,
            amountVnd: signedDelta,
          },
        ],
      };
    }

    return this.getOverview();
  }

  async issueBatchInvoices(
    input: IssueBatchInvoicesInput,
  ): Promise<LandlordUtilitiesInvoicesOverview> {
    if (input.roomCodes.length === 0) {
      throw Object.assign(new Error('Vui lòng chọn ít nhất 01 phòng để phát hành hóa đơn.'), {
        statusCode: 400,
      });
    }

    if (!input.asDraft) {
      const selectedSet = new Set(input.roomCodes);
      const meterMap = Object.fromEntries(
        this.overview.meterReadings.map((meter) => [meter.roomCode, meter]),
      );
      this.overview.invoices = this.overview.invoices.map((inv) => {
        if (!selectedSet.has(inv.roomCode)) {
          return inv;
        }
        const draft = this.overview.batchQueue.find((q) => q.roomCode === inv.roomCode);
        if (!draft) {
          return inv;
        }
        return buildSyncedInvoiceFromBatch(inv, draft, meterMap[inv.roomCode]);
      });
    }

    return this.getOverview();
  }

  async approvePayment(invoiceId: string): Promise<LandlordUtilitiesInvoicesOverview> {
    const index = this.findInvoiceIndex(invoiceId);
    const current = this.overview.invoices[index];
    this.overview.invoices[index] = {
      ...current,
      paidAmountVnd: current.totalAmountVnd,
      status: 'paid',
    };
    return this.getOverview();
  }

  async batchApprovePayments(invoiceIds: string[]): Promise<LandlordUtilitiesInvoicesOverview> {
    const targetSet = new Set(invoiceIds);
    let updatedAny = false;

    this.overview.invoices = this.overview.invoices.map((inv) => {
      if (targetSet.has(inv.id) && inv.status === 'pending_approval') {
        updatedAny = true;
        return {
          ...inv,
          paidAmountVnd: inv.totalAmountVnd,
          status: 'paid',
        };
      }
      return inv;
    });

    if (!updatedAny) {
      throw Object.assign(
        new Error('Không có hóa đơn chờ duyệt hợp lệ nào được chọn.'),
        { statusCode: 400 },
      );
    }

    return this.getOverview();
  }

  async rejectTransfer(input: RejectTransferInput): Promise<LandlordUtilitiesInvoicesOverview> {
    if (input.reason.trim().length < 5) {
      throw Object.assign(new Error('Vui lòng nhập lý do từ chối bill (tối thiểu 5 ký tự).'), {
        statusCode: 400,
      });
    }
    const index = this.findInvoiceIndex(input.invoiceId);
    const current = this.overview.invoices[index];
    this.overview.invoices[index] = {
      ...current,
      paidAmountVnd: 0,
      status: 'unpaid',
      transferProof: undefined,
    };
    return this.getOverview();
  }

  async recordPartialPayment(
    input: RecordPartialPaymentInput,
  ): Promise<LandlordUtilitiesInvoicesOverview> {
    const index = this.findInvoiceIndex(input.invoiceId);
    const current = this.overview.invoices[index];
    const error = validatePartialPaymentInput(input, current.totalAmountVnd);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }
    this.overview.invoices[index] = {
      ...current,
      paidAmountVnd: input.amountVnd,
      status: 'partial',
    };
    return this.getOverview();
  }

  async sendReminder(invoiceId: string): Promise<LandlordUtilitiesInvoicesOverview> {
    const index = this.findInvoiceIndex(invoiceId);
    const current = this.overview.invoices[index];
    this.overview.invoices[index] = {
      ...current,
      reminderCount: current.reminderCount + 1,
    };
    return this.getOverview();
  }

  async wrapApiOverview(
    action: () => Promise<LandlordUtilitiesInvoicesOverview>,
    message?: string,
  ): Promise<ApiResponse<LandlordUtilitiesInvoicesOverview>> {
    await action();
    return {
      success: true,
      message: message || 'Thành công',
      data: this.buildSnapshot(),
    };
  }
}

export const mockLandlordUtilitiesService = new MockLandlordUtilitiesService();

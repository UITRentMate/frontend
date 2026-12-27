import type { ApiResponse } from '@/types';

import type {
  CreateOrUpdateContractInput,
  HandoverContractInput,
  LandlordContractItem,
  LandlordContractsOverview,
  RenewalContractInput,
  SettleDepositInput,
  UnilateralTerminateInput,
} from '../types';
import {
  calculateHandoverMetrics,
  calculateRenewalDates,
  formatIsoToDisplayDate,
  validateContractDraftInput,
  validateContractFormInput,
  validateHandoverInput,
  validateRenewalInput,
  validateSettlementInput,
  validateUnilateralInput,
} from '../utils/helpers';
import { createMockLandlordContractsOverview, recomputeContractsSummary } from './mockData';

class MockLandlordContractsService {
  private overview: LandlordContractsOverview = createMockLandlordContractsOverview();

  reset(): void {
    this.overview = createMockLandlordContractsOverview();
  }

  private wrapResponse(message = 'Thành công'): ApiResponse<LandlordContractsOverview> {
    const nextOverview: LandlordContractsOverview = {
      ...this.overview,
      summary: recomputeContractsSummary(this.overview.contracts),
      contracts: this.overview.contracts.map((item) => ({ ...item })),
    };

    return {
      success: true,
      message,
      data: nextOverview,
    };
  }

  private findContractIndex(contractId: string): number {
    const index = this.overview.contracts.findIndex((item) => item.id === contractId);
    if (index === -1) {
      throw Object.assign(new Error(`Không tìm thấy hợp đồng mã ${contractId}.`), {
        statusCode: 404,
      });
    }
    return index;
  }

  async getOverview(): Promise<LandlordContractsOverview> {
    return {
      ...this.overview,
      summary: recomputeContractsSummary(this.overview.contracts),
      contracts: this.overview.contracts.map((item) => ({ ...item })),
    };
  }

  async createContract(
    input: CreateOrUpdateContractInput,
    options: { asDraft?: boolean } = {},
  ): Promise<LandlordContractsOverview> {
    const error = validateContractFormInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }

    const roomNormalized = input.roomCode.trim().toUpperCase().startsWith('P.')
      ? input.roomCode.trim().toUpperCase()
      : `P.${input.roomCode.trim()}`;
    const floorDigit = Number.parseInt(roomNormalized.replace(/\D/g, '').charAt(0) || '1', 10) || 1;
    const contractNumber = `#HD-202612-${roomNormalized.replace('.', '')}`;
    const id = `hd-${Date.now()}-${roomNormalized.replace('.', '').toLowerCase()}`;
    const initials =
      input.tenantName
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'NT';

    const created: LandlordContractItem = {
      id,
      contractCode: contractNumber,
      roomCode: roomNormalized,
      floorNumber: floorDigit,
      floorLabel: `Tầng ${floorDigit}`,
      areaM2: 25,
      propertyName: this.overview.propertyName,
      signedDateLabel: `Ký ngày: ${formatIsoToDisplayDate(input.startDateIso)}`,
      subLabel: options.asDraft ? 'Bản thảo chưa ký gửi' : 'Đã ký số • Chờ khách cọc',
      tenant: {
        name: input.tenantName.trim(),
        gender: 'Nam',
        initials,
        cccdMasked: `${input.tenantCccd.slice(0, 6)}******`,
        cccdVerified: true,
        phone: input.tenantPhone.trim(),
        email: input.tenantEmail.trim() || 'tenant@rentmate.vn',
        occupantsCount: 1,
        occupationTag: 'Tự đứng tên hợp đồng',
        bankAccount: {
          bankName: 'Vietcombank',
          accountNumber: '1029 8812 004',
          accountHolder: input.tenantName.trim().toUpperCase(),
          transferNote: `RENTMATE STL ${roomNormalized.replace('.', '')}`,
        },
      },
      startDateIso: input.startDateIso,
      endDateIso: input.endDateIso,
      durationMonths: input.durationMonths,
      progressPercent: 5,
      daysRemainingLabel: `Còn ${input.durationMonths} tháng`,
      scheduleSummary: options.asDraft ? 'Đang soạn thảo điều khoản' : 'Mới phát hành hợp đồng điện tử',
      monthlyRentVnd: input.monthlyRentVnd,
      depositVnd: input.depositVnd,
      depositTagLabel: options.asDraft ? 'Bản nháp' : '(Chờ VietQR)',
      debtAccumulatedVnd: 0,
      electricityRateVnd: input.electricityRateVnd,
      waterRateVnd: input.waterRateVnd,
      serviceFeesLabel: 'Rác (30k) • Wifi (50k) • 01 Xe máy (100k)',
      paymentDueDayLabel: input.paymentDueDayLabel,
      initialElectricReading: input.initialElectricReading,
      initialWaterReading: input.initialWaterReading,
      electricMeterPhotoUrl: input.electricMeterPhotoUrl || '/assets/5d031.png',
      waterMeterPhotoUrl: input.waterMeterPhotoUrl || '/assets/955a8.png',
      includePropertyRules: input.includePropertyRules,
      extraAgreement: input.extraAgreement,
      isDraft: Boolean(options.asDraft),
      landlordSignerName: this.overview.landlordName,
      signedByLandlordLabel: options.asDraft
        ? 'Chưa ký số chính thức'
        : `RentMate Digital Signed • ${formatIsoToDisplayDate(this.overview.todayDateIso)}`,
      signedHash: `7f8b9c4d21e0-${id.slice(-6)}`,
      status: 'active',
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: `${this.overview.landlordName} (Chủ trọ)`,
          summary: options.asDraft
            ? `Lưu bản thảo hợp đồng ${contractNumber}.`
            : `Ký số & gửi duyệt hợp đồng ${contractNumber} tới ${input.tenantName.trim()}.`,
        },
      ],
      handover: {
        moveOutDateLabel: formatIsoToDisplayDate(input.endDateIso),
        noticeRuleLabel: 'Theo kỳ hạn hợp đồng',
        electricPrevReading: input.initialElectricReading,
        electricNewReading: input.initialElectricReading,
        electricPhotoLabel: 'Ảnh công tơ ban đầu',
        electricPhotoUrl: '/assets/5d031.png',
        waterPrevReading: input.initialWaterReading,
        waterNewReading: input.initialWaterReading,
        waterPhotoLabel: 'Ảnh đồng hồ ban đầu',
        waterPhotoUrl: '/assets/955a8.png',
        checklist: [],
        tenantConfirmed: false,
      },
      settlement: {
        settlementCode: `#STL-NEW-${roomNormalized.replace('.', '')}`,
        cycleLabel: `${formatIsoToDisplayDate(input.startDateIso)} — ${formatIsoToDisplayDate(input.endDateIso)}`,
        handoverStatusLabel: 'Chưa bàn giao',
        proRatedRentLabel: '0 ngày lẻ',
        proRatedRentAmountVnd: 0,
        finalElectricLabel: '0 kWh',
        finalElectricPhotoLabel: 'Công tơ điện',
        finalElectricAmountVnd: 0,
        finalWaterLabel: '0 m³',
        finalWaterPhotoLabel: 'Đồng hồ nước',
        finalWaterAmountVnd: 0,
        fixedServiceLabel: 'Wifi + Vệ sinh',
        fixedServiceAmountVnd: 80000,
        priorDebtAmountVnd: 0,
        damageItems: [],
        receiptAttached: false,
        receiptTransactionCode: '',
        receiptTimestampLabel: '',
        receiptAmountVnd: input.depositVnd,
        releaseStatus: 'vacant',
        bothPartiesAgreed: false,
      },
      unilateralTermination: {
        clauseRef: 'Điều 5 HĐĐT',
        overdueDays: 0,
        liquidationInvoiceOverdueDays: 0,
        legalBasisBullets: [],
        inspectionPdfName: '',
        inspectionPdfUploaded: false,
        inspectionPdfSignerNote: '',
        roomConditionPhotos: [],
        contactAttemptLogs: [],
        contactConfirmed: false,
        landlordDeclared: false,
      },
      renewalDraft: {
        termOption: '12m',
        customEndDateIso: input.endDateIso,
        newMonthlyRentVnd: input.monthlyRentVnd,
        newDepositVnd: input.depositVnd,
        extraAgreement: input.extraAgreement,
      },
    };

    this.overview.contracts = [created, ...this.overview.contracts];
    return this.getOverview();
  }

  async saveContractDraft(
    contractId: string,
    input: CreateOrUpdateContractInput,
  ): Promise<LandlordContractsOverview> {
    const error = validateContractDraftInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }
    const index = this.findContractIndex(contractId);
    const current = this.overview.contracts[index];

    this.overview.contracts[index] = {
      ...current,
      durationMonths: input.durationMonths,
      startDateIso: input.startDateIso,
      endDateIso: input.endDateIso,
      monthlyRentVnd: input.monthlyRentVnd,
      depositVnd: input.depositVnd,
      electricityRateVnd: input.electricityRateVnd,
      waterRateVnd: input.waterRateVnd,
      paymentDueDayLabel: input.paymentDueDayLabel,
      initialElectricReading: input.initialElectricReading,
      initialWaterReading: input.initialWaterReading,
      electricMeterPhotoUrl: input.electricMeterPhotoUrl || current.electricMeterPhotoUrl,
      waterMeterPhotoUrl: input.waterMeterPhotoUrl || current.waterMeterPhotoUrl,
      includePropertyRules: input.includePropertyRules,
      extraAgreement: input.extraAgreement,
      isDraft: true,
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: this.overview.landlordName,
          summary: 'Cập nhật bản thảo điều khoản & đơn giá hợp đồng.',
        },
        ...current.changeLogs,
      ],
    };

    return this.getOverview();
  }

  async signAndSendContract(
    contractId: string,
    input: CreateOrUpdateContractInput,
  ): Promise<LandlordContractsOverview> {
    const error = validateContractFormInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }
    const index = this.findContractIndex(contractId);
    const current = this.overview.contracts[index];

    this.overview.contracts[index] = {
      ...current,
      durationMonths: input.durationMonths,
      startDateIso: input.startDateIso,
      endDateIso: input.endDateIso,
      monthlyRentVnd: input.monthlyRentVnd,
      depositVnd: input.depositVnd,
      electricityRateVnd: input.electricityRateVnd,
      waterRateVnd: input.waterRateVnd,
      paymentDueDayLabel: input.paymentDueDayLabel,
      initialElectricReading: input.initialElectricReading,
      initialWaterReading: input.initialWaterReading,
      electricMeterPhotoUrl: input.electricMeterPhotoUrl || current.electricMeterPhotoUrl,
      waterMeterPhotoUrl: input.waterMeterPhotoUrl || current.waterMeterPhotoUrl,
      includePropertyRules: input.includePropertyRules,
      extraAgreement: input.extraAgreement,
      isDraft: false,
      signedByLandlordLabel: `RentMate Digital Signed • ${formatIsoToDisplayDate(this.overview.todayDateIso)}`,
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: this.overview.landlordName,
          summary: 'Ký số xác thực CA & gửi hợp đồng cho người thuê duyệt.',
        },
        ...current.changeLogs,
      ],
    };

    return this.getOverview();
  }

  async saveRenewalDraft(input: RenewalContractInput): Promise<LandlordContractsOverview> {
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];

    this.overview.contracts[index] = {
      ...current,
      renewalDraft: {
        termOption: input.termOption,
        customEndDateIso: input.newEndDateIso,
        newMonthlyRentVnd: input.newMonthlyRentVnd,
        newDepositVnd: input.newDepositVnd,
        extraAgreement: input.extraAgreement,
      },
    };

    return this.getOverview();
  }

  async submitRenewal(input: RenewalContractInput): Promise<LandlordContractsOverview> {
    const error = validateRenewalInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];
    const computedDates = calculateRenewalDates(
      current.endDateIso,
      input.termOption,
      input.newEndDateIso,
    );
    const nextDuration =
      input.termOption === '6m'
        ? 6
        : input.termOption === '12m'
          ? 12
          : Math.max(1, Math.round(computedDates.durationDays / 30));

    this.overview.contracts[index] = {
      ...current,
      startDateIso: input.newStartDateIso || computedDates.newStartDateIso,
      endDateIso: input.newEndDateIso || computedDates.newEndDateIso,
      durationMonths: nextDuration,
      progressPercent: 12,
      daysRemainingLabel: `Còn ${nextDuration} tháng`,
      scheduleSummary: `Gia hạn thêm ${nextDuration} tháng • Hiệu lực tới ${formatIsoToDisplayDate(input.newEndDateIso)}`,
      scheduleAlertText: undefined,
      monthlyRentVnd: input.newMonthlyRentVnd,
      depositVnd: input.newDepositVnd,
      extraAgreement: input.extraAgreement,
      status: 'active',
      renewalDraft: {
        termOption: input.termOption,
        customEndDateIso: input.newEndDateIso,
        newMonthlyRentVnd: input.newMonthlyRentVnd,
        newDepositVnd: input.newDepositVnd,
        extraAgreement: input.extraAgreement,
        submittedAt: this.overview.todayDateIso,
      },
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: this.overview.landlordName,
          summary: `Gia hạn hợp đồng kỳ mới tới ${formatIsoToDisplayDate(input.newEndDateIso)}.`,
        },
        ...current.changeLogs,
      ],
    };

    return this.getOverview();
  }

  async saveHandoverDraft(input: HandoverContractInput): Promise<LandlordContractsOverview> {
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];

    this.overview.contracts[index] = {
      ...current,
      handover: {
        ...current.handover,
        electricNewReading: input.electricNewReading,
        waterNewReading: input.waterNewReading,
        electricPhotoUrl: input.electricPhotoUrl || current.handover.electricPhotoUrl,
        waterPhotoUrl: input.waterPhotoUrl || current.handover.waterPhotoUrl,
        checklist: input.checklist.map((item) => ({ ...item })),
        tenantConfirmed: input.tenantConfirmed,
      },
    };

    return this.getOverview();
  }

  async completeHandover(input: HandoverContractInput): Promise<LandlordContractsOverview> {
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];
    const error = validateHandoverInput(
      input,
      current.handover.electricPrevReading,
      current.handover.waterPrevReading,
    );
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }

    const metrics = calculateHandoverMetrics({
      electricPrevReading: current.handover.electricPrevReading,
      electricNewReading: input.electricNewReading,
      waterPrevReading: current.handover.waterPrevReading,
      waterNewReading: input.waterNewReading,
      electricRateVnd: current.electricityRateVnd,
      waterRateVnd: current.waterRateVnd,
      checklist: input.checklist,
    });

    const totalSettlementDeductions =
      current.settlement.proRatedRentAmountVnd +
      metrics.electricCostVnd +
      metrics.waterCostVnd +
      current.settlement.fixedServiceAmountVnd +
      current.settlement.priorDebtAmountVnd +
      metrics.repairTotalVnd;

    const netRefund = current.depositVnd - totalSettlementDeductions;

    this.overview.contracts[index] = {
      ...current,
      status: 'settling_deposit',
      signedDateLabel: 'Biên bản bàn giao đã duyệt',
      daysRemainingLabel: 'Chấm dứt lưu trú',
      scheduleSummary: `Chỉ số điện cuối: ${input.electricNewReading.toLocaleString('vi-VN')} kWh • Nước: ${input.waterNewReading} m³ • Khấu trừ điện nước & hư hao: -${totalSettlementDeductions.toLocaleString('vi-VN')} đ`,
      scheduleAlertText: `Khấu trừ điện nước & hư hao: -${totalSettlementDeductions.toLocaleString('vi-VN')} đ`,
      depositTagLabel: `Số dư thực hoàn khách: ${netRefund.toLocaleString('vi-VN')} đ`,
      handover: {
        ...current.handover,
        electricNewReading: input.electricNewReading,
        waterNewReading: input.waterNewReading,
        electricPhotoUrl: input.electricPhotoUrl || current.handover.electricPhotoUrl,
        waterPhotoUrl: input.waterPhotoUrl || current.handover.waterPhotoUrl,
        checklist: input.checklist.map((item) => ({ ...item })),
        tenantConfirmed: input.tenantConfirmed,
        completedAt: this.overview.todayDateIso,
      },
      settlement: {
        ...current.settlement,
        handoverStatusLabel: 'Biên bản bàn giao đã ký',
        finalElectricLabel: `Chỉ số: ${input.electricNewReading.toLocaleString('vi-VN')} - ${current.handover.electricPrevReading.toLocaleString('vi-VN')} = ${metrics.electricUsedKwh} kWh × ${current.electricityRateVnd.toLocaleString('vi-VN')} đ`,
        finalElectricPhotoLabel: `Ảnh công tơ: ${input.electricNewReading.toLocaleString('vi-VN')}`,
        finalElectricAmountVnd: metrics.electricCostVnd,
        finalWaterLabel: `Chỉ số: ${input.waterNewReading} - ${current.handover.waterPrevReading} = ${metrics.waterUsedM3} m³ × ${current.waterRateVnd.toLocaleString('vi-VN')} đ`,
        finalWaterPhotoLabel: `Ảnh đồng hồ: ${input.waterNewReading} m³`,
        finalWaterAmountVnd: metrics.waterCostVnd,
        damageItems: metrics.damagedItems,
        receiptAmountVnd: Math.max(0, netRefund),
      },
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: this.overview.landlordName,
          summary: `Hoàn tất biên bản bàn giao phòng ${current.roomCode}; kết chuyển ${metrics.damagedItems.length} hạng mục bồi thường sang quyết toán cọc.`,
        },
        ...current.changeLogs,
      ],
    };

    return this.getOverview();
  }

  async saveSettlementDraft(input: SettleDepositInput): Promise<LandlordContractsOverview> {
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];

    this.overview.contracts[index] = {
      ...current,
      settlement: {
        ...current.settlement,
        releaseStatus: input.releaseStatus,
        bothPartiesAgreed: input.bothPartiesAgreed,
        receiptTransactionCode: input.receiptTransactionCode,
      },
    };

    return this.getOverview();
  }

  async completeSettlement(input: SettleDepositInput): Promise<LandlordContractsOverview> {
    const error = validateSettlementInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];
    const releaseText =
      input.releaseStatus === 'vacant' ? 'Phòng giải phóng Trống' : 'Chuyển Bảo trì';

    this.overview.contracts[index] = {
      ...current,
      status: 'ended',
      scheduleSummary: `Đã quyết toán cọc hoàn tất • ${releaseText}`,
      scheduleAlertText: undefined,
      daysRemainingLabel: 'Đã thanh lý xong',
      settlement: {
        ...current.settlement,
        releaseStatus: input.releaseStatus,
        bothPartiesAgreed: input.bothPartiesAgreed,
        receiptTransactionCode: input.receiptTransactionCode,
        settledAt: this.overview.todayDateIso,
      },
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: this.overview.landlordName,
          summary: `Hoàn tất quyết toán cọc (${input.receiptTransactionCode}) • ${releaseText}.`,
        },
        ...current.changeLogs,
      ],
    };

    return this.getOverview();
  }

  async unilateralTerminate(input: UnilateralTerminateInput): Promise<LandlordContractsOverview> {
    const error = validateUnilateralInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }
    const index = this.findContractIndex(input.contractId);
    const current = this.overview.contracts[index];

    this.overview.contracts[index] = {
      ...current,
      status: 'ended',
      signedDateLabel: 'Đã đơn phương thanh lý (Điều 5)',
      scheduleSummary: `Đã đơn phương chấm dứt & thu hồi mặt bằng ngày ${formatIsoToDisplayDate(this.overview.todayDateIso)}.`,
      scheduleAlertText: undefined,
      daysRemainingLabel: 'Đã thanh lý cưỡng chế',
      unilateralTermination: {
        ...current.unilateralTermination,
        inspectionPdfName: input.inspectionPdfName,
        inspectionPdfUploaded: true,
        roomConditionPhotos: [...input.roomConditionPhotos],
        landlordDeclared: input.landlordDeclared,
        terminatedAt: this.overview.todayDateIso,
      },
      changeLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: formatIsoToDisplayDate(this.overview.todayDateIso),
          actor: this.overview.landlordName,
          summary: 'Kích hoạt đơn phương chấm dứt hợp đồng & cấn trừ cọc theo Điều 5 HĐĐT.',
        },
        ...current.changeLogs,
      ],
    };

    return this.getOverview();
  }

  async wrapApiOverview(
    action: () => Promise<LandlordContractsOverview>,
    message?: string,
  ): Promise<ApiResponse<LandlordContractsOverview>> {
    await action();
    return this.wrapResponse(message);
  }
}

export const mockLandlordContractsService = new MockLandlordContractsService();

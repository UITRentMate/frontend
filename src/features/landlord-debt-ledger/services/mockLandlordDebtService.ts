import type {
  DebtLedgerRecord,
  DebtPaymentReceipt,
  LandlordDebtLedgerOverview,
  LiquidateBadDebtInput,
  RecordDebtPaymentInput,
  SendDebtReminderInput,
  UpdateLiquidationEvidenceInput,
  WaivePenaltyInput,
} from '../types';
import {
  formatVnd,
  recomputeDebtSummary,
  validateLiquidationExecution,
  validateRecordDebtPayment,
  validateWaivePenalty,
} from '../utils/helpers';
import { createMockLandlordDebtOverview } from './mockData';

class MockLandlordDebtService {
  private overview: LandlordDebtLedgerOverview = createMockLandlordDebtOverview();
  private idSeq = 1;

  private nextId(prefix: string): string {
    const seq = this.idSeq;
    this.idSeq += 1;
    return `${prefix}-${Date.now()}-${seq}`;
  }

  reset(): void {
    this.overview = createMockLandlordDebtOverview();
    this.idSeq = 1;
  }

  private buildSnapshot(): LandlordDebtLedgerOverview {
    return {
      ...this.overview,
      summary: recomputeDebtSummary(this.overview.records, this.overview.summary.occupiedRoomsCount),
      records: this.overview.records.map((record) => ({
        ...record,
        breakdownItems: record.breakdownItems.map((item) => ({ ...item })),
        installmentSteps: record.installmentSteps.map((step) => ({ ...step })),
        receipts: record.receipts.map((receipt) => ({ ...receipt })),
        reminderLogs: record.reminderLogs.map((log) => ({ ...log })),
        liquidationCase: record.liquidationCase
          ? {
              ...record.liquidationCase,
              evidencePhotos: record.liquidationCase.evidencePhotos.map((photo) => ({ ...photo })),
            }
          : undefined,
      })),
    };
  }

  private findRecordIndex(recordId: string): number {
    const index = this.overview.records.findIndex((item) => item.id === recordId);
    if (index === -1) {
      throw Object.assign(new Error(`Không tìm thấy hồ sơ công nợ mã ${recordId}.`), {
        statusCode: 404,
      });
    }
    return index;
  }

  async getOverview(): Promise<LandlordDebtLedgerOverview> {
    return this.buildSnapshot();
  }

  async sendReminder(input: SendDebtReminderInput): Promise<LandlordDebtLedgerOverview> {
    const index = this.findRecordIndex(input.recordId);
    const current = this.overview.records[index];
    const nextLog = {
      id: this.nextId('rem'),
      sentAtLabel: 'Vừa xong',
      channel: input.channel,
      note:
        input.message?.trim() ||
        `Đã gửi ${input.channel} nhắc nộp ${formatVnd(current.totalDueVnd)} (${current.invoiceCode}).`,
    };
    this.overview.records[index] = {
      ...current,
      reminderLogs: [nextLog, ...current.reminderLogs],
    };
    return this.getOverview();
  }

  async sendBatchReminders(recordIds: string[]): Promise<LandlordDebtLedgerOverview> {
    if (recordIds.length === 0) {
      throw Object.assign(new Error('Vui lòng chọn ít nhất 01 phòng để gửi nhắc nợ.'), {
        statusCode: 400,
      });
    }

    const targetSet = new Set(recordIds);
    let updatedCount = 0;

    this.overview.records = this.overview.records.map((record) => {
      if (!targetSet.has(record.id) || record.status === 'settled' || record.status === 'liquidated') {
        return record;
      }
      updatedCount += 1;
      return {
        ...record,
        reminderLogs: [
          {
            id: this.nextId(`rem-batch-${record.roomCode}`),
            sentAtLabel: 'Vừa xong',
            channel: 'SMS',
            note: `Nhắc nợ hàng loạt: Vui lòng thanh toán ${formatVnd(record.totalDueVnd)}.`,
          },
          ...record.reminderLogs,
        ],
      };
    });

    if (updatedCount === 0) {
      throw Object.assign(new Error('Không có khoản nợ hợp lệ nào được chọn để gửi nhắc.'), {
        statusCode: 422,
      });
    }

    return this.getOverview();
  }

  async waivePenalty(input: WaivePenaltyInput): Promise<LandlordDebtLedgerOverview> {
    const index = this.findRecordIndex(input.recordId);
    const current = this.overview.records[index];
    const error = validateWaivePenalty(input, current);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 422 });
    }

    const nextPenalty = Math.max(0, current.latePenaltyVnd - input.waiveAmountVnd);
    const nextTotalDue = current.principalRemainingVnd + nextPenalty;

    this.overview.records[index] = {
      ...current,
      latePenaltyVnd: nextPenalty,
      penaltyWaivedVnd: current.penaltyWaivedVnd + input.waiveAmountVnd,
      totalDueVnd: nextTotalDue,
      reminderLogs: [
        {
          id: this.nextId('rem-waive'),
          sentAtLabel: 'Vừa xong',
          channel: 'App',
          note: `Chủ trọ miễn giảm phạt ${formatVnd(input.waiveAmountVnd)}: ${input.reason.trim()}`,
        },
        ...current.reminderLogs,
      ],
    };

    return this.getOverview();
  }

  async recordPayment(input: RecordDebtPaymentInput): Promise<LandlordDebtLedgerOverview> {
    const index = this.findRecordIndex(input.recordId);
    const current = this.overview.records[index];
    const error = validateRecordDebtPayment(input, current);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 422 });
    }

    const amount = Math.round(input.amountVnd);
    // Apply payment to accrued penalty first or proportional principal+penalty cleanly so remaining = totalDue - amount
    const penaltyPaid = Math.min(current.latePenaltyVnd, amount);
    const nextPenalty = current.latePenaltyVnd - penaltyPaid;
    const principalPaid = amount - penaltyPaid;
    const nextPrincipal = Math.max(0, current.principalRemainingVnd - principalPaid);
    const nextTotalDue = nextPrincipal + nextPenalty;
    const nextPaidTotal = current.paidAmountVnd + amount;
    const nextStepNumber = current.receipts.length + 1;
    const isSettled = nextTotalDue <= 0;

    const receiptId = `rcpt-${current.roomCode.replace('.', '').toLowerCase()}-${String(nextStepNumber).padStart(2, '0')}`;
    const receiptCode = `PT-${current.billingPeriod.replace('/', '')}-${current.roomCode.replace('.', '')}-${String(nextStepNumber).padStart(2, '0')}`;

    const newReceipt: DebtPaymentReceipt = {
      id: receiptId,
      receiptCode,
      stepNumber: nextStepNumber,
      amountVnd: amount,
      method: input.method,
      methodLabel:
        input.method === 'bank_transfer'
          ? 'Giao dịch thành công (Chuyển khoản)'
          : 'Thu tiền mặt trực tiếp tại nhà trọ',
      bankTransactionRef:
        input.method === 'bank_transfer' ? `RMB-${Date.now().toString().slice(-8)}` : undefined,
      paidAtLabel: `${input.paidDate} • Vừa ghi nhận`,
      payerLabel: `${current.tenantName} (${current.roomCode})`,
      description: input.note.trim() || `Thu tiền đợt ${nextStepNumber} - ${current.roomCode}`,
      remainingAfterVnd: nextTotalDue,
      approvedByName: 'Nguyễn Văn Chủ (Chủ nhà)',
      billImageUrl: input.billImageUrl,
    };

    const existingSteps =
      current.installmentSteps.length > 0
        ? current.installmentSteps.filter((step) => step.status === 'paid')
        : [];

    const nextSteps = [
      ...existingSteps,
      {
        stepNumber: nextStepNumber,
        title: `Đợt ${nextStepNumber}`,
        dueDateLabel: input.paidDate,
        paidAtLabel: `${input.paidDate} • Vừa ghi nhận`,
        methodLabel: input.method === 'bank_transfer' ? 'Chuyển khoản ngân hàng' : 'Tiền mặt trực tiếp',
        amountVnd: amount,
        status: 'paid' as const,
        receiptId,
      },
      ...(!isSettled
        ? [
            {
              stepNumber: nextStepNumber + 1,
              title: `Đợt ${nextStepNumber + 1}`,
              dueDateLabel: 'Kế tiếp theo cam kết',
              methodLabel: 'Chờ thanh toán',
              amountVnd: nextTotalDue,
              status: 'pending' as const,
            },
          ]
        : []),
    ];

    const updatedRecord: DebtLedgerRecord = {
      ...current,
      paidAmountVnd: nextPaidTotal,
      principalRemainingVnd: nextPrincipal,
      latePenaltyVnd: nextPenalty,
      totalDueVnd: nextTotalDue,
      status: isSettled ? 'settled' : 'partial',
      noteSummary: isSettled
        ? `Đã tất toán đủ ${formatVnd(nextPaidTotal)}`
        : `Đã trả: ${nextPaidTotal.toLocaleString('vi-VN')} / ${current.originalInvoiceTotalVnd.toLocaleString('vi-VN')} đ`,
      installmentSteps: nextSteps,
      receipts: [...current.receipts, newReceipt],
    };

    this.overview.records[index] = updatedRecord;
    return this.getOverview();
  }

  async sendReceiptToApp(recordId: string, receiptId: string): Promise<LandlordDebtLedgerOverview> {
    const index = this.findRecordIndex(recordId);
    const current = this.overview.records[index];
    const receipt = current.receipts.find((item) => item.id === receiptId);
    if (!receipt) {
      throw Object.assign(new Error(`Không tìm thấy biên lai mã ${receiptId}.`), {
        statusCode: 404,
      });
    }

    this.overview.records[index] = {
      ...current,
      reminderLogs: [
        {
          id: this.nextId('rem-rcpt'),
          sentAtLabel: 'Vừa xong',
          channel: 'App',
          note: `Đã gửi bản sao biên lai ${receipt.receiptCode} (${formatVnd(receipt.amountVnd)}) qua App cho khách thuê.`,
        },
        ...current.reminderLogs,
      ],
    };
    return this.getOverview();
  }

  async updateLiquidationEvidence(
    input: UpdateLiquidationEvidenceInput,
  ): Promise<LandlordDebtLedgerOverview> {
    const index = this.findRecordIndex(input.recordId);
    const current = this.overview.records[index];
    if (!current.liquidationCase) {
      throw Object.assign(new Error('Hồ sơ không có cấu hình thanh lý nợ xấu.'), { statusCode: 422 });
    }

    const updatedPhotos = current.liquidationCase.evidencePhotos.map((photo) =>
      photo.id === input.evidenceId
        ? {
            ...photo,
            fileName: input.fileName,
            imageUrl: input.imageUrl,
            caption: 'Vừa cập nhật từ thiết bị',
            capturedAtLabel: 'Vừa xong',
            verified: true,
          }
        : photo,
    );

    this.overview.records[index] = {
      ...current,
      liquidationCase: {
        ...current.liquidationCase,
        evidencePhotos: updatedPhotos,
      },
    };
    return this.getOverview();
  }

  async liquidateBadDebt(input: LiquidateBadDebtInput): Promise<LandlordDebtLedgerOverview> {
    const index = this.findRecordIndex(input.recordId);
    const current = this.overview.records[index];
    const error = validateLiquidationExecution(input, current.liquidationCase);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 422 });
    }

    const nextCleaningFee =
      input.cleaningFeeVnd !== undefined && input.cleaningFeeVnd >= 0
        ? input.cleaningFeeVnd
        : current.liquidationCase!.cleaningFeeVnd;

    this.overview.records[index] = {
      ...current,
      status: 'liquidated',
      noteSummary: 'Đã đơn phương thanh lý & mở trống phòng',
      liquidationCase: {
        ...current.liquidationCase!,
        cleaningFeeVnd: nextCleaningFee,
        isExecuted: true,
        executedAtLabel: 'Vừa xác nhận',
      },
    };

    return this.getOverview();
  }
}

export const mockLandlordDebtService = new MockLandlordDebtService();

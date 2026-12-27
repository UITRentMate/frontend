import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  Eye,
  Landmark,
  Printer,
  Trash2,
  Upload,
} from 'lucide-react';

import { Badge, Button, EmptyState, Input } from '@/components/ui';

import { QUICK_PAYMENT_PRESETS_VND } from '../constants';
import type { CollectPaymentViewProps, PaymentMethodType } from '../types';
import {
  formatPercent,
  formatVnd,
  readFileAsDataUrl,
  validateRecordDebtPayment,
} from '../utils/helpers';

export const CollectPaymentView: React.FC<CollectPaymentViewProps> = ({
  record,
  isPending,
  localError,
  onClearError,
  onBackToDashboard,
  onBackToInstallments,
  onSubmitPayment,
}) => {
  const [amountInput, setAmountInput] = useState<string>(String(record.totalDueVnd));
  const [method, setMethod] = useState<PaymentMethodType>('bank_transfer');
  const [paidDate, setPaidDate] = useState<string>('2026-10-28');
  const [note, setNote] = useState<string>(
    `Khách ${record.tenantName} đóng nốt tiền phòng ${record.roomCode} kỳ ${record.billingPeriod}`,
  );
  const [billImageUrl, setBillImageUrl] = useState<string>('');
  const [billFileName, setBillFileName] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    setAmountInput(String(record.totalDueVnd));
    setNote(
      `Khách ${record.tenantName} đóng tiền phòng ${record.roomCode} kỳ ${record.billingPeriod}`,
    );
    setValidationError('');
  }, [record.id, record.totalDueVnd, record.tenantName, record.roomCode, record.billingPeriod]);

  const parsedAmount = Number(amountInput);
  const safeAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? Math.round(parsedAmount) : 0;
  const remainingAfter = Math.max(0, record.totalDueVnd - safeAmount);
  const willSettleCompletely = safeAmount > 0 && remainingAfter === 0;
  const currentProgressPct = formatPercent(record.paidAmountVnd, record.originalInvoiceTotalVnd, 1);
  const nextReceiptNumber = `PT-${record.billingPeriod.replace('/', '')}-${record.roomCode.replace('.', '')}-${String(record.receipts.length + 1).padStart(2, '0')}`;

  if (record.totalDueVnd <= 0 || record.status === 'settled' || record.status === 'liquidated') {
    return (
      <div className="p-4 sm:p-6">
        <EmptyState
          title={`Phòng ${record.roomCode} đã hoàn tất xử lý công nợ`}
          description={
            record.status === 'liquidated'
              ? 'Hợp đồng đã được đơn phương thanh lý và quyết toán cấn trừ tiền cọc.'
              : 'Hóa đơn này đã tất toán đủ 100% và phát hành biên lai điện tử.'
          }
          actionElement={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {record.receipts.length > 0 && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => onBackToInstallments(record.id)}
                >
                  Xem lịch sử &amp; biên lai
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={onBackToDashboard}>
                Quay lại Sổ công nợ
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const handleBillFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setBillImageUrl(dataUrl);
      setBillFileName(file.name);
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Không thể đọc ảnh chứng từ.');
    }
  };

  const submitForm = (printAfterSave: boolean) => {
    onClearError();
    const payload = {
      recordId: record.id,
      amountVnd: safeAmount,
      method,
      paidDate,
      note,
      billImageUrl: billImageUrl || undefined,
      printAfterSave,
    };
    const error = validateRecordDebtPayment(payload, record);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError('');
    onSubmitPayment(payload);
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header Bar */}
      <header className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-slate-50 px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-brand-50 hover:text-brand-600 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Quay lại Sổ công nợ
          </button>
          <div>
            <h1 className="font-heading text-lg font-bold text-text-primary">
              Phiếu Thu Tiền &amp; Tất Toán Công Nợ
            </h1>
            <p className="text-xs text-text-muted">{record.propertyName}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600 whitespace-nowrap">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Phòng {record.roomCode}
          </span>
          <Badge variant={record.status === 'partial' ? 'info' : 'warning'} className="whitespace-nowrap">
            {record.status === 'partial' ? 'ĐANG TRẢ GÓP' : `QUÁ HẠN ${record.overdueDays} NGÀY`}
          </Badge>
          <span className="rounded-lg border border-border-subtle bg-slate-50 px-3 py-1 text-xs font-semibold text-text-secondary whitespace-nowrap">
            Kỳ đối soát: {record.billingPeriodLabel}
          </span>
        </div>
      </header>

      {/* Main 2 Columns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Invoice Summary + Audit Trail */}
        <div className="space-y-5 lg:col-span-6">
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  HÓA ĐƠN GỐC #{record.invoiceCode} • {record.floorLabel}
                </p>
                <h2 className="mt-1 font-heading text-base font-bold text-text-primary">
                  Tiền Thuê &amp; Dịch Vụ {record.billingPeriodLabel}
                </h2>
              </div>
              <div className="text-right text-xs">
                <p className="text-[11px] text-text-muted">{record.occupantsLabel}</p>
                <p className="font-semibold text-text-primary">
                  {record.tenantName} • {record.tenantPhone}
                </p>
              </div>
            </div>

            <dl className="space-y-2.5 border-y border-border-subtle py-3.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-text-secondary">Tổng giá trị hóa đơn phát hành ban đầu</dt>
                <dd className="whitespace-nowrap font-bold tabular-nums text-text-primary">
                  {formatVnd(record.originalInvoiceTotalVnd)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Đã thanh toán trước đó
                </dt>
                <dd className="whitespace-nowrap font-bold tabular-nums text-emerald-700">
                  -{formatVnd(record.paidAmountVnd)}
                </dd>
              </div>
              <div className="flex items-center justify-between font-semibold">
                <dt className="text-text-primary">Nợ gốc còn thiếu hiện tại</dt>
                <dd className="whitespace-nowrap font-bold tabular-nums text-text-primary">
                  {formatVnd(record.principalRemainingVnd)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-amber-800">
                  Phạt quá hạn tích lũy ({record.overdueDays} ngày ×{' '}
                  {record.dailyPenaltyRateVnd.toLocaleString('vi-VN')} đ/ngày)
                </dt>
                <dd className="whitespace-nowrap font-bold tabular-nums text-amber-700">
                  +{formatVnd(record.latePenaltyVnd)}
                </dd>
              </div>
            </dl>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-text-primary">Tiến độ hoàn tất nghĩa vụ</span>
                <span className="font-semibold text-sky-700 whitespace-nowrap">
                  {currentProgressPct}% (Đã nộp {record.paidAmountVnd.toLocaleString('vi-VN')} /{' '}
                  {record.originalInvoiceTotalVnd.toLocaleString('vi-VN')} đ)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-500 transition-all duration-300"
                  style={{ width: `${currentProgressPct}%` }}
                />
              </div>
              <div className="flex justify-end pt-1">
                <span className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 whitespace-nowrap">
                  TỔNG CẦN THU ĐỂ TẤT TOÁN: {formatVnd(record.totalDueVnd)}
                </span>
              </div>
            </div>
          </section>

          {/* Audit Trail */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-xs font-bold uppercase tracking-wide text-text-primary">
                Lịch sử thu tiền hóa đơn này (Audit Trail)
              </h2>
              <span className="font-mono text-[11px] text-text-muted">
                Mã sổ cái: LEDGER-{record.roomCode.replace('.', '')}-T{record.billingPeriod.slice(0, 2)}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {record.receipts.map((rcpt) => (
                <div
                  key={rcpt.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                      {rcpt.stepNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-text-primary truncate">
                        Đợt {rcpt.stepNumber} • {rcpt.paidAtLabel}
                      </p>
                      <p className="text-[11px] text-text-muted truncate">
                        Người duyệt: {rcpt.approvedByName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="whitespace-nowrap font-bold tabular-nums text-emerald-700">
                      +{formatVnd(rcpt.amountVnd)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onBackToInstallments(record.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-white px-2 py-1 text-[11px] font-semibold text-brand-600 hover:bg-brand-50 cursor-pointer"
                    >
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Biên lai
                    </button>
                  </div>
                </div>
              ))}

              {safeAmount > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200 font-bold text-amber-900">
                      {record.receipts.length + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-amber-950 truncate">
                        Đợt {record.receipts.length + 1} • Dự kiến ghi nhận ngay ({paidDate})
                      </p>
                      <p className="text-[11px] text-amber-800">
                        {willSettleCompletely ? 'Tất toán phần còn lại' : 'Thu trả góp một phần'}
                      </p>
                    </div>
                  </div>
                  <span className="whitespace-nowrap font-bold tabular-nums text-amber-800">
                    +{formatVnd(safeAmount)}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right: Collection Form */}
        <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm lg:col-span-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-500">
                BIỂU MẪU THU TIỀN MỚI
              </p>
              <h2 className="font-heading text-lg font-bold text-text-primary">
                Nhập Tiền Thu Đợt Này
              </h2>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-text-secondary">
              #{nextReceiptNumber}
            </span>
          </div>

          {(validationError || localError) && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{validationError || localError}</span>
            </div>
          )}

          {/* Amount Input & Quick Presets */}
          <div className="space-y-2">
            <Input
              label="Số tiền khách thanh toán (VNĐ) *"
              type="number"
              min={1000}
              max={record.totalDueVnd}
              value={amountInput}
              onChange={(e) => {
                setValidationError('');
                onClearError();
                setAmountInput(e.target.value);
              }}
              className="font-heading text-lg font-bold text-brand-600"
            />
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_PAYMENT_PRESETS_VND.filter((preset) => preset < record.totalDueVnd).map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountInput(String(preset))}
                    className="rounded-full border border-border-subtle bg-slate-50 px-3 py-1 text-xs font-semibold text-text-secondary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 cursor-pointer whitespace-nowrap"
                  >
                    {formatVnd(preset)}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setAmountInput(String(record.totalDueVnd))}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Thu đủ: {formatVnd(record.totalDueVnd)}
              </button>
            </div>
          </div>

          {/* Method Switcher */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-text-primary">
              Phương thức thanh toán
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMethod('bank_transfer')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  method === 'bank_transfer'
                    ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
                    : 'border-border-subtle bg-white text-text-secondary hover:bg-brand-50'
                }`}
              >
                <Landmark className="h-4 w-4" aria-hidden="true" />
                Chuyển khoản Ngân hàng
              </button>
              <button
                type="button"
                onClick={() => setMethod('cash')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  method === 'cash'
                    ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
                    : 'border-border-subtle bg-white text-text-secondary hover:bg-brand-50'
                }`}
              >
                <Banknote className="h-4 w-4" aria-hidden="true" />
                Tiền mặt trực tiếp
              </button>
            </div>
          </div>

          {/* Date & Bill Upload */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Ngày ghi nhận"
              type="date"
              value={paidDate}
              onChange={(e) => setPaidDate(e.target.value)}
              className="text-xs"
            />
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-text-primary">
                Chứng từ giao dịch
              </span>
              {billImageUrl ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                  <span className="truncate font-medium text-emerald-800">{billFileName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setBillImageUrl('');
                      setBillFileName('');
                    }}
                    aria-label="Xóa ảnh chứng từ"
                    className="text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <label className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-dashed border-brand-300 bg-canvas/55 px-3 text-xs font-semibold text-brand-600 hover:bg-brand-50 cursor-pointer whitespace-nowrap">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Tải ảnh bill
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => void handleBillFileChange(e)}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Note */}
          <Input
            label="Ghi chú phiếu thu"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nhập nội dung chuyển khoản hoặc ghi chú nhận tiền..."
            className="text-xs"
          />

          {/* Live Settlement Preview */}
          <div className="rounded-xl border border-border-subtle bg-slate-50/85 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-text-secondary">Số dư nợ còn lại sau lần thu này:</span>
              <span
                className={`whitespace-nowrap font-heading text-base font-bold tabular-nums ${
                  remainingAfter === 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {formatVnd(remainingAfter)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-text-secondary">Trạng thái cập nhật:</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                  willSettleCompletely
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-sky-200 bg-sky-50 text-sky-700'
                }`}
              >
                {willSettleCompletely ? 'TẤT TOÁN XONG HÓA ĐƠN' : 'TRẢ GÓP • CHỜ ĐỢT TIẾP THEO'}
              </span>
            </div>
            <p className="text-[11px] italic text-text-muted">
              * Khi tất toán đủ, hệ thống tự động gỡ cờ phạt quá hạn và chuyển hóa đơn sang Đã
              thanh toán.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={isPending}
              onClick={() => submitForm(true)}
              className="whitespace-nowrap"
            >
              <Printer className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Lưu &amp; In
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              isLoading={isPending}
              onClick={() => submitForm(false)}
              className="whitespace-nowrap"
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
              XÁC NHẬN THU {formatVnd(safeAmount)}
            </Button>
          </div>
        </section>
      </div>

      {/* Bottom Cancel */}
      <footer className="flex items-center justify-between rounded-2xl border border-border-subtle bg-white px-5 py-3 text-xs text-text-muted shadow-soft-xs">
        <button
          type="button"
          onClick={() => onBackToInstallments(record.id)}
          className="font-semibold text-brand-500 hover:underline cursor-pointer"
        >
          Xem lịch sử trả góp &amp; biên lai phòng {record.roomCode}
        </button>
        <Button type="button" variant="outline" size="sm" onClick={onBackToDashboard}>
          Hủy bỏ / Thoát
        </Button>
      </footer>
    </div>
  );
};

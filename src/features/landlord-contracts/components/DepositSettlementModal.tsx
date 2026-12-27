import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Printer,
  QrCode,
  Receipt,
  Save,
  Upload,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import type { DepositSettlementModalProps, RoomReleaseStatus } from '../types';
import {
  calculateSettlementTotals,
  formatSignedVnd,
  formatVnd,
} from '../utils/helpers';

export const DepositSettlementModal: React.FC<DepositSettlementModalProps> = ({
  contract,
  isPending,
  serverError,
  onClose,
  onSaveDraft,
  onComplete,
}) => {
  const [releaseStatus, setReleaseStatus] = useState<RoomReleaseStatus>('vacant');
  const [bothAgreed, setBothAgreed] = useState(false);
  const [receiptCode, setReceiptCode] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [zoomReceipt, setZoomReceipt] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!contract) {
      return;
    }
    setReleaseStatus(contract.settlement.releaseStatus);
    setBothAgreed(contract.settlement.bothPartiesAgreed);
    setReceiptCode(contract.settlement.receiptTransactionCode || 'FT263019842109');
    setCopiedAccount(false);
    setZoomReceipt(false);
    setLocalError('');
  }, [contract]);

  if (!contract) {
    return null;
  }

  const { settlement } = contract;
  const totals = calculateSettlementTotals({
    originalDepositVnd: contract.depositVnd,
    proRatedRentAmountVnd: settlement.proRatedRentAmountVnd,
    finalElectricAmountVnd: settlement.finalElectricAmountVnd,
    finalWaterAmountVnd: settlement.finalWaterAmountVnd,
    fixedServiceAmountVnd: settlement.fixedServiceAmountVnd,
    priorDebtAmountVnd: settlement.priorDebtAmountVnd,
    damageItems: settlement.damageItems,
  });

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(contract.tenant.bankAccount.accountNumber.replace(/\s+/g, ''));
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 1800);
    } catch {
      setCopiedAccount(true);
    }
  };

  const handleSaveDraftClick = () => {
    setLocalError('');
    onSaveDraft({
      contractId: contract.id,
      releaseStatus,
      bothPartiesAgreed: bothAgreed,
      receiptTransactionCode: receiptCode.trim(),
    });
  };

  const handleCompleteClick = () => {
    if (!bothAgreed) {
      setLocalError('Vui lòng xác nhận hai bên đã đối soát số liệu & thống nhất ký biên bản.');
      return;
    }
    if (!receiptCode.trim()) {
      setLocalError('Vui lòng nhập hoặc đính kèm mã giao dịch biên lai hoàn tiền.');
      return;
    }
    setLocalError('');
    onComplete({
      contractId: contract.id,
      releaseStatus,
      bothPartiesAgreed: bothAgreed,
      receiptTransactionCode: receiptCode.trim(),
    });
  };

  const displayError = localError || serverError;

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={onClose}
      size="3xl"
      showCloseButton={false}
      ariaLabel={`Hóa đơn thanh lý và quyết toán cọc phòng ${contract.roomCode}`}
      bodyClassName="p-0"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Quyết toán tài chính
            </span>
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
              {contract.roomCode} • HĐ: {contract.contractCode}
            </span>
          </div>
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Hóa Đơn Thanh Lý &amp; Quyết Toán Cọc — Phòng {contract.roomCode}
          </h2>
          <p className="text-xs text-text-muted">
            <strong className="text-text-primary">{contract.tenant.name}</strong> •{' '}
            {contract.tenant.phone} •{' '}
            <span className="text-emerald-700 font-medium">{settlement.handoverStatusLabel}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-right sm:block">
            <div className="font-heading text-xs font-bold text-brand-500">
              {settlement.settlementCode}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
              Mã thanh lý
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-xl p-1.5 text-text-muted transition hover:bg-slate-100 hover:text-text-primary cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="space-y-5 overflow-y-auto px-6 py-5">
        {/* Financial Settlement Ledger */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-text-primary">
              Bảng kê đối trừ công nợ &amp; tiền cọc thanh lý
            </h3>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-text-secondary">
              Chu kỳ quyết toán: {settlement.cycleLabel}
            </span>
          </div>

          {/* Original deposit box */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-3.5">
            <div>
              <div className="font-heading text-sm font-bold text-text-primary">
                Tiền cọc gốc đang bảo lưu giữ theo hợp đồng
              </div>
              <div className="mt-0.5 text-xs text-text-muted">
                Hợp đồng {contract.contractCode} • Thời hạn thuê: {contract.durationMonths} tháng
                • Bảo chứng ngân quỹ
              </div>
            </div>
            <div className="text-right">
              <div className="whitespace-nowrap font-heading text-lg font-bold tabular-nums text-emerald-700">
                + {formatVnd(contract.depositVnd)}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-600">
                Khoản gốc hoàn trả
              </div>
            </div>
          </div>

          {/* Deductions list */}
          <div className="mt-4">
            <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-rose-600">
              Các khoản khấu trừ chi phí cuối kỳ thực tế (Đối soát điện tử)
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-text-primary">
                    Tiền phòng theo ngày lẻ ở thực tế
                  </span>{' '}
                  <span className="text-text-muted">{settlement.proRatedRentLabel}</span>
                </div>
                <span className="whitespace-nowrap font-heading font-bold tabular-nums text-rose-600">
                  - {formatVnd(settlement.proRatedRentAmountVnd)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-text-primary">Tiền điện kỳ cuối</span>
                  <span className="text-text-muted">({settlement.finalElectricLabel})</span>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-brand-500">
                    {settlement.finalElectricPhotoLabel}
                  </span>
                </div>
                <span className="whitespace-nowrap font-heading font-bold tabular-nums text-rose-600">
                  - {formatVnd(settlement.finalElectricAmountVnd)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-text-primary">Tiền nước sinh hoạt</span>
                  <span className="text-text-muted">({settlement.finalWaterLabel})</span>
                  <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                    {settlement.finalWaterPhotoLabel}
                  </span>
                </div>
                <span className="whitespace-nowrap font-heading font-bold tabular-nums text-rose-600">
                  - {formatVnd(settlement.finalWaterAmountVnd)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-text-primary">
                    Phí dịch vụ cố định tháng cuối
                  </span>{' '}
                  <span className="text-text-muted">({settlement.fixedServiceLabel})</span>
                </div>
                <span className="whitespace-nowrap font-heading font-bold tabular-nums text-rose-600">
                  - {formatVnd(settlement.fixedServiceAmountVnd)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5 text-text-muted">
                <span>Công nợ các kỳ trước chưa thanh toán</span>
                <span className="whitespace-nowrap font-semibold tabular-nums">
                  {formatVnd(settlement.priorDebtAmountVnd)}
                </span>
              </div>

              {/* Damage items */}
              <div className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text-primary">
                    Chi phí bồi thường hư hại &amp; Vệ sinh bàn giao
                  </span>
                  <span className="whitespace-nowrap font-heading font-bold tabular-nums text-rose-600">
                    {settlement.damageItems.length > 0
                      ? `- ${formatVnd(
                          settlement.damageItems.reduce((s, d) => s + d.amountVnd, 0),
                        )}`
                      : '0 đ'}
                  </span>
                </div>

                {settlement.damageItems.length > 0 && (
                  <div className="mt-2.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {settlement.damageItems.map((item) => (
                        <div key={item.id} className="rounded-lg bg-white p-2.5 border border-slate-100">
                          <div className="text-[11px] text-text-secondary">{item.label}</div>
                          <div className="mt-1 whitespace-nowrap font-heading text-xs font-bold tabular-nums text-text-primary">
                            {formatVnd(item.amountVnd)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 text-[11px]">
                      <img
                        src={contract.handover.electricPhotoUrl}
                        alt="Ảnh biên bản bàn giao"
                        className="h-7 w-10 rounded border border-slate-200 object-cover"
                      />
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-700">
                        Đã đồng bộ từ Biên bản bàn giao
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="font-heading text-xs font-bold uppercase text-text-primary">
                Tổng các khoản khấu trừ cuối kỳ:
              </span>
              <div className="text-right">
                <div className="whitespace-nowrap font-heading text-base font-bold tabular-nums text-rose-600">
                  - {formatVnd(totals.totalDeductionsVnd)}
                </div>
                <div className="text-[10px] text-text-muted">Đã bao gồm VAT &amp; Phí tiện ích</div>
              </div>
            </div>
          </div>
        </div>

        {/* Net Result Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
            totals.isRefundToTenant
              ? 'border-emerald-200 bg-emerald-50/75'
              : 'border-rose-200 bg-rose-50/75'
          }`}
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${
                  totals.isRefundToTenant ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                Kết quả quyết toán
              </span>
              <span className="text-xs text-text-muted">Hợp đồng kết thúc đúng hạn</span>
            </div>
            <div className="font-heading text-sm font-bold text-text-primary">
              {totals.isRefundToTenant
                ? 'CHỦ TRỌ HOÀN TRẢ TIỀN CỌC THỪA CHO KHÁCH THUÊ'
                : 'SỐ TIỀN KHÁCH THUÊ CẦN THANH TOÁN BÙ THÊM'}
            </div>
            <div className="text-xs text-text-secondary">
              {formatVnd(contract.depositVnd)} (Cọc gốc) − {formatVnd(totals.totalDeductionsVnd)}{' '}
              (Khấu trừ) ={' '}
              <strong className="whitespace-nowrap">{formatSignedVnd(totals.netSettlementVnd)}</strong>
            </div>
          </div>

          <div className="text-right">
            <div
              className={`whitespace-nowrap font-heading text-2xl font-bold tabular-nums ${
                totals.isRefundToTenant ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {formatSignedVnd(totals.netSettlementVnd)}
            </div>
            <div
              className={`mt-0.5 text-xs italic ${
                totals.isRefundToTenant ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              ({totals.netSettlementWords})
            </div>
          </div>
        </div>

        {/* Bank Account & Transfer Receipt */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Left: Bank & Crisp SVG QR */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-text-primary">
                <QrCode className="h-4 w-4 text-brand-500" aria-hidden="true" />
                Tài khoản nhận tiền (Khách thuê)
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                Tài khoản đã xác minh
              </span>
            </div>

            <div className="mt-3 flex items-center gap-4">
              {/* Crisp inline SVG VietQR */}
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
                <svg viewBox="0 0 64 64" className="h-full w-full text-slate-900" aria-label="Mã QR chuyển khoản">
                  <rect x="2" y="2" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="8" y="8" width="6" height="6" fill="currentColor" />
                  <rect x="44" y="2" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="50" y="8" width="6" height="6" fill="currentColor" />
                  <rect x="2" y="44" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="8" y="50" width="6" height="6" fill="currentColor" />
                  <rect x="26" y="6" width="6" height="6" fill="#1B2CC1" />
                  <rect x="26" y="26" width="12" height="12" rx="2" fill="#1B2CC1" />
                  <rect x="46" y="28" width="6" height="6" fill="currentColor" />
                  <rect x="28" y="46" width="8" height="6" fill="currentColor" />
                  <rect x="44" y="44" width="16" height="6" fill="currentColor" />
                  <rect x="44" y="54" width="8" height="8" fill="#10B981" />
                </svg>
              </div>

              <div className="space-y-1 text-xs">
                <div className="text-[10px] font-semibold uppercase text-text-muted">Ngân hàng</div>
                <div className="font-semibold text-text-primary">
                  {contract.tenant.bankAccount.bankName}
                </div>
                <div className="text-[10px] font-semibold uppercase text-text-muted">
                  Số tài khoản
                </div>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand-500 hover:underline cursor-pointer"
                >
                  {contract.tenant.bankAccount.accountNumber}
                  {copiedAccount ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <div className="text-[10px] font-semibold uppercase text-text-muted">
                  Chủ thụ hưởng
                </div>
                <div className="font-bold text-text-primary">
                  {contract.tenant.bankAccount.accountHolder}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
              <span className="text-text-muted">
                Nội dung:{' '}
                <strong className="font-mono text-text-primary">
                  {contract.tenant.bankAccount.transferNote}
                </strong>
              </span>
              <span className="font-semibold text-emerald-600">Hỗ trợ 24/7 NAPAS</span>
            </div>
          </div>

          {/* Right: Receipt proof */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-text-primary">
                <Receipt className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Ủy nhiệm chi / Biên lai hoàn tiền
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Đã đính kèm biên lai
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-emerald-700">
                  Thành công{' '}
                  <span className="whitespace-nowrap">
                    {formatVnd(Math.max(0, totals.netSettlementVnd))}
                  </span>
                </span>
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  200 OK
                </span>
              </div>
              <div className="mt-1 text-text-primary font-semibold">
                Đến: {contract.tenant.bankAccount.accountHolder}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <label className="text-[11px] font-semibold text-text-muted" htmlFor="settlement-tx-code">
                  Mã GD:
                </label>
                <input
                  id="settlement-tx-code"
                  type="text"
                  value={receiptCode}
                  onChange={(event) => {
                    setReceiptCode(event.target.value);
                    setLocalError('');
                  }}
                  className="h-7 flex-1 rounded-lg border border-slate-200 bg-white px-2 font-mono text-[11px] font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {zoomReceipt && (
              <div className="mt-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-2.5 text-[11px] text-text-secondary">
                <strong>Biên lai điện tử Napas 24/7:</strong> Mã tham chiếu{' '}
                <span className="font-mono font-bold text-text-primary">{receiptCode}</span> — Thời
                gian {settlement.receiptTimestampLabel}.
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
              <button
                type="button"
                onClick={() => setZoomReceipt((prev) => !prev)}
                className="font-semibold text-brand-500 hover:underline cursor-pointer"
              >
                {zoomReceipt ? 'Thu gọn biên lai' : 'Xem phóng to biên lai'}
              </button>
              <label className="inline-flex items-center gap-1 font-medium text-text-secondary hover:text-text-primary cursor-pointer">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Tải lại biên lai khác
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setReceiptCode(`FT-${file.name.slice(0, 12).toUpperCase()}`);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Room release status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-text-primary">
              Lựa chọn trạng thái phòng {contract.roomCode} sau khi thanh lý:
            </h3>
            <span className="text-[11px] text-text-muted">Tự động đồng bộ lịch niêm yết</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setReleaseStatus('vacant')}
              className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                releaseStatus === 'vacant'
                  ? 'border-brand-500 bg-indigo-50/40 ring-1 ring-brand-500'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-4 w-4 rounded-full border-4 ${
                    releaseStatus === 'vacant'
                      ? 'border-brand-500 bg-white'
                      : 'border-slate-300 bg-white'
                  }`}
                />
                <span className="font-heading text-xs font-bold text-text-primary">
                  Giải phóng về trạng thái &quot;Trống&quot;
                </span>
                <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  Khuyến nghị
                </span>
              </div>
              <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-text-muted">
                Sẵn sàng hiển thị lại trên cổng tìm trọ sinh viên RentMate để tiếp nhận lịch hẹn xem
                phòng mới ngay lập tức.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setReleaseStatus('maintenance')}
              className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                releaseStatus === 'maintenance'
                  ? 'border-brand-500 bg-indigo-50/40 ring-1 ring-brand-500'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-4 w-4 rounded-full border-4 ${
                    releaseStatus === 'maintenance'
                      ? 'border-brand-500 bg-white'
                      : 'border-slate-300 bg-white'
                  }`}
                />
                <span className="font-heading text-xs font-bold text-text-primary">
                  Chuyển sang trạng thái &quot;Bảo trì&quot;
                </span>
                <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                  Tạm khóa
                </span>
              </div>
              <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-text-muted">
                Tạm ẩn khỏi danh mục tìm kiếm trong 2–3 ngày để thợ sơn sửa tường, khắc phục hư
                hỏng và vệ sinh sâu.
              </p>
            </button>
          </div>
        </div>

        {displayError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
          >
            {displayError}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            In hóa đơn thanh lý
          </button>

          <label className="flex items-center gap-2 text-xs text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={bothAgreed}
              onChange={(event) => {
                setBothAgreed(event.target.checked);
                setLocalError('');
              }}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
            />
            <span>Hai bên đã đối soát số liệu &amp; thống nhất ký biên bản điện tử.</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isPending}
            className="whitespace-nowrap"
          >
            Hủy bỏ
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveDraftClick}
            disabled={isPending}
            className="whitespace-nowrap"
          >
            <Save className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Lưu bản thảo
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            onClick={handleCompleteClick}
            className="bg-emerald-600 hover:bg-emerald-700 text-white whitespace-nowrap"
          >
            <FileCheck2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Xác nhận hoàn tất thanh lý
          </Button>
        </div>
      </div>
    </Modal>
  );
};

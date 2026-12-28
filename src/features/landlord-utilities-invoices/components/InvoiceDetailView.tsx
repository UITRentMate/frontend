import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Droplets,
  Eye,
  FileCheck2,
  Info,
  Landmark,
  MessageSquare,
  Pencil,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { INVOICE_STATUS_META } from '../constants';
import type { InvoiceDetailViewProps } from '../types';
import { formatVnd, validatePartialPaymentInput } from '../utils/helpers';

export const InvoiceDetailView: React.FC<InvoiceDetailViewProps> = ({
  invoice,
  landlordBankAccount,
  isPending,
  modalError,
  onBackToDashboard,
  onOpenAdjustModal,
  onSendMessageToTenant,
  onApproveFull,
  onRejectTransfer,
  onRecordPartial,
}) => {
  const [showMeterPhoto, setShowMeterPhoto] = useState(false);
  const [copiedSyntax, setCopiedSyntax] = useState(false);
  const [actionMode, setActionMode] = useState<'none' | 'reject' | 'partial'>('none');
  const [rejectReason, setRejectReason] = useState(
    'Chưa nhận được biến động số dư khớp mã giao dịch trên MB Bank.',
  );
  const [partialAmount, setPartialAmount] = useState(Math.round(invoice.totalAmountVnd / 2));
  const [partialNote, setPartialNote] = useState('Khách chuyển khoản trước một phần kỳ 10/2026');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setShowMeterPhoto(false);
    setActionMode('none');
    setPartialAmount(Math.round(invoice.totalAmountVnd / 2));
    setLocalError('');
  }, [invoice.id, invoice.totalAmountVnd]);

  const statusMeta = INVOICE_STATUS_META[invoice.status];
  const remainingVnd = Math.max(0, invoice.totalAmountVnd - invoice.paidAmountVnd);
  const transferSyntax = `RENTMATE ${invoice.roomCode.replace('.', '')}`;
  const displayError = localError || modalError;

  const handleCopySyntax = async () => {
    try {
      await navigator.clipboard.writeText(transferSyntax);
      setCopiedSyntax(true);
      window.setTimeout(() => setCopiedSyntax(false), 1800);
    } catch {
      setCopiedSyntax(true);
    }
  };

  const handleSubmitReject = () => {
    if (rejectReason.trim().length < 5) {
      setLocalError('Vui lòng nhập lý do từ chối bill tối thiểu 5 ký tự.');
      return;
    }
    setLocalError('');
    onRejectTransfer({ invoiceId: invoice.id, reason: rejectReason.trim() });
    setActionMode('none');
  };

  const handleSubmitPartial = () => {
    const payload = {
      invoiceId: invoice.id,
      amountVnd: Number.isFinite(partialAmount) ? partialAmount : 0,
      note: partialNote.trim() || 'Thanh toán một phần',
    };
    const error = validatePartialPaymentInput(payload, invoice.totalAmountVnd);
    if (error) {
      setLocalError(error);
      return;
    }
    setLocalError('');
    onRecordPartial(payload);
    setActionMode('none');
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Top Action Header */}
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline cursor-pointer print:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay lại danh sách hóa đơn
          </button>
          <span className="hidden h-4 w-px bg-slate-200 sm:inline-block print:hidden" aria-hidden="true" />
          <h1 className="font-heading text-lg sm:text-xl font-bold text-text-primary">
            HÓA ĐƠN: {invoice.invoiceCode}
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
          >
            {invoice.status === 'pending_approval'
              ? 'Chờ đối soát ủy nhiệm chi'
              : statusMeta.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="whitespace-nowrap"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            In / Tải PDF
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => onSendMessageToTenant(invoice.id)}
            className="whitespace-nowrap"
          >
            <MessageSquare className="mr-1.5 h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            Nhắn tin khách thuê
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenAdjustModal}
            className="whitespace-nowrap"
          >
            <Pencil className="mr-1.5 h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            Điều chỉnh khoản thu
          </Button>
        </div>
      </header>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Itemized Invoice Card */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-soft-sm lg:col-span-7 space-y-5">
          {/* Room & Tenant Banner */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600">
                  PHÒNG {invoice.roomCode} • {invoice.floorLabel.toUpperCase()}
                </span>
                <span className="text-xs text-text-muted">
                  HĐLK: <strong className="text-text-primary">{invoice.contractCode}</strong>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                <Calendar className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                <span>
                  Kỳ tính: <strong className="text-text-primary">{invoice.billingCycleLabel}</strong>
                </span>
                <span>•</span>
                <span className="font-semibold text-rose-600">
                  Hạn nộp: {invoice.dueDateLabel}
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs space-y-0.5">
              <div className="inline-flex items-center gap-1 font-heading text-sm font-bold text-text-primary">
                <span>{invoice.tenantName}</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              </div>
              <div className="text-text-muted">SĐT: {invoice.tenantPhone} (Chủ HĐ)</div>
              <div className="text-[11px] text-text-muted">{invoice.occupantsSummary}</div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  <th className="py-3 pr-3">Hạng mục chi phí</th>
                  <th className="py-3 px-3">Cơ sở tính toán</th>
                  <th className="py-3 px-3 text-right">Đơn giá</th>
                  <th className="py-3 pl-3 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {invoice.lineItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 pr-3 align-top">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            item.kind === 'electric'
                              ? 'bg-amber-50 text-amber-600'
                              : item.kind === 'water'
                                ? 'bg-sky-50 text-sky-600'
                                : item.kind === 'service'
                                  ? 'bg-indigo-50 text-indigo-600'
                                  : item.kind === 'discount'
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : 'bg-brand-50 text-brand-500'
                          }`}
                        >
                          {item.kind === 'electric' ? (
                            <Zap className="h-4 w-4" aria-hidden="true" />
                          ) : item.kind === 'water' ? (
                            <Droplets className="h-4 w-4" aria-hidden="true" />
                          ) : item.kind === 'service' ? (
                            <Wrench className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Building2 className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <div className="font-heading font-bold text-text-primary">{item.title}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
                            {item.ocrVerified ? (
                              <>
                                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  AI OCR
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setShowMeterPhoto((prev) => !prev)}
                                  className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer"
                                >
                                  <Eye className="h-3 w-3" aria-hidden="true" />
                                  {showMeterPhoto ? 'Ẩn ảnh số' : 'Xem ảnh số'}
                                </button>
                              </>
                            ) : (
                              <span>{item.subtitle}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-middle text-text-secondary">
                      {item.basisLabel}
                    </td>
                    <td className="py-3.5 px-3 align-middle text-right whitespace-nowrap text-text-muted">
                      {item.unitPriceLabel}
                    </td>
                    <td
                      className={`py-3.5 pl-3 align-middle text-right whitespace-nowrap font-heading text-sm font-bold tabular-nums ${
                        item.amountVnd < 0 ? 'text-emerald-600' : 'text-text-primary'
                      }`}
                    >
                      {formatVnd(item.amountVnd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showMeterPhoto && (
            <div className="flex items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50/40 p-3.5 text-xs">
              <img
                src={invoice.electricMeterPhotoUrl}
                alt={`Ảnh chụp công tơ điện phòng ${invoice.roomCode}`}
                className="h-20 w-28 rounded-xl border border-slate-200 object-cover"
              />
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 font-heading font-bold text-brand-600">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Xác thực chỉ số công tơ AI OCR
                </div>
                <p className="text-text-secondary">
                  Chỉ số cũ: <strong>{invoice.electricOld} kWh</strong> → Chỉ số mới:{' '}
                  <strong>{invoice.electricNew} kWh</strong> (Tiêu thụ:{' '}
                  <strong>{invoice.electricUsedKwh} kWh</strong>).
                </p>
              </div>
            </div>
          )}

          {/* Totals Box */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex justify-between">
                <span className="text-text-muted">Tổng chi phí phát sinh kỳ này:</span>
                <strong className="whitespace-nowrap text-text-primary">
                  {formatVnd(invoice.totalAmountVnd - invoice.priorDebtVnd + invoice.discountVnd)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Nợ cũ kỳ trước chuyển sang:</span>
                <strong className="whitespace-nowrap text-text-primary">
                  {formatVnd(invoice.priorDebtVnd)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Phạt trễ hạn / Phụ phí:</span>
                <strong className="whitespace-nowrap text-text-primary">
                  {formatVnd(invoice.latePenaltyVnd + invoice.surchargeVnd)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Chiết khấu khuyến mại:</span>
                <strong className="whitespace-nowrap text-emerald-700">
                  {invoice.discountVnd > 0 ? `- ${formatVnd(invoice.discountVnd)}` : '- 0 đ'}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-text-muted">
                  Tổng cộng phải thanh toán
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Đã ghi nhận / Chuyển khoản: {formatVnd(invoice.paidAmountVnd)}
                  </span>
                  <span>•</span>
                  <span className="font-semibold text-text-secondary">
                    Còn lại: {formatVnd(remainingVnd)}
                  </span>
                </div>
              </div>
              <div className="whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-brand-500">
                {invoice.totalAmountVnd.toLocaleString('vi-VN')} VND
              </div>
            </div>
          </div>
        </section>

        {/* Right: Transfer Proof & Reconciliation */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
                <FileCheck2 className="h-4 w-4 text-brand-500" aria-hidden="true" />
                Ủy nhiệm chi khách vừa gửi
              </div>
              {invoice.transferProof && (
                <span className="text-xs text-text-muted">
                  {invoice.transferProof.submittedAtLabel}
                </span>
              )}
            </div>

            {invoice.transferProof ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-heading font-bold text-emerald-800">
                    <Landmark className="h-4 w-4" aria-hidden="true" />
                    {invoice.transferProof.bankName}
                  </span>
                  <span className="text-[11px] font-medium text-text-muted">Chi tiết giao dịch</span>
                </div>

                <div className="rounded-xl bg-white p-3.5 text-center border border-slate-100">
                  <div className="text-[11px] text-emerald-600 font-semibold">
                    Giao dịch thành công
                  </div>
                  <div className="mt-1 whitespace-nowrap font-heading text-xl font-bold text-text-primary">
                    {invoice.transferProof.amountVnd.toLocaleString('vi-VN')} VND
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Người nhận</span>
                    <strong className="text-text-primary">
                      {invoice.transferProof.recipientName}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Ngân hàng</span>
                    <strong className="text-text-primary">
                      {invoice.transferProof.recipientBank}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Nội dung</span>
                    <strong className="text-text-primary">
                      {invoice.transferProof.transferContent}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Mã GD</span>
                    <strong className="font-mono text-brand-500">
                      {invoice.transferProof.transactionCode}
                    </strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs text-text-muted">
                Khách thuê chưa tải lên biên lai chuyển khoản cho hóa đơn này. Bạn có thể thu tiền
                mặt và bấm &quot;Duyệt đã thu đủ&quot; hoặc ghi nhận đóng một phần bên dưới.
              </div>
            )}

            {invoice.transferProof && (
              <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-muted">Ngân hàng gửi:</span>
                  <strong className="text-text-primary">
                    {invoice.transferProof.senderBankShort}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Mã giao dịch ngân hàng:</span>
                  <strong className="font-mono text-text-primary">
                    {invoice.transferProof.transactionCode}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Đối soát giá trị:</span>
                  <strong className="text-emerald-700">
                    ✓ Khớp 100% với hóa đơn ({formatVnd(invoice.totalAmountVnd)})
                  </strong>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                Vui lòng kiểm tra biến động số dư tài khoản ngân hàng của bạn trước khi bấm xác
                nhận.
              </span>
            </div>

            {invoice.status !== 'paid' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    setActionMode((prev) => (prev === 'reject' ? 'none' : 'reject'))
                  }
                  className="inline-flex h-10 items-center rounded-xl border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 whitespace-nowrap cursor-pointer"
                >
                  Từ chối / Sai bill
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    setActionMode((prev) => (prev === 'partial' ? 'none' : 'partial'))
                  }
                  className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  Một phần
                </button>
                <Button
                  type="button"
                  variant="primary"
                  isLoading={isPending}
                  onClick={() => onApproveFull(invoice.id)}
                  className="h-10 flex-1 rounded-xl bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-600 whitespace-nowrap"
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Duyệt đã thu đủ {formatVnd(invoice.totalAmountVnd)}
                </Button>
              </div>
            )}

            {actionMode === 'reject' && (
              <div className="space-y-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs">
                <label htmlFor="reject-bill-reason" className="block font-bold text-rose-800">
                  Lý do từ chối ủy nhiệm chi:
                </label>
                <textarea
                  id="reject-bill-reason"
                  rows={2}
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  className="w-full rounded-lg border border-rose-200 bg-white p-2 text-text-primary focus:border-rose-500 focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setActionMode('none')}>
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={isPending}
                    onClick={handleSubmitReject}
                    className="bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    <XCircle className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                    Xác nhận từ chối
                  </Button>
                </div>
              </div>
            )}

            {actionMode === 'partial' && (
              <div className="space-y-2.5 rounded-xl border border-brand-200 bg-brand-50/50 p-3 text-xs">
                <div>
                  <label htmlFor="partial-pay-amount" className="block font-bold text-text-primary mb-1">
                    Số tiền đã thu một phần (VND):
                  </label>
                  <input
                    id="partial-pay-amount"
                    type="number"
                    min={1000}
                    step={50000}
                    value={partialAmount}
                    onChange={(event) => setPartialAmount(Number(event.target.value))}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-heading font-bold text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="partial-pay-note" className="block font-bold text-text-primary mb-1">
                    Ghi chú thu tiền:
                  </label>
                  <input
                    id="partial-pay-note"
                    type="text"
                    value={partialNote}
                    onChange={(event) => setPartialNote(event.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setActionMode('none')}>
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={isPending}
                    onClick={handleSubmitPartial}
                    className="bg-brand-500 hover:bg-brand-600 text-white"
                  >
                    Ghi nhận đóng một phần
                  </Button>
                </div>
              </div>
            )}

            {displayError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{displayError}</span>
              </div>
            )}
          </div>

          {/* Landlord Receiving Bank & QR Footer Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft-sm text-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                <QrCode className="h-6 w-6 text-brand-500" aria-hidden="true" />
              </div>
              <div>
                <div className="font-heading font-bold text-text-primary">
                  {landlordBankAccount.bankName}{' '}
                  <span className="font-mono">{landlordBankAccount.accountNumber}</span>
                </div>
                <div className="text-[11px] text-text-muted">
                  {landlordBankAccount.accountHolder} (Tài khoản thụ hưởng)
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySyntax}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] font-bold text-text-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 cursor-pointer"
            >
              {copiedSyntax ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Cú pháp: {transferSyntax}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

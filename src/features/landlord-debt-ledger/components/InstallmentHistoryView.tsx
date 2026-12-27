import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Plus,
  Printer,
  QrCode,
  Send,
  ShieldCheck,
} from 'lucide-react';

import { Badge, Button, EmptyState } from '@/components/ui';

import type { InstallmentHistoryViewProps } from '../types';
import { formatPercent, formatVnd } from '../utils/helpers';

export const InstallmentHistoryView: React.FC<InstallmentHistoryViewProps> = ({
  record,
  isPending,
  onBackToDashboard,
  onOpenCollectPayment,
  onSendReceiptToApp,
}) => {
  const latestReceiptId = record.receipts[record.receipts.length - 1]?.id ?? '';
  const [selectedReceiptId, setSelectedReceiptId] = useState<string>(latestReceiptId);

  useEffect(() => {
    setSelectedReceiptId(latestReceiptId);
  }, [record.id, latestReceiptId]);

  const selectedReceipt = useMemo(() => {
    if (record.receipts.length === 0) {
      return null;
    }
    return (
      record.receipts.find((item) => item.id === selectedReceiptId) ??
      record.receipts[record.receipts.length - 1]
    );
  }, [record.receipts, selectedReceiptId]);

  const paidPercent = formatPercent(record.paidAmountVnd, record.originalInvoiceTotalVnd, 0);
  const nextPendingStep = record.installmentSteps.find((step) => step.status !== 'paid');
  const isSettled = record.totalDueVnd <= 0 || record.status === 'settled';

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-text-muted print:hidden">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="hover:text-brand-500 cursor-pointer"
        >
          Sổ công nợ
        </button>
        <span className="mx-1.5">&gt;</span>
        <span className="font-semibold text-text-primary">Lịch sử trả góp {record.roomCode}</span>
      </nav>

      {/* Top Summary Banner */}
      <header className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline cursor-pointer print:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Quay lại Sổ công nợ
            </button>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-xl font-bold text-text-primary">
                Phòng {record.roomCode} • {record.tenantName}
              </h1>
              <Badge variant="info" className="whitespace-nowrap">
                Kỳ {record.billingPeriod}
              </Badge>
              {isSettled && (
                <Badge variant="verified" className="whitespace-nowrap">
                  Đã tất toán đủ
                </Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-border-subtle pt-3 lg:border-t-0 lg:pt-0 text-right">
            <div>
              <p className="text-[11px] text-text-muted">Tổng hóa đơn</p>
              <p className="mt-0.5 whitespace-nowrap font-heading text-base font-bold tabular-nums text-text-primary">
                {formatVnd(record.originalInvoiceTotalVnd)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-text-muted">Đã thu lũy kế</p>
              <p className="mt-0.5 whitespace-nowrap font-heading text-base font-bold tabular-nums text-emerald-600">
                {formatVnd(record.paidAmountVnd)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-text-muted">
                Còn lại {record.latePenaltyVnd > 0 ? `(gồm phạt ${formatVnd(record.latePenaltyVnd)})` : ''}
              </p>
              <p
                className={`mt-0.5 whitespace-nowrap font-heading text-base font-bold tabular-nums ${
                  isSettled ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {formatVnd(record.totalDueVnd)}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-text-primary">
            <Clock3 className="h-4 w-4 text-brand-500" aria-hidden="true" />
            Tiến độ hoàn tất thanh toán ({paidPercent}%)
          </span>
          <span className="whitespace-nowrap font-semibold tabular-nums text-text-muted">
            ({record.paidAmountVnd.toLocaleString('vi-VN')} /{' '}
            {record.originalInvoiceTotalVnd.toLocaleString('vi-VN')} đ)
          </span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${paidPercent}%` }}
          />
        </div>
      </section>

      {/* Main 2 Columns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Installment Plan */}
        <section className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-subtle">
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Kế hoạch chi trả từng phần
              </h2>
              <span className="text-xs font-medium text-brand-500">
                Tổng cộng {record.installmentSteps.length} đợt thanh toán
              </span>
            </div>

            {record.installmentSteps.length === 0 ? (
              <div className="py-6">
                <EmptyState
                  title="Chưa phát sinh giao dịch thu từng phần"
                  description="Bạn có thể ghi nhận khoản thanh toán đầu tiên hoặc thu toàn bộ hóa đơn ngay bây giờ."
                  actionLabel="Ghi nhận thu tiền"
                  onAction={() => onOpenCollectPayment(record.id)}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-[11px] font-bold uppercase tracking-wider text-text-muted">
                      <th className="py-3 pr-2">Đợt thu</th>
                      <th className="py-3 px-2">Ngày nộp</th>
                      <th className="py-3 px-2">Hình thức</th>
                      <th className="py-3 px-2 text-right">Số tiền</th>
                      <th className="py-3 pl-2 text-right">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/70">
                    {record.installmentSteps.map((step) => {
                      const isPaid = step.status === 'paid';
                      const isSelected = Boolean(step.receiptId && step.receiptId === selectedReceipt?.id);
                      return (
                        <tr
                          key={step.stepNumber}
                          className={`transition-colors ${
                            step.receiptId ? 'hover:bg-canvas/60' : ''
                          } ${isSelected ? 'bg-brand-50/45' : ''}`}
                        >
                          <td className="py-3.5 pr-2 font-semibold text-text-primary whitespace-nowrap">
                            {step.receiptId ? (
                              <button
                                type="button"
                                onClick={() => setSelectedReceiptId(step.receiptId!)}
                                className="inline-flex items-center gap-2 hover:text-brand-600 hover:underline cursor-pointer"
                              >
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    isPaid ? 'bg-emerald-500' : 'bg-amber-500'
                                  }`}
                                  aria-hidden="true"
                                />
                                {step.title}
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-2">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    isPaid ? 'bg-emerald-500' : 'bg-amber-500'
                                  }`}
                                  aria-hidden="true"
                                />
                                {step.title}
                              </span>
                            )}
                          </td>
                          <td
                            className={`py-3.5 px-2 whitespace-nowrap ${
                              isPaid ? 'text-text-secondary' : 'font-semibold text-rose-600'
                            }`}
                          >
                            {step.paidAtLabel ?? step.dueDateLabel}
                          </td>
                          <td className="py-3.5 px-2 text-text-secondary">{step.methodLabel}</td>
                          <td
                            className={`py-3.5 px-2 text-right whitespace-nowrap font-bold tabular-nums ${
                              isPaid ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {formatVnd(step.amountVnd)}
                          </td>
                          <td className="py-3.5 pl-2 text-right">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                                isPaid
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-amber-200 bg-amber-50 text-amber-800'
                              }`}
                            >
                              {isPaid ? 'Đã thu' : 'Còn thiếu'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {record.latePenaltyVnd > 0 && (
              <p className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 text-xs text-amber-900">
                <span>
                  Bao gồm <strong>{formatVnd(record.latePenaltyVnd)}</strong> phụ phí nộp trễ hạn
                  theo Quy chế Nhà trọ.
                </span>
                <span className="font-semibold text-amber-800">Hợp đồng {record.contractCode}</span>
              </p>
            )}
          </div>

          {/* Bottom Collection CTA */}
          {!isSettled && (
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-border-subtle bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <Bell className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
                <span>
                  Khách cần nộp nốt{' '}
                  <strong className="text-rose-600 whitespace-nowrap">
                    {formatVnd(record.totalDueVnd)}
                  </strong>{' '}
                  để tất toán hóa đơn kỳ {record.billingPeriod}.
                </span>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => onOpenCollectPayment(record.id)}
                className="whitespace-nowrap shrink-0"
              >
                <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                Thu tiền {nextPendingStep ? nextPendingStep.title.toLowerCase() : 'tiếp theo'}
              </Button>
            </div>
          )}
        </section>

        {/* Right: Digital Receipt Card */}
        <aside className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm lg:col-span-5">
          {selectedReceipt ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="info" className="whitespace-nowrap">
                  BIÊN LAI ĐIỆN TỬ • ĐỢT {selectedReceipt.stepNumber}
                </Badge>
                <span className="font-mono text-xs font-semibold text-text-muted">
                  Số: {selectedReceipt.receiptCode}
                </span>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-canvas/55 p-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  Số tiền đã ghi nhận
                </p>
                <p className="mt-1 whitespace-nowrap font-heading text-3xl font-bold tabular-nums text-text-primary">
                  {formatVnd(selectedReceipt.amountVnd)}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {selectedReceipt.methodLabel}
                </p>
              </div>

              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-text-muted">Người nộp:</dt>
                  <dd className="font-semibold text-text-primary text-right">
                    {selectedReceipt.payerLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-text-muted">Nội dung:</dt>
                  <dd className="font-semibold text-text-primary text-right">
                    {selectedReceipt.description}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-text-muted">Thời gian giao dịch:</dt>
                  <dd className="font-medium text-text-secondary text-right">
                    {selectedReceipt.paidAtLabel}
                  </dd>
                </div>
                {selectedReceipt.bankTransactionRef && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Mã đối soát ngân hàng:</dt>
                    <dd className="font-mono font-bold text-brand-600">
                      {selectedReceipt.bankTransactionRef}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-3 border-t border-border-subtle pt-2.5">
                  <dt className="text-text-muted">Dư nợ còn lại:</dt>
                  <dd
                    className={`whitespace-nowrap font-bold tabular-nums ${
                      selectedReceipt.remainingAfterVnd === 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {formatVnd(selectedReceipt.remainingAfterVnd)}{' '}
                    {selectedReceipt.penaltyNote && (
                      <span className="text-[11px] font-medium">({selectedReceipt.penaltyNote})</span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-slate-50 p-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-border-subtle text-text-primary">
                  <QrCode className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="text-xs">
                  <p className="inline-flex items-center gap-1 font-bold text-text-primary">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                    Xác thực số RentMate
                  </p>
                  <p className="text-[11px] text-text-muted">
                    Ký số điện tử • Hợp lệ kế toán quản lý trọ
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1 print:hidden">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="whitespace-nowrap"
                >
                  <Printer className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  In biên lai
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={isPending}
                  onClick={() => onSendReceiptToApp(record.id, selectedReceipt.id)}
                  className="whitespace-nowrap"
                >
                  <Send className="mr-1.5 h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  Gửi qua App
                </Button>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<FileCheck2 className="h-7 w-7 text-brand-500" aria-hidden="true" />}
              title="Chưa có biên lai điện tử"
              description="Sau khi ghi nhận giao dịch thu tiền, hệ thống sẽ tự động phát hành biên lai điện tử tại đây."
            />
          )}
        </aside>
      </div>

      {/* Bottom Return Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-white px-5 py-3 text-xs text-text-muted shadow-soft-xs print:hidden">
        <span>{overviewSyncedLabel(record.billingPeriodLabel)}</span>
        <Button type="button" variant="outline" size="sm" onClick={onBackToDashboard}>
          Đóng / Quay lại Sổ công nợ
        </Button>
      </footer>
    </div>
  );
};

function overviewSyncedLabel(periodLabel: string): string {
  return `Sổ công nợ định kỳ • ${periodLabel} • Cập nhật tự động theo biên lai xác nhận`;
}

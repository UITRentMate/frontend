import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Clock3,
  Gavel,
  MessageSquare,
  Printer,
  ShieldAlert,
  X,
} from 'lucide-react';

import { Button, Input } from '@/components/ui';

import { DEBT_STATUS_META } from '../constants';
import type { OverdueDebtDrawerProps } from '../types';
import { formatVnd, validateWaivePenalty } from '../utils/helpers';

export const OverdueDebtDrawer: React.FC<OverdueDebtDrawerProps> = ({
  record,
  isOpen,
  isPending,
  onClose,
  onSendReminder,
  onWaivePenalty,
  onOpenCollectPayment,
  onOpenBadDebtLiquidation,
}) => {
  const [showWaiveForm, setShowWaiveForm] = useState(false);
  const [waiveAmountInput, setWaiveAmountInput] = useState('');
  const [waiveReason, setWaiveReason] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setShowWaiveForm(false);
    setWaiveAmountInput(record ? String(record.latePenaltyVnd) : '');
    setWaiveReason('');
    setLocalError('');

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPending) {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isPending, onClose, record]);

  if (!isOpen || !record) {
    return null;
  }

  const statusMeta = DEBT_STATUS_META[record.status];

  const handleSubmitWaive = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      recordId: record.id,
      waiveAmountVnd: Number(waiveAmountInput),
      reason: waiveReason,
    };
    const error = validateWaivePenalty(payload, record);
    if (error) {
      setLocalError(error);
      return;
    }
    setLocalError('');
    onWaivePenalty(payload);
    setShowWaiveForm(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết công nợ ${record.roomCode}`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-brand-900/40 backdrop-blur-xs animate-fadeIn print:hidden"
        onClick={() => !isPending && onClose()}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-soft-lg border-l border-border-subtle">
        {/* Drawer Header */}
        <header className="flex items-start justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 font-heading text-xs font-bold text-brand-600">
                {record.roomCode.replace('P.', '')}
              </span>
              <h2 className="font-heading text-base font-bold text-text-primary">
                {record.roomCode} • {record.tenantName}
              </h2>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${statusMeta.badgeClass}`}
              >
                {record.status === 'bad_debt'
                  ? 'Nợ xấu cấp 3'
                  : record.status === 'overdue'
                    ? `Quá hạn ${record.overdueDays} ngày`
                    : statusMeta.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              {record.tenantPhone} • Hợp đồng: <strong className="text-text-secondary">{record.contractCode}</strong>
            </p>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label="Đóng ngăn chi tiết công nợ"
            className="rounded-lg p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer print:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-5 p-5">
          {/* Highlight Current Total Due Card */}
          <section className="rounded-2xl border border-amber-200 bg-amber-50/45 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-heading font-bold uppercase tracking-wide text-amber-900">
                <Clock3 className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Tổng tiền cần thu hiện tại
              </span>
              <span className="text-text-muted">
                Hóa đơn: <strong className="text-brand-500">{record.invoiceCode}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="whitespace-nowrap font-heading text-3xl font-bold tabular-nums text-rose-600">
                {formatVnd(record.totalDueVnd)}
              </p>
              <span className="rounded-lg border border-border-subtle bg-white px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
                Kỳ chốt: {record.dueDateLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-amber-200/70 pt-3 text-xs">
              <div>
                <p className="text-[11px] text-text-muted">Nợ gốc còn thiếu</p>
                <p className="mt-0.5 whitespace-nowrap font-bold tabular-nums text-text-primary">
                  {formatVnd(record.principalRemainingVnd)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-text-muted">Phạt quá hạn</p>
                <p className="mt-0.5 whitespace-nowrap font-bold tabular-nums text-amber-700">
                  +{formatVnd(record.latePenaltyVnd)}
                </p>
                <p className="text-[10px] text-text-muted">
                  ({record.overdueDays} ngày × {record.dailyPenaltyRateVnd.toLocaleString('vi-VN')}đ)
                </p>
              </div>
              <div>
                <p className="text-[11px] text-text-muted">Đã thanh toán</p>
                <p className="mt-0.5 whitespace-nowrap font-bold tabular-nums text-emerald-700">
                  {formatVnd(record.paidAmountVnd)}
                </p>
              </div>
            </div>

            {record.latePenaltyVnd > 0 && (
              <div className="pt-1 print:hidden">
                <button
                  type="button"
                  onClick={() => setShowWaiveForm((prev) => !prev)}
                  className="text-[11px] font-semibold text-brand-500 hover:underline cursor-pointer"
                >
                  {showWaiveForm ? 'Ẩn khung miễn giảm phạt' : 'Miễn / giảm phí phạt quá hạn'}
                </button>
              </div>
            )}

            {showWaiveForm && (
              <form
                onSubmit={handleSubmitWaive}
                className="space-y-3 rounded-xl border border-border-subtle bg-white p-3.5 text-xs print:hidden"
              >
                {localError && (
                  <p role="alert" className="flex items-center gap-1.5 font-medium text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {localError}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    label="Số tiền giảm (VNĐ)"
                    type="number"
                    min={1000}
                    max={record.latePenaltyVnd}
                    value={waiveAmountInput}
                    onChange={(e) => setWaiveAmountInput(e.target.value)}
                    className="text-xs"
                  />
                  <Input
                    label="Lý do miễn giảm"
                    value={waiveReason}
                    onChange={(e) => setWaiveReason(e.target.value)}
                    placeholder="VD: Khách báo trễ lương 2 ngày"
                    className="text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowWaiveForm(false)}
                  >
                    Hủy
                  </Button>
                  <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
                    Áp dụng giảm phạt
                  </Button>
                </div>
              </form>
            )}
          </section>

          {/* Breakdown Items Table */}
          <section className="rounded-2xl border border-border-subtle bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-text-primary">
                Bảng kê cấu thành hóa đơn gốc (Kỳ {record.billingPeriod})
              </h3>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 whitespace-nowrap">
                {record.breakdownItems.length} khoản mục
              </span>
            </div>

            <div className="divide-y divide-border-subtle/60 text-xs">
              {record.breakdownItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-3 py-2.5 ${
                    item.isAddition ? 'bg-amber-50/35 px-2.5 -mx-2.5 rounded-lg' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary">{item.title}</p>
                    {item.subtitle && (
                      <p className="mt-0.5 text-[11px] text-text-muted">{item.subtitle}</p>
                    )}
                  </div>
                  <span
                    className={`whitespace-nowrap font-semibold tabular-nums ${
                      item.isAddition ? 'text-amber-700' : 'text-text-primary'
                    }`}
                  >
                    {item.isAddition ? `+${formatVnd(item.amountVnd)}` : formatVnd(item.amountVnd)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs font-bold">
              <span className="text-text-secondary">Tổng giá trị hóa đơn gốc</span>
              <span className="whitespace-nowrap font-heading text-sm text-text-primary tabular-nums">
                {formatVnd(record.originalInvoiceTotalVnd)}
              </span>
            </div>
          </section>

          {/* Reminder Audit Logs */}
          <section className="rounded-2xl border border-border-subtle bg-slate-50/70 p-4 space-y-2.5">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wide text-text-secondary">
              Nhật ký nhắc nợ &amp; Liên hệ ({record.reminderLogs.length})
            </h3>
            <div className="space-y-2">
              {record.reminderLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-border-subtle/80 bg-white px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px] text-text-muted">
                    <span className="font-semibold text-brand-600">{log.channel}</span>
                    <span>{log.sentAtLabel}</span>
                  </div>
                  <p className="mt-1 text-text-secondary">{log.note}</p>
                </div>
              ))}
            </div>
          </section>

          {record.status === 'bad_debt' && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>
                Khách đã quá hạn {record.overdueDays} ngày (vượt ngưỡng 05 ngày). Bạn có thể mở hồ
                sơ đơn phương thanh lý &amp; thu hồi mặt bằng.
              </span>
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-slate-50 px-5 py-3.5 print:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="whitespace-nowrap"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            In giấy báo nợ
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={isPending}
              onClick={() => onSendReminder({ recordId: record.id, channel: 'SMS' })}
              className="whitespace-nowrap"
            >
              <MessageSquare className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Gửi SMS giục nợ ngay
            </Button>

            {record.status === 'bad_debt' ? (
              <button
                type="button"
                onClick={() => onOpenBadDebtLiquidation(record.id)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-soft-sm hover:bg-rose-700 cursor-pointer"
              >
                <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
                Hồ sơ thanh lý
              </button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => onOpenCollectPayment(record.id)}
                className="whitespace-nowrap"
              >
                <Banknote className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Ghi nhận thu tiền
              </Button>
            )}
          </div>
        </footer>
      </aside>
    </div>
  );
};

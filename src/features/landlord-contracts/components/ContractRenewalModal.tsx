import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  FileText,
  Lock,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import { MAX_RENEWAL_AGREEMENT_CHARS } from '../constants';
import type { ContractRenewalModalProps, RenewalTermOption } from '../types';
import {
  calculateRenewalDates,
  formatIsoToDisplayDate,
  formatSignedVnd,
  formatVnd,
  validateRenewalInput,
} from '../utils/helpers';

export const ContractRenewalModal: React.FC<ContractRenewalModalProps> = ({
  contract,
  isPending,
  serverError,
  onClose,
  onViewContractDetail,
  onSaveDraft,
  onSubmit,
}) => {
  const [termOption, setTermOption] = useState<RenewalTermOption>('12m');
  const [customEndDateIso, setCustomEndDateIso] = useState('');
  const [newRentVnd, setNewRentVnd] = useState(0);
  const [newDepositVnd, setNewDepositVnd] = useState(0);
  const [extraAgreement, setExtraAgreement] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!contract) {
      return;
    }
    setTermOption(contract.renewalDraft.termOption);
    setCustomEndDateIso(contract.renewalDraft.customEndDateIso);
    setNewRentVnd(contract.renewalDraft.newMonthlyRentVnd || contract.monthlyRentVnd);
    setNewDepositVnd(contract.renewalDraft.newDepositVnd || contract.depositVnd);
    setExtraAgreement(contract.renewalDraft.extraAgreement);
    setLocalError('');
  }, [contract]);

  if (!contract) {
    return null;
  }

  const { newStartDateIso, newEndDateIso, durationDays } = calculateRenewalDates(
    contract.endDateIso,
    termOption,
    customEndDateIso,
  );
  const option6m = calculateRenewalDates(contract.endDateIso, '6m', '');
  const option12m = calculateRenewalDates(contract.endDateIso, '12m', '');

  const rentDelta = newRentVnd - contract.monthlyRentVnd;
  const depositDelta = newDepositVnd - contract.depositVnd;

  const buildInput = () => ({
    contractId: contract.id,
    termOption,
    newStartDateIso,
    newEndDateIso,
    newMonthlyRentVnd: Number.isFinite(newRentVnd) ? newRentVnd : 0,
    newDepositVnd: Number.isFinite(newDepositVnd) ? newDepositVnd : 0,
    extraAgreement,
  });

  const handleSaveDraftClick = () => {
    setLocalError('');
    onSaveDraft(buildInput());
  };

  const handleSubmitClick = () => {
    const payload = buildInput();
    const error = validateRenewalInput(payload);
    if (error) {
      setLocalError(error);
      return;
    }
    setLocalError('');
    onSubmit(payload);
  };

  const displayError = localError || serverError;

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={onClose}
      size="2xl"
      showCloseButton={false}
      ariaLabel={`Đề xuất gia hạn hợp đồng phòng ${contract.roomCode}`}
      bodyClassName="p-0"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-brand-500">• KTX &amp; Nhà Trọ Xanh</div>
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Đề Xuất Gia Hạn Hợp Đồng — Phòng {contract.roomCode}
          </h2>
          <p className="text-xs text-text-muted">
            Thỏa thuận chu kỳ thuê mới và tự động kết chuyển tiền cọc sang hợp đồng tiếp theo mà
            không làm gián đoạn việc ở.
          </p>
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

      {/* Body */}
      <div className="space-y-5 overflow-y-auto px-6 py-5">
        {/* Current Contract Snapshot Card */}
        <div className="rounded-2xl border border-indigo-200/70 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wide text-brand-500">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Hợp đồng hiện tại sắp đáo hạn
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Đang thực hiện đúng hạn
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-heading text-xs font-bold text-brand-500">
                {contract.tenant.initials}
              </div>
              <div className="text-xs">
                <div className="text-[11px] text-text-muted">Đại diện thuê phòng</div>
                <div className="font-heading font-bold text-text-primary">
                  {contract.tenant.name}
                </div>
                <div className="text-[11px] text-text-muted">{contract.tenant.phone}</div>
                <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Đã xác minh CCCD
                </div>
              </div>
            </div>

            <div className="text-xs">
              <div className="text-[11px] text-text-muted">Mã hợp đồng cũ</div>
              <div className="font-heading font-bold text-text-primary">{contract.contractCode}</div>
              <div className="text-[11px] text-text-muted">
                Kỳ hạn gốc: {contract.durationMonths} tháng
              </div>
              <button
                type="button"
                onClick={() => onViewContractDetail(contract.id)}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-500 hover:underline cursor-pointer"
              >
                Xem bản hợp đồng
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div className="text-xs">
              <div className="text-[11px] text-text-muted">Hạn kết thúc cũ</div>
              <div className="font-heading font-bold text-text-primary">
                {formatIsoToDisplayDate(contract.endDateIso)}
              </div>
              <span className="mt-1 inline-block rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                {contract.daysRemainingLabel}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
              <div className="text-[11px] text-text-muted">Tiền cọc đang giữ</div>
              <div className="whitespace-nowrap font-heading text-sm font-bold tabular-nums text-text-primary">
                {formatVnd(contract.depositVnd)}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold text-emerald-600">
                ✓ Đã nộp đủ 100%
              </div>
            </div>
          </div>
        </div>

        {/* Term Options & Effective Dates */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-heading text-xs font-bold text-text-primary">
              Thời hạn gia hạn mới <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] font-medium text-brand-500">
              Đề xuất tiếp tục tối thiểu 6 tháng theo chính sách phòng
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                id: '6m' as RenewalTermOption,
                title: '+ 6 tháng',
                subtitle: `Đến ngày ${formatIsoToDisplayDate(option6m.newEndDateIso)}`,
              },
              {
                id: '12m' as RenewalTermOption,
                title: '+ 12 tháng (Khuyến nghị)',
                subtitle: `Đến ngày ${formatIsoToDisplayDate(option12m.newEndDateIso)}`,
              },
              {
                id: 'custom' as RenewalTermOption,
                title: 'Tùy chỉnh ngày',
                subtitle: 'Nhập mốc thời gian riêng',
              },
            ].map((item) => {
              const selected = termOption === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTermOption(item.id);
                    if (item.id === 'custom' && !customEndDateIso) {
                      setCustomEndDateIso(option12m.newEndDateIso);
                    }
                    setLocalError('');
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
                    selected
                      ? 'border-brand-500 bg-indigo-50/70 ring-1 ring-brand-500'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div
                      className={`font-heading text-xs font-bold ${
                        selected ? 'text-brand-500' : 'text-text-primary'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-text-muted">{item.subtitle}</div>
                  </div>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text-primary">Ngày bắt đầu hiệu lực mới</span>
                <span className="text-[11px] text-text-muted">Tự động khóa</span>
              </div>
              <div className="flex h-10 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-text-primary">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-text-muted" aria-hidden="true" />
                  {formatIsoToDisplayDate(newStartDateIso)}
                </span>
                <Lock className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
              </div>
              <p className="text-[11px] text-text-muted">
                Nối tiếp ngay 01 ngày sau khi hợp đồng cũ đáo hạn (
                {formatIsoToDisplayDate(contract.endDateIso)}).
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="renewal-end-date" className="font-semibold text-text-primary">
                  Ngày kết thúc hợp đồng mới
                </label>
                <span className="text-[11px] font-semibold text-emerald-600">
                  Chu kỳ {durationDays} ngày
                </span>
              </div>
              <input
                id="renewal-end-date"
                type="date"
                value={newEndDateIso}
                disabled={termOption !== 'custom'}
                onChange={(event) => {
                  setCustomEndDateIso(event.target.value);
                  setLocalError('');
                }}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary disabled:bg-slate-50 focus:border-brand-500 focus:outline-none"
              />
              <p className="text-[11px] text-emerald-600">
                {termOption === 'custom'
                  ? 'Đang áp dụng mốc kết thúc tùy chỉnh.'
                  : 'Tự động tính tròn từ ngày kích hoạt mới.'}
              </p>
            </div>
          </div>
        </div>

        {/* New Rates & Deposit */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-heading text-xs font-bold text-text-primary">
              Định mức Tài chính &amp; Tiền cọc chu kỳ mới <span className="text-rose-500">*</span>
            </span>
            <span className="text-[11px] font-medium text-brand-500">
              Tỷ lệ cọc quy chuẩn: 100% 1 tháng phòng
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="renewal-new-rent" className="font-medium text-text-secondary">
                  Giá thuê phòng mới
                </label>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    rentDelta === 0
                      ? 'bg-slate-200 text-text-primary'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {rentDelta === 0
                    ? 'Giữ nguyên giá'
                    : `Điều chỉnh ${formatSignedVnd(rentDelta)}`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="renewal-new-rent"
                  type="number"
                  min={0}
                  step={100000}
                  value={newRentVnd}
                  onChange={(event) => {
                    setNewRentVnd(Number(event.target.value));
                    setLocalError('');
                  }}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-heading text-base font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
                />
                <span className="whitespace-nowrap text-xs font-medium text-text-muted">
                  đ / tháng
                </span>
              </div>
              <p className="mt-2 text-[11px] text-text-muted">
                Điện ({contract.electricityRateVnd.toLocaleString('vi-VN')} đ/kWh) và nước (
                {contract.waterRateVnd.toLocaleString('vi-VN')} đ/m³) giữ nguyên đơn giá.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="renewal-new-deposit" className="font-medium text-text-secondary">
                  Tiền cọc quy định mới
                </label>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {depositDelta === 0 ? 'Khớp 100% cọc cũ' : `Bù thêm ${formatVnd(depositDelta)}`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="renewal-new-deposit"
                  type="number"
                  min={0}
                  step={100000}
                  value={newDepositVnd}
                  onChange={(event) => {
                    setNewDepositVnd(Number(event.target.value));
                    setLocalError('');
                  }}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-heading text-base font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
                />
                <span className="whitespace-nowrap text-xs font-medium text-text-muted">đ</span>
              </div>
              <p className="mt-2 text-[11px] font-medium text-emerald-600">
                Chênh lệch cọc phát sinh bổ sung:{' '}
                <span className="whitespace-nowrap">{formatVnd(Math.max(0, depositDelta))}</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Extra Agreement */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="renewal-extra-agreement" className="font-heading font-bold text-text-primary">
              Thỏa thuận bổ sung giữa hai bên
            </label>
            <span className="text-[11px] text-text-muted">(Hiển thị trực tiếp vào phụ lục hợp đồng)</span>
          </div>
          <textarea
            id="renewal-extra-agreement"
            rows={3}
            maxLength={MAX_RENEWAL_AGREEMENT_CHARS}
            value={extraAgreement}
            onChange={(event) => {
              setExtraAgreement(event.target.value);
              setLocalError('');
            }}
            className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-text-primary focus:border-brand-500 focus:outline-none"
          />
          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>Gợi ý: Thêm điều khoản số lượng xe gửi hoặc hỗ trợ thiết bị điện tử.</span>
            <span className="tabular-nums font-medium">
              {extraAgreement.length} / {MAX_RENEWAL_AGREEMENT_CHARS} ký tự
            </span>
          </div>
        </div>

        {/* Authentication info banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-brand-500">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Phương thức xác thực:{' '}
              <strong>Ký số qua SMS OTP / Sinh trắc học App RentMate</strong>
            </span>
          </div>
          <span className="text-[11px] font-semibold text-text-muted">Đạt chuẩn pháp lý QCVN</span>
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

      {/* Footer — strictly clean single-line buttons (zero 3-line wrap slop) */}
      <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <BellRing className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          <span>
            Sau khi gửi, <strong className="text-text-primary">{contract.tenant.name}</strong> sẽ
            nhận thông báo xác nhận ký số.
          </span>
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
            <BookmarkCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Lưu bản thảo
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            onClick={handleSubmitClick}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Gửi đề xuất gia hạn
          </Button>
        </div>
      </div>
    </Modal>
  );
};

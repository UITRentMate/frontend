import React, { useEffect, useState } from 'react';
import {
  Camera,
  Download,
  Droplets,
  FileSignature,
  History,
  Lock,
  Save,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import type { ContractDetailA4ModalProps, CreateOrUpdateContractInput } from '../types';
import {
  addMonthsIso,
  readFileAsDataUrl,
  validateContractDraftInput,
  validateContractFormInput,
} from '../utils/helpers';
import { ContractA4LivePreview } from './ContractA4LivePreview';

function buildInitialContractForm(
  contract: ContractDetailA4ModalProps['contract'],
): CreateOrUpdateContractInput {
  if (contract) {
    return {
      contractId: contract.id,
      roomCode: contract.roomCode,
      tenantName: contract.tenant.name,
      tenantPhone: contract.tenant.phone,
      tenantEmail: contract.tenant.email,
      tenantCccd: contract.tenant.cccdMasked,
      durationMonths: contract.durationMonths,
      startDateIso: contract.startDateIso,
      endDateIso: contract.endDateIso,
      monthlyRentVnd: contract.monthlyRentVnd,
      depositVnd: contract.depositVnd,
      electricityRateVnd: contract.electricityRateVnd,
      waterRateVnd: contract.waterRateVnd,
      paymentDueDayLabel: contract.paymentDueDayLabel,
      initialElectricReading: contract.initialElectricReading,
      initialWaterReading: contract.initialWaterReading,
      electricMeterPhotoUrl: contract.electricMeterPhotoUrl || '/assets/5d031.png',
      waterMeterPhotoUrl: contract.waterMeterPhotoUrl || '/assets/955a8.png',
      includePropertyRules: contract.includePropertyRules,
      extraAgreement: contract.extraAgreement,
    };
  }

  return {
    roomCode: 'P.304',
    tenantName: 'Lê Hoài Phương',
    tenantPhone: '0933***889',
    tenantEmail: 'phuong.le@gmail.com',
    tenantCccd: '079198******',
    durationMonths: 12,
    startDateIso: '2026-11-01',
    endDateIso: '2027-10-31',
    monthlyRentVnd: 3800000,
    depositVnd: 3800000,
    electricityRateVnd: 3500,
    waterRateVnd: 20000,
    paymentDueDayLabel: 'Ngày 05 hàng tháng',
    initialElectricReading: 1450,
    initialWaterReading: 48,
    electricMeterPhotoUrl: '/assets/5d031.png',
    waterMeterPhotoUrl: '/assets/955a8.png',
    includePropertyRules: true,
    extraAgreement:
      'Bên B cam kết giữ vệ sinh ban công và sảnh hành lang chung; thông báo trước 30 ngày nếu có nguyện vọng gia hạn hợp đồng.',
  };
}

export const ContractDetailA4Modal: React.FC<ContractDetailA4ModalProps> = ({
  isOpen,
  contract,
  propertyName,
  landlordName,
  landlordCccdMasked,
  isPending,
  serverError,
  onClose,
  onSaveDraft,
  onSignAndSend,
}) => {
  const isCreateMode = contract === null;

  const [form, setForm] = useState<CreateOrUpdateContractInput>(() =>
    buildInitialContractForm(contract),
  );
  const [showHistory, setShowHistory] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setForm(buildInitialContractForm(contract));
    setShowHistory(false);
    setLocalError('');
  }, [isOpen, contract]);

  if (!isOpen) {
    return null;
  }

  const displayCode = contract
    ? contract.contractCode
    : `#HD-202610-${form.roomCode.replace('.', '')}`;
  const displayInitials =
    form.tenantName
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'LP';

  const handleSelectDuration = (months: number) => {
    setForm((prev) => ({
      ...prev,
      durationMonths: months,
      endDateIso: addMonthsIso(prev.startDateIso, months),
    }));
  };

  const handleMeterPhotoChange = async (
    field: 'electricMeterPhotoUrl' | 'waterMeterPhotoUrl',
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Không thể đọc ảnh đã chọn.');
    }
  };

  const handleSaveDraftClick = () => {
    const error = isCreateMode
      ? validateContractFormInput(form)
      : validateContractDraftInput(form);
    if (error) {
      setLocalError(error);
      return;
    }
    setLocalError('');
    onSaveDraft(form);
  };

  const handleSignClick = () => {
    const error = validateContractFormInput(form);
    if (error) {
      setLocalError(error);
      return;
    }
    setLocalError('');
    onSignAndSend(form);
  };

  const displayError = localError || serverError;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      showCloseButton={false}
      ariaLabel={`Hợp đồng thuê phòng ${form.roomCode}`}
      bodyClassName="p-0"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-brand-500">
            <FileSignature className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                {contract && !contract.isDraft
                  ? 'Hợp đồng điện tử chính thức'
                  : 'Bản thảo hợp đồng điện tử'}
              </span>
              <span className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-0.5 text-[11px] font-bold text-brand-500">
                {displayCode}
              </span>
            </div>
            <h2 className="mt-1 font-heading text-lg font-bold text-text-primary">
              {isCreateMode
                ? `Lập Hợp Đồng Thuê Phòng — ${form.roomCode}`
                : `Chi Tiết Hợp Đồng Thuê Phòng — ${form.roomCode}`}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
              showHistory
                ? 'border-brand-500 bg-indigo-50 text-brand-500'
                : 'border-slate-200 bg-white text-text-primary hover:bg-slate-50'
            }`}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            Lịch sử thay đổi
          </button>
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

      {/* Main 2-Column Workspace */}
      <div className="grid max-h-[72vh] grid-cols-1 overflow-y-auto bg-slate-50/50 lg:grid-cols-12 lg:overflow-hidden">
        {/* Left Form Column */}
        <div className="space-y-4 border-b border-slate-200 bg-white p-5 lg:col-span-5 lg:max-h-[72vh] lg:overflow-y-auto lg:border-b-0 lg:border-r">
          {/* Card 1: Representative */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="font-heading text-xs font-bold text-text-primary">
              Bên thuê đại diện (Chủ hợp đồng)
            </div>

            {isCreateMode ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <div>
                  <label
                    htmlFor="contract-room-code"
                    className="block text-[11px] font-semibold text-text-muted mb-1"
                  >
                    Mã phòng
                  </label>
                  <input
                    id="contract-room-code"
                    type="text"
                    value={form.roomCode}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, roomCode: event.target.value }))
                    }
                    className="h-8 w-full rounded-lg border border-slate-200 px-2.5 font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contract-tenant-name"
                    className="block text-[11px] font-semibold text-text-muted mb-1"
                  >
                    Họ tên người thuê
                  </label>
                  <input
                    id="contract-tenant-name"
                    type="text"
                    value={form.tenantName}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, tenantName: event.target.value }))
                    }
                    className="h-8 w-full rounded-lg border border-slate-200 px-2.5 font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contract-tenant-cccd"
                    className="block text-[11px] font-semibold text-text-muted mb-1"
                  >
                    Số CCCD
                  </label>
                  <input
                    id="contract-tenant-cccd"
                    type="text"
                    value={form.tenantCccd}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, tenantCccd: event.target.value }))
                    }
                    className="h-8 w-full rounded-lg border border-slate-200 px-2.5 text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contract-tenant-phone"
                    className="block text-[11px] font-semibold text-text-muted mb-1"
                  >
                    Số điện thoại
                  </label>
                  <input
                    id="contract-tenant-phone"
                    type="text"
                    value={form.tenantPhone}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, tenantPhone: event.target.value }))
                    }
                    className="h-8 w-full rounded-lg border border-slate-200 px-2.5 text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contract-tenant-email"
                    className="block text-[11px] font-semibold text-text-muted mb-1"
                  >
                    Email nhận hợp đồng điện tử
                  </label>
                  <input
                    id="contract-tenant-email"
                    type="email"
                    value={form.tenantEmail}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, tenantEmail: event.target.value }))
                    }
                    className="h-8 w-full rounded-lg border border-slate-200 px-2.5 text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-heading text-xs font-bold text-brand-500">
                  {displayInitials}
                </div>
                <div className="min-w-0 flex-1 text-xs space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-sm font-bold text-text-primary">
                      {form.tenantName}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-text-secondary">
                      {contract?.tenant.gender}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Đã đối soát chip CCCD
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-text-muted">
                    <span>CCCD: {form.tenantCccd}</span>
                    <span>SĐT: {form.tenantPhone}</span>
                  </div>
                  <div className="text-[11px] text-text-muted">{form.tenantEmail}</div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
              <span className="text-text-muted">
                Số lượng người lưu trú:{' '}
                <strong className="text-text-primary">
                  {String(contract?.tenant.occupantsCount ?? 1).padStart(2, '0')} người
                </strong>
              </span>
              <span className="font-semibold text-brand-500">Tự đứng tên hợp đồng</span>
            </div>
          </div>

          {/* Card 2: Term & Billing Cycle */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-heading font-bold text-text-primary">
                Thời hạn hợp đồng &amp; Chu kỳ
              </span>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-brand-500">
                Tự động tính ngày
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              {[6, 12].map((months) => {
                const selected = form.durationMonths === months;
                return (
                  <button
                    key={months}
                    type="button"
                    onClick={() => handleSelectDuration(months)}
                    className={`h-8 rounded-xl border font-semibold transition cursor-pointer ${
                      selected
                        ? 'border-brand-500 bg-indigo-50 text-brand-500'
                        : 'border-slate-200 bg-white text-text-secondary hover:bg-slate-50'
                    }`}
                  >
                    {months} tháng
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    durationMonths:
                      prev.durationMonths === 6 || prev.durationMonths === 12
                        ? 9
                        : prev.durationMonths,
                  }))
                }
                className={`h-8 rounded-xl border font-semibold transition cursor-pointer ${
                  form.durationMonths !== 6 && form.durationMonths !== 12
                    ? 'border-brand-500 bg-indigo-50 text-brand-500'
                    : 'border-slate-200 bg-white text-text-secondary hover:bg-slate-50'
                }`}
              >
                Tùy chỉnh
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label
                  htmlFor="contract-start-date"
                  className="block text-[11px] text-text-muted mb-1"
                >
                  Bắt đầu tính tiền thuê
                </label>
                <input
                  id="contract-start-date"
                  type="date"
                  value={form.startDateIso}
                  onChange={(event) => {
                    const start = event.target.value;
                    setForm((prev) => ({
                      ...prev,
                      startDateIso: start,
                      endDateIso: addMonthsIso(start, prev.durationMonths),
                    }));
                  }}
                  className="h-9 w-full rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="contract-end-date"
                  className="block text-[11px] text-text-muted mb-1"
                >
                  Kết thúc hợp đồng
                </label>
                <input
                  id="contract-end-date"
                  type="date"
                  value={form.endDateIso}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, endDateIso: event.target.value }))
                  }
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="contract-due-day" className="text-text-muted">
                Kỳ thu tiền hàng tháng:
              </label>
              <input
                id="contract-due-day"
                type="text"
                value={form.paymentDueDayLabel}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, paymentDueDayLabel: event.target.value }))
                }
                className="h-8 w-44 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-right text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Card 3: UC-08 Freeze */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading text-xs font-bold text-text-primary">
                Đóng băng Đơn giá &amp; Tiền cọc
              </span>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-brand-500">
                UC-08 Freeze
              </span>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-2.5 text-[11px] leading-relaxed text-brand-500">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Đơn giá dưới đây sẽ được <strong>đóng băng cố định</strong> vào bản thảo hợp đồng,
                không bị tác động nếu giá niêm yết phòng thay đổi bên ngoài.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
                <label
                  htmlFor="contract-monthly-rent"
                  className="block text-[10px] text-text-muted"
                >
                  Tiền thuê phòng tháng
                </label>
                <input
                  id="contract-monthly-rent"
                  type="number"
                  min={0}
                  step={100000}
                  value={form.monthlyRentVnd}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, monthlyRentVnd: Number(event.target.value) }))
                  }
                  className="mt-1 w-full bg-transparent font-heading text-sm font-bold tabular-nums text-text-primary focus:outline-none"
                />
                <div className="text-[10px] text-text-muted">Định kỳ mỗi tháng</div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
                <label htmlFor="contract-deposit" className="block text-[10px] text-text-muted">
                  Tiền cọc bảo đảm (1 tháng)
                </label>
                <input
                  id="contract-deposit"
                  type="number"
                  min={0}
                  step={100000}
                  value={form.depositVnd}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, depositVnd: Number(event.target.value) }))
                  }
                  className="mt-1 w-full bg-transparent font-heading text-sm font-bold tabular-nums text-text-primary focus:outline-none"
                />
                <div className="text-[10px] font-medium text-emerald-600">
                  Hoàn trả khi thanh lý
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-2.5 py-2">
                <label htmlFor="contract-electric-rate" className="text-text-muted">
                  Điện (đ/kWh)
                </label>
                <input
                  id="contract-electric-rate"
                  type="number"
                  min={0}
                  value={form.electricityRateVnd}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      electricityRateVnd: Number(event.target.value),
                    }))
                  }
                  className="w-16 text-right font-heading font-bold tabular-nums text-text-primary focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-2.5 py-2">
                <label htmlFor="contract-water-rate" className="text-text-muted">
                  Nước (đ/m³)
                </label>
                <input
                  id="contract-water-rate"
                  type="number"
                  min={0}
                  value={form.waterRateVnd}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, waterRateVnd: Number(event.target.value) }))
                  }
                  className="w-16 text-right font-heading font-bold tabular-nums text-text-primary focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card 4: Initial UC-14 Readings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-heading text-xs font-bold text-text-primary">
                Chỉ số Điện &amp; Nước bàn giao ban đầu
              </span>
              <span className="text-[10px] font-bold text-rose-600">* Bắt buộc UC-14</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-2.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-text-primary">
                    <Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    Công tơ Điện
                  </span>
                  <span className="text-[10px] text-text-muted">DDSI101</span>
                </div>
                <div className="relative h-20 overflow-hidden rounded-lg border border-slate-200">
                  <img
                    src={form.electricMeterPhotoUrl || '/assets/5d031.png'}
                    alt="Công tơ điện ban đầu"
                    className="h-full w-full object-cover"
                  />
                  <label className="absolute bottom-1 right-1 inline-flex items-center gap-1 rounded bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-text-primary shadow-sm cursor-pointer">
                    <Camera className="h-3 w-3" aria-hidden="true" />
                    Đổi ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => void handleMeterPhotoChange('electricMeterPhotoUrl', event)}
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="contract-init-electric"
                    className="text-[11px] text-text-muted"
                  >
                    Chốt (kWh):
                  </label>
                  <input
                    id="contract-init-electric"
                    type="number"
                    min={0}
                    value={form.initialElectricReading}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        initialElectricReading: Number(event.target.value),
                      }))
                    }
                    className="h-7 w-20 rounded border border-slate-200 px-2 text-right font-heading text-xs font-bold tabular-nums text-brand-500 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-2.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-text-primary">
                    <Droplets className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                    Đồng hồ Nước
                  </span>
                  <span className="text-[10px] text-text-muted">SANWA</span>
                </div>
                <div className="relative h-20 overflow-hidden rounded-lg border border-slate-200">
                  <img
                    src={form.waterMeterPhotoUrl || '/assets/955a8.png'}
                    alt="Đồng hồ nước ban đầu"
                    className="h-full w-full object-cover"
                  />
                  <label className="absolute bottom-1 right-1 inline-flex items-center gap-1 rounded bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-text-primary shadow-sm cursor-pointer">
                    <Camera className="h-3 w-3" aria-hidden="true" />
                    Đổi ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => void handleMeterPhotoChange('waterMeterPhotoUrl', event)}
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="contract-init-water" className="text-[11px] text-text-muted">
                    Chốt (m³):
                  </label>
                  <input
                    id="contract-init-water"
                    type="number"
                    min={0}
                    value={form.initialWaterReading}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        initialWaterReading: Number(event.target.value),
                      }))
                    }
                    className="h-7 w-20 rounded border border-slate-200 px-2 text-right font-heading text-xs font-bold tabular-nums text-brand-500 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 5: Rules & Additional Clauses */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 text-xs">
            <div className="font-heading font-bold text-text-primary">
              Điều khoản &amp; Nội quy đính kèm
            </div>
            <label className="flex items-start gap-2 text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={form.includePropertyRules}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, includePropertyRules: event.target.checked }))
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
              />
              <span>
                Tự động trích xuất toàn bộ <strong>Nội quy {propertyName}</strong> đã ban hành vào
                Phụ lục Hợp đồng.
              </span>
            </label>
            <div>
              <label
                htmlFor="contract-extra-agreement"
                className="block text-[11px] text-text-muted mb-1"
              >
                Thỏa thuận riêng bổ sung:
              </label>
              <textarea
                id="contract-extra-agreement"
                rows={2}
                value={form.extraAgreement}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, extraAgreement: event.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <ContractA4LivePreview
          showHistory={showHistory}
          displayCode={displayCode}
          contract={contract}
          form={form}
          propertyName={propertyName}
          landlordName={landlordName}
          landlordCccdMasked={landlordCccdMasked}
        />
      </div>

      {displayError && (
        <div
          role="alert"
          className="mx-6 my-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700"
        >
          {displayError}
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-col gap-3 border-t border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-text-primary hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Tải bản PDF xem trước
          </button>
          <span className="text-[11px] text-emerald-600 font-medium">
            ● Đồng bộ hóa bản xem trước A4 tức thời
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
            <Save className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Lưu bản nháp
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            onClick={handleSignClick}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            <FileSignature className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Ký số &amp; Gửi người thuê duyệt
          </Button>
        </div>
      </div>
    </Modal>
  );
};

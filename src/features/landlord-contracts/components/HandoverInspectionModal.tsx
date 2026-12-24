import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Droplets,
  Gauge,
  Lock,
  Save,
  Scale,
  ShieldCheck,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import { EQUIPMENT_STATUS_META, SAMPLE_EVIDENCE_GALLERY } from '../constants';
import type {
  EquipmentConditionStatus,
  HandoverChecklistItem,
  HandoverInspectionModalProps,
} from '../types';
import {
  calculateHandoverMetrics,
  formatVnd,
  readFileAsDataUrl,
  validateHandoverInput,
} from '../utils/helpers';

export const HandoverInspectionModal: React.FC<HandoverInspectionModalProps> = ({
  contract,
  isPending,
  serverError,
  onClose,
  onSaveDraft,
  onComplete,
}) => {
  const [electricNew, setElectricNew] = useState(0);
  const [waterNew, setWaterNew] = useState(0);
  const [electricPhotoUrl, setElectricPhotoUrl] = useState('');
  const [waterPhotoUrl, setWaterPhotoUrl] = useState('');
  const [checklist, setChecklist] = useState<HandoverChecklistItem[]>([]);
  const [tenantConfirmed, setTenantConfirmed] = useState(false);
  const [localError, setLocalError] = useState('');
  const [previewEvidenceId, setPreviewEvidenceId] = useState<string | null>(null);

  useEffect(() => {
    if (!contract) {
      return;
    }
    setElectricNew(contract.handover.electricNewReading);
    setWaterNew(contract.handover.waterNewReading);
    setElectricPhotoUrl(contract.handover.electricPhotoUrl || SAMPLE_EVIDENCE_GALLERY[0]);
    setWaterPhotoUrl(contract.handover.waterPhotoUrl || SAMPLE_EVIDENCE_GALLERY[1]);
    setChecklist(contract.handover.checklist.map((item) => ({ ...item })));
    setTenantConfirmed(contract.handover.tenantConfirmed);
    setLocalError('');
    setPreviewEvidenceId(null);
  }, [contract]);

  if (!contract) {
    return null;
  }

  const { handover } = contract;
  const metrics = calculateHandoverMetrics({
    electricPrevReading: handover.electricPrevReading,
    electricNewReading: electricNew,
    waterPrevReading: handover.waterPrevReading,
    waterNewReading: waterNew,
    electricRateVnd: contract.electricityRateVnd,
    waterRateVnd: contract.waterRateVnd,
    checklist,
  });

  const handleStatusChange = (itemId: string, nextStatus: EquipmentConditionStatus) => {
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) {
          return item;
        }
        return {
          ...item,
          status: nextStatus,
          repairCostVnd:
            nextStatus === 'normal'
              ? 0
              : item.repairCostVnd > 0
                ? item.repairCostVnd
                : nextStatus === 'lost'
                  ? 50000
                  : 200000,
          damageSummary:
            nextStatus === 'normal'
              ? undefined
              : item.damageSummary || `${item.name} (${nextStatus === 'lost' ? 'mất' : 'hư hỏng'})`,
        };
      }),
    );
    setLocalError('');
  };

  const handleRepairCostChange = (itemId: string, value: number) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, repairCostVnd: Math.max(0, value) } : item,
      ),
    );
  };

  const handleDamageSummaryChange = (itemId: string, summary: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, damageSummary: summary } : item)),
    );
  };

  const handlePhotoUpload = async (
    target: 'electric' | 'water',
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const url = await readFileAsDataUrl(file);
      if (target === 'electric') {
        setElectricPhotoUrl(url);
      } else {
        setWaterPhotoUrl(url);
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Không thể đọc ảnh đã chọn.');
    }
  };

  const buildInput = () => ({
    contractId: contract.id,
    electricNewReading: Number.isFinite(electricNew) ? electricNew : 0,
    waterNewReading: Number.isFinite(waterNew) ? waterNew : 0,
    electricPhotoUrl,
    waterPhotoUrl,
    checklist,
    tenantConfirmed,
  });

  const handleSaveDraftClick = () => {
    setLocalError('');
    onSaveDraft(buildInput());
  };

  const handleCompleteClick = () => {
    const payload = buildInput();
    const error = validateHandoverInput(
      payload,
      handover.electricPrevReading,
      handover.waterPrevReading,
    );
    if (error) {
      setLocalError(error);
      return;
    }
    setLocalError('');
    onComplete(payload);
  };

  const damagedOrLostChecklist = checklist.filter((item) => item.status !== 'normal');
  const displayError = localError || serverError;

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={onClose}
      size="3xl"
      showCloseButton={false}
      ariaLabel={`Biên bản kiểm tra bàn giao phòng ${contract.roomCode}`}
      bodyClassName="p-0"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Biên Bản Kiểm Tra Bàn Giao Phòng — {contract.roomCode}
          </h2>
          <p className="text-xs text-text-muted">
            Khách thuê: <strong className="text-text-primary">{contract.tenant.name}</strong> (
            {contract.tenant.phone}) • Ngày hẹn dọn đi:{' '}
            <strong className="text-text-primary">{handover.moveOutDateLabel}</strong> (
            {handover.noticeRuleLabel}).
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

      {/* Scrollable Body */}
      <div className="space-y-5 overflow-y-auto px-6 py-5">
        {/* Section 1: Utilities */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5">
            <div className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary">
              <Gauge className="h-4 w-4 text-brand-500" aria-hidden="true" />
              Chốt chỉ số Điện &amp; Nước tại thời điểm trả phòng
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-500">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Đối soát thực địa
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Electric Meter */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-heading font-bold text-text-primary">
                  <Zap className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  Điện sinh hoạt
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Kỳ trước: {handover.electricPrevReading.toLocaleString('vi-VN')} kWh
                </span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="handover-electric-new"
                    className="block text-[11px] text-text-muted mb-1"
                  >
                    Chỉ số công tơ mới:
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="handover-electric-new"
                      type="number"
                      min={0}
                      value={electricNew}
                      onChange={(event) => {
                        setElectricNew(Number(event.target.value));
                        setLocalError('');
                      }}
                      className="h-10 w-full rounded-xl border-2 border-indigo-200 bg-white px-3 font-heading text-base font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
                    />
                    <span className="text-xs font-medium text-text-muted">kWh</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-text-muted mb-1">Lượng tiêu thụ:</div>
                  <span
                    className={`inline-block whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                      electricNew < handover.electricPrevReading
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {electricNew < handover.electricPrevReading
                      ? 'Không hợp lệ'
                      : `+ ${metrics.electricUsedKwh} kWh`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                <img
                  src={electricPhotoUrl}
                  alt="Ảnh chụp công tơ điện"
                  className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <div className="min-w-0 flex-1 text-xs">
                  <div className="truncate font-semibold text-text-primary">
                    Ảnh chụp công tơ DDSI101
                  </div>
                  <div className="text-[11px] text-text-muted">
                    Tạm tính: {formatVnd(metrics.electricCostVnd)}
                  </div>
                  <label className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-500 hover:underline cursor-pointer">
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Chụp lại / Đổi ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => handlePhotoUpload('electric', event)}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Water Meter */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-heading font-bold text-text-primary">
                  <Droplets className="h-4 w-4 text-sky-500" aria-hidden="true" />
                  Nước sinh hoạt
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Kỳ trước: {handover.waterPrevReading} m³
                </span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="handover-water-new"
                    className="block text-[11px] text-text-muted mb-1"
                  >
                    Chỉ số đồng hồ mới:
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="handover-water-new"
                      type="number"
                      min={0}
                      value={waterNew}
                      onChange={(event) => {
                        setWaterNew(Number(event.target.value));
                        setLocalError('');
                      }}
                      className="h-10 w-full rounded-xl border-2 border-emerald-200 bg-white px-3 font-heading text-base font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
                    />
                    <span className="text-xs font-medium text-text-muted">m³</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-text-muted mb-1">Lượng tiêu thụ:</div>
                  <span
                    className={`inline-block whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                      waterNew < handover.waterPrevReading
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    {waterNew < handover.waterPrevReading
                      ? 'Không hợp lệ'
                      : `+ ${metrics.waterUsedM3} m³`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                <img
                  src={waterPhotoUrl}
                  alt="Ảnh chụp đồng hồ nước"
                  className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <div className="min-w-0 flex-1 text-xs">
                  <div className="truncate font-semibold text-text-primary">Đồng hồ nước Sanwa</div>
                  <div className="text-[11px] text-text-muted">
                    Tạm tính: {formatVnd(metrics.waterCostVnd)}
                  </div>
                  <label className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-500 hover:underline cursor-pointer">
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Chụp lại / Đổi ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) => handlePhotoUpload('water', event)}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: 6-Item Equipment Checklist */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold text-text-primary">
              Kiểm tra hiện trạng trang thiết bị bàn giao theo hợp đồng gốc
            </h3>
            <span className="text-xs font-medium text-text-muted">
              Tổng {checklist.length} hạng mục
            </span>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => {
              const meta = EQUIPMENT_STATUS_META[item.status];
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3.5 transition ${meta.rowClass}`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-xs font-bold text-text-primary">
                          {item.order}. {item.name}
                        </span>
                        {item.status !== 'normal' && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                          >
                            {meta.badgeLabel}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[11px] ${
                          item.status === 'damaged'
                            ? 'font-medium text-amber-800'
                            : item.status === 'lost'
                              ? 'font-medium text-rose-700'
                              : 'text-text-muted'
                        }`}
                      >
                        {item.note}
                      </p>
                    </div>

                    <div className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-white p-1">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, 'normal')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                          item.status === 'normal'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'text-text-muted hover:text-text-primary'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Bình thường
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, 'damaged')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                          item.status === 'damaged'
                            ? 'bg-amber-50 text-amber-800 border border-amber-300'
                            : 'text-text-muted hover:text-text-primary'
                        }`}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Hỏng hóc
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item.id, 'lost')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                          item.status === 'lost'
                            ? 'bg-rose-50 text-rose-700 border border-rose-300'
                            : 'text-text-muted hover:text-text-primary'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Mất mát
                      </button>
                    </div>
                  </div>

                  {item.status !== 'normal' && (
                    <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-200/70 pt-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`handover-damage-summary-${item.id}`}
                          className="block text-[10px] font-semibold uppercase text-text-muted mb-1"
                        >
                          Mô tả hạng mục bồi thường
                        </label>
                        <input
                          id={`handover-damage-summary-${item.id}`}
                          type="text"
                          value={item.damageSummary ?? ''}
                          onChange={(event) =>
                            handleDamageSummaryChange(item.id, event.target.value)
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`handover-damage-cost-${item.id}`}
                          className="block text-[10px] font-semibold uppercase text-text-muted mb-1"
                        >
                          Mức khấu trừ dự kiến (VND)
                        </label>
                        <input
                          id={`handover-damage-cost-${item.id}`}
                          type="number"
                          min={0}
                          step={50000}
                          value={item.repairCostVnd}
                          onChange={(event) =>
                            handleRepairCostChange(item.id, Number(event.target.value))
                          }
                          className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 font-heading text-xs font-bold tabular-nums text-rose-600 focus:border-brand-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Damage Compensation Summary */}
        <section className="rounded-2xl border border-amber-300 bg-amber-50/50 p-4 space-y-3">
          <div className="flex items-center gap-2 font-heading text-xs font-bold text-amber-900">
            <Scale className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Ghi nhận hư hại, mất mát &amp; Bồi thường dự kiến
          </div>

          {damagedOrLostChecklist.length === 0 ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-700">
              Toàn bộ trang thiết bị đạt trạng thái bình thường — không phát sinh khấu trừ hư hại.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {damagedOrLostChecklist.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-amber-200 bg-white p-3 text-xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-heading font-bold text-text-primary">
                      Hạng mục {idx + 1}: {item.damageSummary || item.name}
                    </div>
                    <span className="whitespace-nowrap font-heading font-bold tabular-nums text-rose-600">
                      {formatVnd(item.repairCostVnd)}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted">{item.note}</p>
                  <div className="flex items-center justify-between pt-1">
                    {item.regulationRef ? (
                      <span className="text-[10px] text-text-muted">{item.regulationRef}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewEvidenceId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="text-[11px] font-semibold text-brand-500 hover:underline cursor-pointer"
                      >
                        {previewEvidenceId === item.id ? 'Ẩn ảnh bằng chứng' : '+ Xem ảnh bằng chứng'}
                      </button>
                    )}
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                      Theo đơn giá chuẩn
                    </span>
                  </div>
                  {previewEvidenceId === item.id && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <img
                        src={SAMPLE_EVIDENCE_GALLERY[2]}
                        alt="Ảnh hiện trạng thiết bị 1"
                        className="h-16 w-full rounded-lg border border-slate-200 object-cover"
                      />
                      <img
                        src={SAMPLE_EVIDENCE_GALLERY[3]}
                        alt="Ảnh hiện trạng thiết bị 2"
                        className="h-16 w-full rounded-lg border border-slate-200 object-cover"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/80 pt-3">
            <span className="text-xs font-medium text-amber-950">
              Tổng tiền khấu trừ bồi thường dự kiến (tự động kết chuyển vào bước quyết toán cọc):
            </span>
            <span className="whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-1 font-heading text-sm font-bold tabular-nums text-rose-600">
              {metrics.repairTotalVnd > 0 ? `- ${formatVnd(metrics.repairTotalVnd)}` : '0 đ'}
            </span>
          </div>
        </section>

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
        <label className="flex items-start gap-2.5 text-xs text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={tenantConfirmed}
            onChange={(event) => {
              setTenantConfirmed(event.target.checked);
              setLocalError('');
            }}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
          />
          <div>
            <div className="font-semibold">
              Người thuê ({contract.tenant.name}) đã cùng có mặt và đồng ý với biên bản kiểm kê tại
              chỗ.
            </div>
            <div className="text-[11px] text-text-muted">
              Hợp đồng sẽ chuyển sang trạng thái &apos;Đang thanh lý cọc&apos; ngay sau khi xác
              nhận.
            </div>
          </div>
        </label>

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
            Lưu nháp biên bản
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            onClick={handleCompleteClick}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Xác nhận hoàn tất bàn giao
          </Button>
        </div>
      </div>
    </Modal>
  );
};

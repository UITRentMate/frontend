import React, { useEffect, useState } from 'react';
import { CheckCircle2, Droplets, ImagePlus, X, Zap } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { validateHandoverLiveForm } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { validateImageUploadFile } from '@/utils/contractValidators';
import {
  formatMeterReadingInput,
  normalizeMeterReadingForSubmit,
  sanitizeMeterReadingInput,
} from '@/utils/formatMeterReading';

import type { HandoverInspectionModalLiveProps } from '../types';

export const HandoverInspectionModal: React.FC<HandoverInspectionModalLiveProps> = ({
  contract,
  isPending,
  serverError,
  onClose,
  onSubmit,
}) => {
  const [electricityE0, setElectricityE0] = useState('0');
  const [waterW0, setWaterW0] = useState('0');
  const [electricPhoto, setElectricPhoto] = useState<File | null>(null);
  const [waterPhoto, setWaterPhoto] = useState<File | null>(null);
  const [electricPreview, setElectricPreview] = useState<string | null>(null);
  const [waterPreview, setWaterPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!electricPhoto) {
      setElectricPreview(null);
      return;
    }
    const url = URL.createObjectURL(electricPhoto);
    setElectricPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [electricPhoto]);

  useEffect(() => {
    if (!waterPhoto) {
      setWaterPreview(null);
      return;
    }
    const url = URL.createObjectURL(waterPhoto);
    setWaterPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [waterPhoto]);

  if (!contract) {
    return null;
  }

  const handleFileChange = (
    target: 'electric' | 'water',
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    const err = validateImageUploadFile(
      file,
      target === 'electric' ? 'Ảnh công tơ điện' : 'Ảnh công tơ nước',
    );
    if (err) {
      setLocalError(err);
      event.target.value = '';
      return;
    }
    setLocalError('');
    if (target === 'electric') {
      setElectricPhoto(file);
    } else {
      setWaterPhoto(file);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const normalizedE0 = normalizeMeterReadingForSubmit(electricityE0);
    const normalizedW0 = normalizeMeterReadingForSubmit(waterW0);
    setElectricityE0(normalizedE0);
    setWaterW0(normalizedW0);
    const err = validateHandoverLiveForm({
      electricityE0: normalizedE0,
      waterW0: normalizedW0,
      electricPhoto,
      waterPhoto,
    });
    if (err || !electricPhoto || !waterPhoto) {
      setLocalError(err ?? 'Vui lòng chọn đầy đủ 2 ảnh công tơ điện và đồng hồ nước.');
      return;
    }
    setLocalError('');
    onSubmit(contract.id, {
      electricityE0: normalizedE0,
      waterW0: normalizedW0,
      electricPhoto,
      waterPhoto,
    });
  };

  const displayError = localError || serverError;
  const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={() => {
        if (!isPending) onClose();
      }}
      size="2xl"
      showCloseButton={false}
      ariaLabel={`Biên bản bàn giao nhận phòng ${roomCode}`}
      bodyClassName="p-0"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Biên bản bàn giao nhận phòng — {roomCode}
          </h2>
          <p className="text-xs text-text-muted">
            Chốt chỉ số điện E0, nước W0 và đính kèm 2 ảnh chụp công tơ trước khi kích hoạt hợp
            đồng. Biên bản chỉ được lập 1 lần duy nhất.
          </p>
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
        {displayError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
          >
            {displayError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
            <label
              htmlFor="handover-e0-input"
              className="flex items-center gap-1.5 font-heading text-sm font-bold text-text-primary"
            >
              <Zap className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Chỉ số điện đầu kỳ (E0) *
            </label>
            <input
              id="handover-e0-input"
              type="text"
              inputMode="decimal"
              maxLength={15}
              placeholder="0"
              value={formatMeterReadingInput(electricityE0)}
              onFocus={(event) => {
                if (electricityE0 === '0') event.currentTarget.select();
              }}
              onChange={(event) =>
                setElectricityE0(sanitizeMeterReadingInput(event.target.value))
              }
              onBlur={() =>
                setElectricityE0((prev) => normalizeMeterReadingForSubmit(prev))
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-heading text-sm font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
            />
            <p className="text-[11px] text-text-muted">
              Ví dụ: 1.250 (dùng dấu phẩy cho số lẻ, tối đa 3 số)
            </p>
            <label
              htmlFor="handover-e0-photo"
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-white p-4 text-center text-xs hover:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2"
            >
              {electricPreview ? (
                <img
                  src={electricPreview}
                  alt="Xem trước công tơ điện E0"
                  className="h-28 w-full rounded-lg object-cover"
                />
              ) : (
                <>
                  <ImagePlus className="h-5 w-5 text-brand-500" aria-hidden="true" />
                  <span className="font-semibold text-text-primary">Tải ảnh công tơ điện *</span>
                  <span className="text-[11px] text-text-muted">JPEG/PNG/WebP ≤ 5MB</span>
                </>
              )}
              <input
                id="handover-e0-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => handleFileChange('electric', event)}
              />
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
            <label
              htmlFor="handover-w0-input"
              className="flex items-center gap-1.5 font-heading text-sm font-bold text-text-primary"
            >
              <Droplets className="h-4 w-4 text-sky-500" aria-hidden="true" />
              Chỉ số nước đầu kỳ (W0) *
            </label>
            <input
              id="handover-w0-input"
              type="text"
              inputMode="decimal"
              maxLength={15}
              placeholder="0"
              value={formatMeterReadingInput(waterW0)}
              onFocus={(event) => {
                if (waterW0 === '0') event.currentTarget.select();
              }}
              onChange={(event) =>
                setWaterW0(sanitizeMeterReadingInput(event.target.value))
              }
              onBlur={() =>
                setWaterW0((prev) => normalizeMeterReadingForSubmit(prev))
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-heading text-sm font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
            />
            <p className="text-[11px] text-text-muted">
              Ví dụ: 120,5 (dùng dấu phẩy cho số lẻ, tối đa 3 số)
            </p>
            <label
              htmlFor="handover-w0-photo"
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-white p-4 text-center text-xs hover:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2"
            >
              {waterPreview ? (
                <img
                  src={waterPreview}
                  alt="Xem trước đồng hồ nước W0"
                  className="h-28 w-full rounded-lg object-cover"
                />
              ) : (
                <>
                  <ImagePlus className="h-5 w-5 text-brand-500" aria-hidden="true" />
                  <span className="font-semibold text-text-primary">Tải ảnh đồng hồ nước *</span>
                  <span className="text-[11px] text-text-muted">JPEG/PNG/WebP ≤ 5MB</span>
                </>
              )}
              <input
                id="handover-w0-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => handleFileChange('water', event)}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="ghost" disabled={isPending} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isPending}
            className="bg-brand-500 hover:bg-brand-600 text-white"
          >
            <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Lưu biên bản bàn giao
          </Button>
        </div>
      </form>
    </Modal>
  );
};

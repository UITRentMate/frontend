import React, { useEffect, useState } from 'react';
import { CheckCircle2, Droplets, ImagePlus, Zap } from 'lucide-react';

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
      title={`Biên Bản Bàn Giao Nhận Phòng — ${roomCode}`}
      description="Chốt chỉ số điện E0, nước W0 và đính kèm 2 ảnh công tơ (lập 1 lần duy nhất trước khi kích hoạt)"
      size="2xl"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            form="handover-inspection-form"
            variant="primary"
            isLoading={isPending}
            className="gap-1.5"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Lưu biên bản bàn giao
          </Button>
        </div>
      }
    >
      <form
        id="handover-inspection-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 text-xs [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']"
      >
        <section>
          <h3>Chỉ số điện &amp; nước đầu kỳ</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="handover-e0-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-text-primary"
              >
                <Zap className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                Chỉ số điện đầu kỳ (E0) *
              </label>
              <div
                className="flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-canvas/70 px-3.5
                  transition focus-within:border-brand-500 focus-within:bg-white focus-within:ring-3
                  focus-within:ring-brand-500/15"
              >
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
                  className="min-w-0 flex-1 bg-transparent font-heading text-sm font-bold tabular-nums text-text-primary placeholder:text-text-disabled focus:outline-none"
                />
                <span className="shrink-0 text-xs font-medium text-text-muted">kWh</span>
              </div>
              <p className="text-[11px] text-text-muted">
                VD: 1.250 (dùng dấu phẩy cho số lẻ, tối đa 3 số)
              </p>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="handover-w0-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-text-primary"
              >
                <Droplets className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                Chỉ số nước đầu kỳ (W0) *
              </label>
              <div
                className="flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-canvas/70 px-3.5
                  transition focus-within:border-brand-500 focus-within:bg-white focus-within:ring-3
                  focus-within:ring-brand-500/15"
              >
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
                  className="min-w-0 flex-1 bg-transparent font-heading text-sm font-bold tabular-nums text-text-primary placeholder:text-text-disabled focus:outline-none"
                />
                <span className="shrink-0 text-xs font-medium text-text-muted">m³</span>
              </div>
              <p className="text-[11px] text-text-muted">
                VD: 120,5 (dùng dấu phẩy cho số lẻ, tối đa 3 số)
              </p>
            </div>
          </div>
        </section>

        <section>
          <h3>Ảnh chụp công tơ xác thực</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label
              htmlFor="handover-e0-photo"
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border border-dashed border-border-subtle bg-canvas/30 p-4 text-center text-xs transition hover:border-brand-300 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2"
            >
              {electricPreview ? (
                <img
                  src={electricPreview}
                  alt="Xem trước công tơ điện E0"
                  className="h-32 w-full rounded-sm object-cover"
                />
              ) : (
                <>
                  <ImagePlus className="h-5 w-5 text-brand-500" aria-hidden="true" />
                  <span className="font-semibold text-text-primary">Chọn ảnh công tơ điện *</span>
                  <span className="text-[11px] text-text-muted">JPEG, PNG, WebP ≤ 5MB</span>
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

            <label
              htmlFor="handover-w0-photo"
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border border-dashed border-border-subtle bg-canvas/30 p-4 text-center text-xs transition hover:border-brand-300 focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2"
            >
              {waterPreview ? (
                <img
                  src={waterPreview}
                  alt="Xem trước đồng hồ nước W0"
                  className="h-32 w-full rounded-sm object-cover"
                />
              ) : (
                <>
                  <ImagePlus className="h-5 w-5 text-brand-500" aria-hidden="true" />
                  <span className="font-semibold text-text-primary">Chọn ảnh đồng hồ nước *</span>
                  <span className="text-[11px] text-text-muted">JPEG, PNG, WebP ≤ 5MB</span>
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
        </section>

        {displayError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {displayError}
          </p>
        )}
      </form>
    </Modal>
  );
};

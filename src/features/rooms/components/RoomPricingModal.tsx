import { useState } from 'react';
import type { FormEvent } from 'react';

import { formatVndInput, rentFormatter, sanitizeVndDigits } from '@/utils/formatCurrency';
import { Button, Modal, SearchPlusIcon } from '@/components/ui';

import {
  validateLiveRoomPricingForm,
  type LiveRoomPricingFormErrors,
} from '@/features/properties/utils/propertyManagementMappers';

import { DEFAULT_ROOM_PRICING } from '../managementConstants';
import type {
  RoomPricingFormValues,
  RoomPricingModalProps,
} from '../types';
import { RoomServiceFeesSection } from './RoomServiceFeesSection';

export function RoomPricingModal({
  room,
  isPending,
  error,
  onClose,
  onSubmit,
}: RoomPricingModalProps) {
  const initialFees = room.serviceFees ? structuredClone(room.serviceFees) : [];

  const initialRent = room.monthlyRent !== null ? String(room.monthlyRent) : '';
  const initialDeposit =
    room.depositAmount !== undefined && room.depositAmount !== null
      ? String(room.depositAmount)
      : '';

  const [values, setValues] = useState<RoomPricingFormValues>({
    description: room.description ?? '',
    monthlyRent: initialRent,
    depositAmount: initialDeposit,
    electricityRate:
      room.electricityRate !== undefined
        ? String(room.electricityRate)
        : DEFAULT_ROOM_PRICING.ELECTRICITY_RATE,
    waterBillingMode: 'meter',
    waterRate:
      room.waterRate !== undefined ? String(room.waterRate) : DEFAULT_ROOM_PRICING.WATER_RATE,
    waterPerPersonRate: DEFAULT_ROOM_PRICING.WATER_PER_PERSON_RATE,
    serviceFees: initialFees,
    isPublished: room.isPublished,
  });

  const [feeAmountInputs, setFeeAmountInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialFees.map((fee) => [fee.id, String(fee.amount)])),
  );
  const [errors, setErrors] = useState<LiveRoomPricingFormErrors>({});

  const rentValue = Number(values.monthlyRent);
  const depositValue = Number(values.depositAmount);
  const depositRatioLabel =
    values.monthlyRent.trim() &&
    values.depositAmount.trim() &&
    Number.isFinite(rentValue) &&
    rentValue > 0 &&
    Number.isFinite(depositValue) &&
    depositValue >= 0
      ? `${Number((depositValue / rentValue).toFixed(1))} tháng tiền phòng`
      : 'đ';

  const roomBadgeLabel = `Phòng ${room.code.replace(/^P\./i, '')}`;

  const handleToggleFee = (feeId: string) => {
    setValues((previous) => ({
      ...previous,
      serviceFees: previous.serviceFees.map((fee) =>
        fee.id === feeId ? { ...fee, enabled: !fee.enabled } : fee,
      ),
    }));
  };

  const handleFeeAmountChange = (feeId: string, rawValue: string) => {
    const digits = sanitizeVndDigits(rawValue);
    setFeeAmountInputs((previous) => ({ ...previous, [feeId]: digits }));
    const parsed = digits === '' ? Number.NaN : Number(digits);
    setValues((previous) => ({
      ...previous,
      serviceFees: previous.serviceFees.map((fee) =>
        fee.id === feeId
          ? {
              ...fee,
              amount: Number.isFinite(parsed) && parsed >= 0 ? parsed : Number.NaN,
            }
          : fee,
      ),
    }));
  };

  const handleAddFee = (name: string, amount: number, unit: string) => {
    const id = `custom-${Date.now()}`;
    setFeeAmountInputs((previous) => ({ ...previous, [id]: String(amount) }));
    setValues((previous) => ({
      ...previous,
      serviceFees: [...previous.serviceFees, { id, name, amount, unit, enabled: true }],
    }));
  };

  const handleRemoveFee = (feeId: string) => {
    setValues((previous) => ({
      ...previous,
      serviceFees: previous.serviceFees.filter((fee) => fee.id !== feeId),
    }));
    setFeeAmountInputs((previous) => {
      const next = { ...previous };
      delete next[feeId];
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const nextErrors = validateLiveRoomPricingForm(values);
    setErrors(nextErrors);
    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }
    onSubmit({ ...values, waterBillingMode: 'meter' }, false);
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      ariaLabel={`Cấu hình Giá & Dịch vụ — ${room.code}`}
      size="xl"
      className="max-w-[700px]"
      bodyClassName="p-0 max-h-none"
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={onClose}
            className="rounded-lg px-4"
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            form="room-pricing-form"
            size="sm"
            isLoading={isPending}
            className="rounded-lg px-5"
          >
            Lưu bảng giá
          </Button>
        </div>
      }
    >
      <div className="flex flex-col bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle px-6 py-4 pr-14">
          <span className="inline-flex items-center rounded-pill border border-success-border bg-success-soft px-3 py-1 text-xs font-semibold text-secondary-600">
            {roomBadgeLabel}
          </span>
          <h2 className="font-heading text-base font-bold text-text-primary sm:text-lg">
            Cấu hình Giá &amp; Dịch vụ — {room.code}
          </h2>
        </div>

        <form
          id="room-pricing-form"
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 p-6"
        >
          <section>
            <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-bold text-text-primary before:h-4 before:w-1 before:rounded-pill before:bg-brand-500 before:content-['']">
              Tiền phòng &amp; Cọc bảo đảm
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pricing-monthly-rent"
                  className="mb-1.5 block text-xs font-medium text-text-muted"
                >
                  Giá thuê niêm yết
                </label>
                <div
                  className={`flex items-center rounded-lg border bg-canvas/50 px-3 py-2 focus-within:border-brand-500 focus-within:bg-white ${
                    errors.monthlyRent ? 'border-danger' : 'border-border-subtle'
                  }`}
                >
                  <input
                    id="pricing-monthly-rent"
                    name="monthlyRent"
                    type="text"
                    inputMode="numeric"
                    maxLength={15}
                    placeholder="VD: 3.500.000"
                    value={formatVndInput(values.monthlyRent)}
                    aria-invalid={Boolean(errors.monthlyRent)}
                    onChange={(e) =>
                      setValues({ ...values, monthlyRent: sanitizeVndDigits(e.target.value) })
                    }
                    className="w-full bg-transparent font-heading text-sm font-bold text-text-primary placeholder:font-normal placeholder:text-text-disabled focus:outline-none"
                  />
                  <span className="shrink-0 pl-2 text-xs text-text-muted">đ/tháng</span>
                </div>
                {errors.monthlyRent ? (
                  <span className="mt-1 block text-[11px] text-danger">{errors.monthlyRent}</span>
                ) : (
                  values.monthlyRent.trim() &&
                  Number.isFinite(rentValue) &&
                  rentValue > 0 && (
                    <span className="mt-1 block text-[11px] text-text-muted">
                      Hiển thị: {rentFormatter.format(rentValue)} đ/tháng
                    </span>
                  )
                )}
              </div>

              <div>
                <label
                  htmlFor="pricing-deposit-amount"
                  className="mb-1.5 block text-xs font-medium text-text-muted"
                >
                  Tiền cọc cam kết
                </label>
                <div
                  className={`flex items-center rounded-lg border bg-canvas/50 px-3 py-2 focus-within:border-brand-500 focus-within:bg-white ${
                    errors.depositAmount ? 'border-danger' : 'border-border-subtle'
                  }`}
                >
                  <input
                    id="pricing-deposit-amount"
                    name="depositAmount"
                    type="text"
                    inputMode="numeric"
                    maxLength={15}
                    placeholder="VD: 3.500.000"
                    value={formatVndInput(values.depositAmount)}
                    aria-invalid={Boolean(errors.depositAmount)}
                    onChange={(e) =>
                      setValues({ ...values, depositAmount: sanitizeVndDigits(e.target.value) })
                    }
                    className="w-full bg-transparent font-heading text-sm font-bold text-text-primary placeholder:font-normal placeholder:text-text-disabled focus:outline-none"
                  />
                  <span className="shrink-0 pl-2 text-xs font-semibold text-brand-500">
                    {depositRatioLabel}
                  </span>
                </div>
                {errors.depositAmount && (
                  <span className="mt-1 block text-[11px] text-danger">{errors.depositAmount}</span>
                )}
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-bold text-text-primary before:h-4 before:w-1 before:rounded-pill before:bg-brand-500 before:content-['']">
              Định mức Điện &amp; Nước (theo đồng hồ)
            </h3>

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pricing-electricity-rate"
                  className="mb-1.5 block text-xs font-medium text-text-muted"
                >
                  Đơn giá điện
                </label>
                <div
                  className={`flex items-center rounded-lg border bg-canvas/50 px-3 py-2 focus-within:border-brand-500 focus-within:bg-white ${
                    errors.electricityRate ? 'border-danger' : 'border-border-subtle'
                  }`}
                >
                  <input
                    id="pricing-electricity-rate"
                    name="electricityRate"
                    type="text"
                    inputMode="numeric"
                    maxLength={13}
                    placeholder="VD: 3.500"
                    value={formatVndInput(values.electricityRate)}
                    aria-invalid={Boolean(errors.electricityRate)}
                    onChange={(e) =>
                      setValues({ ...values, electricityRate: sanitizeVndDigits(e.target.value) })
                    }
                    className="w-full bg-transparent font-heading text-sm font-bold text-text-primary focus:outline-none"
                  />
                  <span className="shrink-0 pl-2 text-xs text-text-muted">đ/kWh</span>
                </div>
                {errors.electricityRate && (
                  <span className="mt-1 block text-[11px] text-danger">
                    {errors.electricityRate}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="pricing-water-rate"
                  className="mb-1.5 block text-xs font-medium text-text-muted"
                >
                  Đơn giá nước (theo m³)
                </label>
                <div
                  className={`flex items-center rounded-lg border bg-canvas/50 px-3 py-2 focus-within:border-brand-500 focus-within:bg-white ${
                    errors.waterRate ? 'border-danger' : 'border-border-subtle'
                  }`}
                >
                  <input
                    id="pricing-water-rate"
                    name="waterRate"
                    type="text"
                    inputMode="numeric"
                    maxLength={13}
                    placeholder="VD: 20.000"
                    value={formatVndInput(values.waterRate)}
                    aria-invalid={Boolean(errors.waterRate)}
                    onChange={(e) =>
                      setValues({ ...values, waterRate: sanitizeVndDigits(e.target.value) })
                    }
                    className="w-full bg-transparent font-heading text-sm font-bold text-text-primary focus:outline-none"
                  />
                  <span className="shrink-0 pl-2 text-xs text-text-muted">đ/m³</span>
                </div>
                {errors.waterRate && (
                  <span className="mt-1 block text-[11px] text-danger">{errors.waterRate}</span>
                )}
              </div>
            </div>
          </section>

          <section>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="pricing-room-description"
                className="flex items-center gap-2 font-heading text-sm font-bold text-text-primary before:h-4 before:w-1 before:rounded-pill before:bg-brand-500 before:content-['']"
              >
                Mô tả phòng hiển thị công khai
              </label>
              <span className="text-[11px] text-text-muted tabular-nums">
                {(values.description ?? '').length}/2000
              </span>
            </div>
            <textarea
              id="pricing-room-description"
              name="description"
              rows={3}
              maxLength={2000}
              placeholder="Mô tả ánh sáng, hướng ban công, nội thất sẵn có, khoảng cách tới trường/chợ..."
              value={values.description ?? ''}
              aria-invalid={Boolean(errors.description)}
              onChange={(e) =>
                setValues((previous) => ({ ...previous, description: e.target.value }))
              }
              className={`w-full rounded-lg border bg-canvas/50 px-3 py-2 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none ${
                errors.description ? 'border-danger' : 'border-border-subtle'
              }`}
            />
            {errors.description && (
              <span className="mt-1 block text-[11px] text-danger">{errors.description}</span>
            )}
          </section>

          <RoomServiceFeesSection
            serviceFees={values.serviceFees}
            feeAmountInputs={feeAmountInputs}
            error={errors.serviceFees}
            onToggleFee={handleToggleFee}
            onFeeAmountChange={handleFeeAmountChange}
            onAddFee={handleAddFee}
            onRemoveFee={handleRemoveFee}
            onValidationError={(message) =>
              setErrors((previous) => ({ ...previous, serviceFees: message }))
            }
          />

          <section className="flex items-center justify-between gap-4 rounded-xl border border-border-subtle bg-canvas/60 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-100 bg-white text-brand-500">
                <SearchPlusIcon className="size-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-text-primary">
                  Bật hiển thị phòng lên trang tìm kiếm công khai RentMate Finder
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  Chỉ hiển thị khi phòng đang trống, chưa lưu trữ, không bị khóa kiểm duyệt và khu trọ đang hoạt động.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={values.isPublished}
              aria-label="Bật hiển thị phòng lên trang tìm kiếm công khai RentMate Finder"
              onClick={() =>
                setValues((previous) => ({ ...previous, isPublished: !previous.isPublished }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-pill transition-colors ${
                values.isPublished ? 'bg-brand-500' : 'bg-border-subtle'
              }`}
            >
              <span
                className={`inline-block size-4 rounded-pill bg-white shadow-soft-xs transition-transform ${
                  values.isPublished ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </section>

          {error && (
            <p role="alert" className="text-xs font-medium text-danger">
              {error}
            </p>
          )}
        </form>
      </div>
    </Modal>
  );
}

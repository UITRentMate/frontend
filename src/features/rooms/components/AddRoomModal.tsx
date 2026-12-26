import { useState } from 'react';
import type { FormEvent } from 'react';

import { managementAssets } from '@/assets/property-management';
import { Button, Input, Modal } from '@/components/ui';
import { useAmenitiesQuery } from '@/features/amenities';
import {
  validateLiveRoomForm,
  type LiveRoomFormErrors,
} from '@/features/properties/utils/propertyManagementMappers';

import {
  DEFAULT_ROOM_PRICING,
  DEFAULT_ROOM_SERVICE_FEES,
  EMPTY_ROOM_FORM,
} from '../managementConstants';
import type { AddRoomModalProps, RoomFormValues, RoomServiceFee } from '../types';
import { RoomServiceFeesSection } from './RoomServiceFeesSection';

export function AddRoomModal({
  propertyId,
  propertyName,
  rooms,
  isPending,
  error,
  onClose,
  onSubmit,
}: AddRoomModalProps) {
  const initialFees: RoomServiceFee[] = structuredClone(DEFAULT_ROOM_SERVICE_FEES);
  const [values, setValues] = useState<RoomFormValues>({
    ...EMPTY_ROOM_FORM,
    amenities: [],
    amenityIds: [],
    monthlyRent: '',
    depositRequired: '',
    electricityRate: DEFAULT_ROOM_PRICING.ELECTRICITY_RATE,
    waterRate: DEFAULT_ROOM_PRICING.WATER_RATE,
    serviceFees: initialFees,
  });
  const [feeAmountInputs, setFeeAmountInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialFees.map((fee) => [fee.id, String(fee.amount)])),
  );
  const [errors, setErrors] = useState<LiveRoomFormErrors & { serviceFees?: string }>({});

  const amenitiesQuery = useAmenitiesQuery('ROOM');
  const amenityOptions = amenitiesQuery.data ?? [];

  const update = (field: keyof RoomFormValues, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
  };

  const toggleAmenity = (id: string, name: string) => {
    setValues((previous) => {
      const currentIds = previous.amenityIds ?? [];
      const exists = currentIds.includes(id);
      const nextIds = exists ? currentIds.filter((item) => item !== id) : [...currentIds, id];
      const nextNames = exists
        ? previous.amenities.filter((item) => item !== name)
        : [...previous.amenities, name];
      return { ...previous, amenityIds: nextIds, amenities: nextNames };
    });
  };

  const handleToggleFee = (feeId: string) => {
    setValues((previous) => ({
      ...previous,
      serviceFees: (previous.serviceFees ?? []).map((fee) =>
        fee.id === feeId ? { ...fee, enabled: !fee.enabled } : fee,
      ),
    }));
  };

  const handleFeeAmountChange = (feeId: string, rawValue: string) => {
    setFeeAmountInputs((previous) => ({ ...previous, [feeId]: rawValue }));
    const trimmed = rawValue.trim();
    const parsed = trimmed === '' ? Number.NaN : Number(trimmed);
    setValues((previous) => ({
      ...previous,
      serviceFees: (previous.serviceFees ?? []).map((fee) =>
        fee.id === feeId
          ? { ...fee, amount: Number.isFinite(parsed) && parsed >= 0 ? parsed : Number.NaN }
          : fee,
      ),
    }));
  };

  const handleAddFee = (name: string, amount: number, unit: string) => {
    const id = `custom-${Date.now()}`;
    setFeeAmountInputs((previous) => ({ ...previous, [id]: String(amount) }));
    setValues((previous) => ({
      ...previous,
      serviceFees: [...(previous.serviceFees ?? []), { id, name, amount, unit, enabled: true }],
    }));
  };

  const handleRemoveFee = (feeId: string) => {
    setValues((previous) => ({
      ...previous,
      serviceFees: (previous.serviceFees ?? []).filter((fee) => fee.id !== feeId),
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
    const nextErrors: LiveRoomFormErrors & { serviceFees?: string } = validateLiveRoomForm(
      values,
      rooms,
      propertyId,
    );
    const invalidFee = (values.serviceFees ?? []).find(
      (fee) => fee.enabled && (!fee.name.trim() || !Number.isFinite(fee.amount) || fee.amount < 0),
    );
    if (invalidFee) {
      nextErrors.serviceFees = 'Phụ phí được bật phải có tên và số tiền hợp lệ (>= 0).';
    }
    setErrors(nextErrors);
    const firstErrorField = Object.keys(nextErrors)[0];
    if (firstErrorField) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstErrorField}"]`)?.focus();
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    onSubmit(values, submitter instanceof HTMLButtonElement && submitter.value === 'price');
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Thêm Phòng Mới Vào Khu Trọ"
      description={propertyName}
      size="2xl"
      className="[&_button]:cursor-pointer [&_select]:cursor-pointer [&_button]:gap-[7px]"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button type="submit" variant="secondary" form="add-room-form" disabled={isPending}>
            Lưu phòng
          </Button>
          <Button type="submit" value="price" form="add-room-form" isLoading={isPending}>
            Lưu &amp; Cấu hình giá / hiển thị{' '}
            <img src={managementAssets.room.configurePriceIcon} alt="" />
          </Button>
        </div>
      }
    >
      <form
        id="add-room-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']"
      >
        <section>
          <h3>Định danh &amp; thông số kỹ thuật phòng</h3>
          <div className="mt-3 grid grid-cols-1 items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              id="room-code"
              name="code"
              label="Tên / Mã *"
              placeholder="VD: P.101"
              value={values.code}
              onChange={(e) => update('code', e.target.value)}
              error={errors.code}
              required
              helperText="Duy nhất trong khu"
            />
            <Input
              id="room-floor"
              name="floor"
              label="Tầng (0 = tầng trệt)"
              type="number"
              min="0"
              max="200"
              step="1"
              placeholder="VD: 1"
              value={values.floor}
              onChange={(e) => update('floor', e.target.value)}
              error={errors.floor}
              helperText="Có thể để trống"
            />
            <Input
              id="room-area"
              name="area"
              label="Diện tích (m²) *"
              type="number"
              step="any"
              placeholder="VD: 25"
              value={values.area}
              onChange={(e) => update('area', e.target.value)}
              error={errors.area}
              required
            />
            <Input
              id="room-capacity"
              name="capacity"
              label="Sức chứa (người) *"
              type="number"
              min="1"
              max="50"
              step="1"
              placeholder="VD: 2"
              value={values.capacity}
              onChange={(e) => update('capacity', e.target.value)}
              error={errors.capacity}
              required
            />
          </div>
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="room-description"
                className="text-xs font-medium text-text-secondary"
              >
                Mô tả phòng (không bắt buộc)
              </label>
              <span className="text-[11px] text-text-muted tabular-nums">
                {(values.description ?? '').length}/2000
              </span>
            </div>
            <textarea
              id="room-description"
              name="description"
              rows={3}
              maxLength={2000}
              placeholder="Mô tả ánh sáng, hướng ban công, nội thất sẵn có, khoảng cách tới trường/chợ..."
              value={values.description ?? ''}
              onChange={(e) => update('description', e.target.value)}
              aria-invalid={Boolean(errors.description)}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none ${
                errors.description ? 'border-danger' : 'border-border-subtle'
              }`}
            />
            {errors.description && (
              <span className="mt-1 block text-[11px] text-danger">{errors.description}</span>
            )}
          </div>
        </section>

        <section>
          <h3>Giá thuê, tiền cọc &amp; điện nước (bắt buộc)</h3>
          <div className="grid grid-cols-1 items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              id="room-monthly-rent"
              name="monthlyRent"
              label="Giá thuê (đ/tháng) *"
              type="number"
              min="0"
              step="50000"
              placeholder="VD: 3500000"
              value={values.monthlyRent ?? ''}
              onChange={(e) => update('monthlyRent', e.target.value)}
              error={errors.monthlyRent}
              required
            />
            <Input
              id="room-deposit"
              name="depositRequired"
              label="Tiền cọc (đ) *"
              type="number"
              min="0"
              step="50000"
              placeholder="VD: 3500000"
              value={values.depositRequired ?? ''}
              onChange={(e) => update('depositRequired', e.target.value)}
              error={errors.depositRequired}
              required
            />
            <Input
              id="room-electricity-rate"
              name="electricityRate"
              label="Giá điện (đ/kWh) *"
              type="number"
              min="0"
              step="100"
              value={values.electricityRate ?? ''}
              onChange={(e) => update('electricityRate', e.target.value)}
              error={errors.electricityRate}
              required
            />
            <Input
              id="room-water-rate"
              name="waterRate"
              label="Giá nước (đ/m³) *"
              type="number"
              min="0"
              step="1000"
              value={values.waterRate ?? ''}
              onChange={(e) => update('waterRate', e.target.value)}
              error={errors.waterRate}
              required
            />
          </div>
        </section>

        <RoomServiceFeesSection
          serviceFees={values.serviceFees ?? []}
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

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3>Tiện ích &amp; nội thất trong phòng</h3>
            <span className="text-[11px] text-brand-500">
              Đã chọn {(values.amenityIds ?? []).length} tiện ích
            </span>
          </div>
          {amenitiesQuery.isPending ? (
            <p className="text-xs text-text-muted">Đang tải danh mục tiện ích...</p>
          ) : amenitiesQuery.isError ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-danger">
              <span>Không thể tải danh mục tiện ích phòng.</span>
              <button
                type="button"
                onClick={() => {
                  void amenitiesQuery.refetch();
                }}
                className="cursor-pointer font-semibold text-brand-500 hover:underline"
              >
                Thử lại
              </button>
            </div>
          ) : amenityOptions.length === 0 ? (
            <p className="text-xs text-text-muted">
              Chưa có danh mục tiện ích phòng. Bạn có thể cập nhật sau khi tạo.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {amenityOptions.map((amenity) => {
                const checked = (values.amenityIds ?? []).includes(amenity.id);
                return (
                  <label
                    key={amenity.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-sm border p-[9px] text-[11px] ${
                      checked
                        ? 'border-brand-500 bg-brand-50 text-text-primary'
                        : 'border-border-subtle bg-canvas text-text-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity.id, amenity.name)}
                      className="size-4 shrink-0 cursor-pointer accent-brand-500"
                    />
                    <span className="truncate">{amenity.name}</span>
                  </label>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h3>Trạng thái ban đầu &amp; hình ảnh</h3>
          <div className="flex flex-wrap justify-between gap-3 rounded-[12px] border border-border-subtle bg-canvas p-3.5 text-[11px] text-text-muted">
            <span>
              Khai thác: <b className="text-secondary-600">● Trống</b> • Hiển thị:{' '}
              <b>● Đã ẩn</b> (bật hiển thị sau khi tải ảnh và rà soát giá).
            </span>
            <span>Ảnh phòng (tối đa 10 ảnh) sẽ được tải sau khi tạo phòng.</span>
          </div>
        </section>

        {error && (
          <p role="alert" className="text-xs font-medium text-danger">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

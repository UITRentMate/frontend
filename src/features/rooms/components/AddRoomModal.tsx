import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { managementAssets } from '@/assets/property-management';
import { Button, Input, Modal } from '@/components/ui';
import { useAmenitiesQuery } from '@/features/amenities';
import { validateRoomImageBatch } from '@/features/media-uploads/utils/validation';
import {
  MAX_ROOM_MONEY_AMOUNT,
  validateLiveRoomForm,
  type LiveRoomFormErrors,
} from '@/features/properties/utils/propertyManagementMappers';
import { formatVndInput, sanitizeVndDigits } from '@/utils/formatCurrency';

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
  const [selectedImages, setSelectedImages] = useState<Array<{ file: File; previewUrl: string }>>(
    [],
  );
  const [imageError, setImageError] = useState('');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    previewUrlsRef.current = selectedImages.map((item) => item.previewUrl);
  }, [selectedImages]);

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const amenitiesQuery = useAmenitiesQuery('ROOM');
  const amenityOptions = amenitiesQuery.data ?? [];

  const update = (field: keyof RoomFormValues, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
  };

  const updateMoney = (
    field: 'monthlyRent' | 'depositRequired' | 'electricityRate' | 'waterRate',
    rawValue: string,
  ) => {
    update(field, sanitizeVndDigits(rawValue));
  };

  const handleImagesSelected = (fileList: FileList | null) => {
    setImageError('');
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    const combinedFiles = [...selectedImages.map((item) => item.file), ...incoming];
    const validationErr = validateRoomImageBatch(combinedFiles);
    if (validationErr) {
      setImageError(validationErr);
      if (imageInputRef.current) imageInputRef.current.value = '';
      return;
    }
    const nextEntries = incoming.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setSelectedImages((prev) => [...prev, ...nextEntries]);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleRemoveSelectedImage = (index: number) => {
    setImageError('');
    setSelectedImages((prev) => {
      const target = prev[index];
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, idx) => idx !== index);
    });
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
    const digits = sanitizeVndDigits(rawValue);
    setFeeAmountInputs((previous) => ({ ...previous, [feeId]: digits }));
    const parsed = digits === '' ? Number.NaN : Number(digits);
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
      (fee) =>
        fee.enabled &&
        (!fee.name.trim() ||
          !Number.isFinite(fee.amount) ||
          fee.amount < 0 ||
          fee.amount > MAX_ROOM_MONEY_AMOUNT),
    );
    if (invalidFee) {
      nextErrors.serviceFees =
        'Phụ phí được bật phải có tên và số tiền hợp lệ (0 – 999.999.999.999 đ).';
    }
    setErrors(nextErrors);
    const firstErrorField = Object.keys(nextErrors)[0];
    if (firstErrorField) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstErrorField}"]`)?.focus();
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    onSubmit(
      values,
      submitter instanceof HTMLButtonElement && submitter.value === 'price',
      selectedImages.map((item) => item.file),
    );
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
              type="text"
              inputMode="numeric"
              maxLength={15}
              placeholder="VD: 3.500.000"
              value={formatVndInput(values.monthlyRent)}
              onChange={(e) => updateMoney('monthlyRent', e.target.value)}
              error={errors.monthlyRent}
              required
            />
            <Input
              id="room-deposit"
              name="depositRequired"
              label="Tiền cọc (đ) *"
              type="text"
              inputMode="numeric"
              maxLength={15}
              placeholder="VD: 3.500.000"
              value={formatVndInput(values.depositRequired)}
              onChange={(e) => updateMoney('depositRequired', e.target.value)}
              error={errors.depositRequired}
              required
            />
            <Input
              id="room-electricity-rate"
              name="electricityRate"
              label="Giá điện (đ/kWh) *"
              type="text"
              inputMode="numeric"
              maxLength={13}
              placeholder="VD: 3.500"
              value={formatVndInput(values.electricityRate)}
              onChange={(e) => updateMoney('electricityRate', e.target.value)}
              error={errors.electricityRate}
              required
            />
            <Input
              id="room-water-rate"
              name="waterRate"
              label="Giá nước (đ/m³) *"
              type="text"
              inputMode="numeric"
              maxLength={13}
              placeholder="VD: 20.000"
              value={formatVndInput(values.waterRate)}
              onChange={(e) => updateMoney('waterRate', e.target.value)}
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
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3>Hình ảnh phòng trọ (tối đa 10 ảnh)</h3>
            <span className="text-[11px] text-text-muted">
              Đã chọn {selectedImages.length}/10 ảnh
            </span>
          </div>
          <div className="space-y-3 rounded-[12px] border border-dashed border-brand-200 bg-canvas p-3.5 text-[11px] text-text-muted">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                Hỗ trợ JPEG, PNG, WebP (mỗi ảnh ≤ 5MB). Ảnh đầu tiên sẽ làm ảnh bìa của phòng.
              </span>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={isPending || selectedImages.length >= 10}
                className="hidden"
                onChange={(e) => handleImagesSelected(e.target.files)}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isPending || selectedImages.length >= 10}
                onClick={() => imageInputRef.current?.click()}
              >
                Chọn ảnh phòng
              </Button>
            </div>

            {imageError && (
              <p role="alert" className="text-xs font-medium text-danger">
                {imageError}
              </p>
            )}

            {selectedImages.length > 0 && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
                {selectedImages.map((item, idx) => (
                  <figure
                    key={item.previewUrl}
                    className="overflow-hidden rounded-lg border border-border-subtle bg-white"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <img
                        src={item.previewUrl}
                        alt={`Ảnh phòng xem trước ${idx + 1}`}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-2 py-1 text-[10px]">
                      <span className="truncate font-medium text-text-muted">
                        {idx === 0 ? 'Ảnh bìa' : `Ảnh #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        disabled={isPending}
                        aria-label={`Xóa ảnh ${item.file.name}`}
                        onClick={() => handleRemoveSelectedImage(idx)}
                        className="cursor-pointer font-semibold text-danger hover:underline disabled:opacity-50"
                      >
                        Xóa
                      </button>
                    </div>
                  </figure>
                ))}
              </div>
            )}

            <p className="border-t border-border-subtle pt-2.5">
              Khai thác: <b className="text-secondary-600">● Trống</b> • Hiển thị:{' '}
              <b>● Đã ẩn</b> (bật hiển thị sau khi rà soát giá và ảnh phòng).
            </p>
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

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { managementAssets } from '@/assets/property-management';
import { Button, CheckCircle2Icon, ClockIcon, Modal } from '@/components/ui';
import { useAmenitiesQuery } from '@/features/amenities';
import { PropertyLocationPicker } from '@/features/maps/components/PropertyLocationPicker';
import { validateMediaImageFile } from '@/features/media-uploads/utils/validation';

import { PROPERTY_SETTINGS_DEFAULTS } from '../constants';
import type {
  PropertySettingsModalProps,
  PropertySettingsValues,
} from '../types';
import {
  validateLivePropertyForm,
  type LivePropertyFormErrors,
} from '../utils/propertyManagementMappers';
import { PropertyAddressSection } from './PropertyAddressSection';
import { PropertyArchiveSection } from './PropertyArchiveSection';

export function PropertySettingsModal({
  property,
  rooms,
  isPending,
  error,
  onClose,
  onSubmit,
  onUploadCoverImage,
  onToggleArchive,
}: PropertySettingsModalProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<PropertySettingsValues>({
    name: property.name,
    city: property.city,
    district: property.district,
    ward: property.ward,
    street: property.street,
    latitude: property.latitude ?? null,
    longitude: property.longitude ?? null,
    amenities: [...property.amenities],
    amenityIds: [...(property.amenityIds ?? [])],
    houseRules: property.houseRules ?? '',
    coverImageUrl: property.coverImageUrl ?? null,
    gateMode: property.gateMode,
    visitorRules: [...(property.visitorRules ?? [])],
    safetyRules: [...property.safetyRules],
    quietPetRules: [...(property.quietPetRules ?? [])],
    isArchived: Boolean(property.isArchived),
  });
  const [errors, setErrors] = useState<LivePropertyFormErrors>({});
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [coverError, setCoverError] = useState('');
  const [archiveError, setArchiveError] = useState('');

  const amenitiesQuery = useAmenitiesQuery('PROPERTY');
  const amenityOptions = amenitiesQuery.data ?? [];

  const occupiedCount = rooms.filter((room) => room.status === 'occupied').length;
  const reservedCount = rooms.filter((room) => room.status === 'reserved').length;
  const vacantCount = rooms.filter((room) => room.status === 'vacant').length;
  const hasActiveObligations = occupiedCount > 0 || reservedCount > 0;
  const isArchived = Boolean(property.isArchived);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const nextErrors = validateLivePropertyForm(values);
    setErrors(nextErrors);
    const firstErrorField = Object.keys(nextErrors)[0];
    if (firstErrorField) {
      if (firstErrorField !== 'name' && firstErrorField !== 'houseRules') {
        setIsEditingAddress(true);
      }
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>(`[name="${firstErrorField}"]`)?.focus();
      });
      return;
    }
    onSubmit({
      ...values,
      coverImageUrl: property.coverImageUrl ?? values.coverImageUrl ?? null,
    });
  };

  const handleCoverFileChange = async (file: File | undefined) => {
    setCoverError('');
    if (!file || !onUploadCoverImage) return;
    const validationErr = validateMediaImageFile(file, 'Ảnh bìa khu trọ');
    if (validationErr) {
      setCoverError(validationErr);
      if (coverInputRef.current) coverInputRef.current.value = '';
      return;
    }
    try {
      await onUploadCoverImage(file);
    } catch (err) {
      setCoverError(err instanceof Error ? err.message : 'Không thể tải ảnh bìa khu trọ.');
    } finally {
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleToggleArchive = async () => {
    setArchiveError('');
    if (!isArchived && hasActiveObligations) return;
    if (!onToggleArchive) return;
    try {
      await onToggleArchive(!isArchived);
    } catch (err) {
      setArchiveError(err instanceof Error ? err.message : 'Không thể cập nhật trạng thái khu trọ.');
    }
  };

  const displayCoverUrl = property.coverImageUrl ?? values.coverImageUrl ?? null;

  return (
    <Modal
      isOpen
      onClose={onClose}
      ariaLabel="Cài Đặt & Nội Quy Khu Trọ"
      size="3xl"
      className="max-w-[1060px]"
      bodyClassName="p-0 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <ClockIcon className="size-4 shrink-0 text-text-muted" />
            <span>
              Tạo ngày:{' '}
              <strong className="font-semibold text-text-primary">
                {property.updatedAtLabel ?? PROPERTY_SETTINGS_DEFAULTS.UPDATED_AT_LABEL}
              </strong>
            </span>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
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
              form="property-settings-form"
              size="sm"
              isLoading={isPending}
              className="rounded-lg px-4"
            >
              <CheckCircle2Icon className="size-4 shrink-0" />
              Lưu thay đổi cài đặt
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle bg-white px-5 py-4 pr-14">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-100 bg-brand-50">
            <img src={managementAssets.page.settingsIcon} alt="" className="size-5" />
          </span>
          <h2 className="font-heading text-base font-bold text-text-primary sm:text-lg">
            Cài Đặt &amp; Nội Quy Khu Trọ
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-500">
            <img src={managementAssets.page.propertyIcon} alt="" className="size-3.5" />
            {values.name || property.name}
          </span>
          <span className="inline-flex items-center gap-1 rounded-pill border border-success-border bg-success-soft px-2.5 py-1 text-xs font-semibold text-secondary-600">
            ● {rooms.length} Phòng
          </span>
        </div>

        <form
          ref={formRef}
          id="property-settings-form"
          noValidate
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 bg-canvas/70 p-5 lg:grid-cols-2"
        >
          <div className="flex flex-col gap-4">
            <PropertyAddressSection
              profileCode={property.id.slice(0, 8).toUpperCase()}
              values={values}
              errors={errors}
              isEditingAddress={isEditingAddress}
              onToggleEditAddress={() => setIsEditingAddress((previous) => !previous)}
              onChange={setValues}
            />

            <section className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-xs bg-brand-50 font-heading text-xs font-bold text-brand-500">
                  01b
                </span>
                <div>
                  <h3 className="font-heading text-sm font-bold text-text-primary">
                    Vị trí trên bản đồ OpenStreetMap
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    Giúp người thuê dễ xem vị trí thực tế và chỉ đường tới khu trọ.
                  </p>
                </div>
              </div>
              <PropertyLocationPicker
                addressHint={[values.street, values.ward, values.district, values.city]
                  .filter(Boolean)
                  .join(', ')}
                latitude={values.latitude}
                longitude={values.longitude}
                onChange={({ latitude, longitude }) =>
                  setValues((previous) => ({ ...previous, latitude, longitude }))
                }
              />
            </section>

            <section className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-xs bg-brand-50 font-heading text-xs font-bold text-brand-500">
                    02
                  </span>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-text-primary">
                      Ảnh bìa khu trọ
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      1 ảnh bìa đại diện khu trọ (JPEG/PNG/WebP, tối đa 5MB).
                    </p>
                  </div>
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    void handleCoverFileChange(e.target.files?.[0]);
                  }}
                />
                <button
                  type="button"
                  disabled={isPending || !onUploadCoverImage}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50/70 px-3 py-1.5 text-xs font-semibold text-brand-500 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <img src={managementAssets.property.uploadIcon} alt="" className="size-3.5" />
                  Tải ảnh bìa
                </button>
              </div>

              <div className="aspect-[16/9] overflow-hidden rounded-lg border border-border-subtle bg-canvas">
                {displayCoverUrl ? (
                  <img
                    src={displayCoverUrl}
                    alt={`Ảnh bìa ${property.name}`}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="grid size-full place-items-center text-xs text-text-muted">
                    Chưa có ảnh bìa khu trọ
                  </div>
                )}
              </div>

              {coverError && (
                <p role="alert" className="mt-2 text-[11px] text-danger">
                  {coverError}
                </p>
              )}
            </section>

            <section className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-xs bg-brand-50 font-heading text-xs font-bold text-brand-500">
                    03
                  </span>
                  <h3 className="font-heading text-sm font-bold text-text-primary">
                    Tiện ích chung khu trọ
                  </h3>
                </div>
                <span className="rounded-pill border border-success-border bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-secondary-600">
                  {(values.amenityIds ?? []).length}/{amenityOptions.length} tiện ích bật
                </span>
              </div>

              {amenitiesQuery.isPending ? (
                <p className="text-xs text-text-muted">Đang tải danh mục tiện ích...</p>
              ) : amenitiesQuery.isError ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-danger">
                  <span>Không thể tải danh mục tiện ích khu trọ.</span>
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
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {amenityOptions.map((amenity) => {
                    const checked = (values.amenityIds ?? []).includes(amenity.id);
                    return (
                      <label
                        key={amenity.id}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs transition ${
                          checked
                            ? 'border-brand-200 bg-white font-medium text-text-primary shadow-soft-xs'
                            : 'border-border-subtle bg-canvas/70 text-text-muted'
                        }`}
                      >
                        <span className="truncate">{amenity.name}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAmenity(amenity.id, amenity.name)}
                          className="size-4 shrink-0 cursor-pointer accent-brand-500"
                        />
                      </label>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="flex flex-col gap-4">
            <section className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-xs bg-brand-50 font-heading text-xs font-bold text-brand-500">
                  04
                </span>
                <h3 className="font-heading text-sm font-bold text-text-primary">
                  Nội quy &amp; quy định chung
                </h3>
              </div>
              <textarea
                name="houseRules"
                rows={7}
                maxLength={2000}
                value={values.houseRules ?? ''}
                onChange={(e) => setValues((prev) => ({ ...prev, houseRules: e.target.value }))}
                placeholder="Nhập nội quy khu trọ (mỗi dòng một quy định, tối đa 2000 ký tự)..."
                className="w-full rounded-lg border border-border-subtle bg-canvas px-3 py-2.5 text-xs leading-5 text-text-primary focus:border-brand-500 focus:bg-white focus:outline-none"
              />
              {errors.houseRules && (
                <p className="mt-1.5 text-[11px] text-danger">{errors.houseRules}</p>
              )}
            </section>

            <PropertyArchiveSection
              occupiedCount={occupiedCount}
              reservedCount={reservedCount}
              vacantCount={vacantCount}
              isArchived={isArchived}
              isPending={isPending}
              error={archiveError || error}
              onToggleArchive={() => {
                void handleToggleArchive();
              }}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
}

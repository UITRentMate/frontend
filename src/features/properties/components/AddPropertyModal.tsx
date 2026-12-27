import { useState } from 'react';
import type { FormEvent } from 'react';

import { managementAssets } from '@/assets/property-management';
import { Button, Input, Modal } from '@/components/ui';
import { useAmenitiesQuery } from '@/features/amenities';
import { PropertyLocationPicker } from '@/features/maps/components/PropertyLocationPicker';

import { EMPTY_PROPERTY_FORM } from '../constants';
import type { AddPropertyModalProps, PropertyFormValues } from '../types';
import {
  validateLivePropertyForm,
  type LivePropertyFormErrors,
} from '../utils/propertyManagementMappers';

export function AddPropertyModal({ isPending, error, onClose, onSubmit }: AddPropertyModalProps) {
  const [values, setValues] = useState<PropertyFormValues>({
    ...EMPTY_PROPERTY_FORM,
    amenities: [],
    amenityIds: [],
    houseRules: '',
    safetyRules: [],
  });
  const [errors, setErrors] = useState<LivePropertyFormErrors>({});
  const amenitiesQuery = useAmenitiesQuery('PROPERTY');
  const amenityOptions = amenitiesQuery.data ?? [];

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
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstErrorField}"]`)?.focus();
      return;
    }
    onSubmit(values);
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Thêm Khu Trọ Mới"
      description="Khu trọ là gốc dữ liệu dùng để quản lý phòng, ký hợp đồng và cấu hình dịch vụ trực thuộc."
      size="3xl"
      className="[&_button]:cursor-pointer [&_select]:cursor-pointer [&_button]:gap-[7px]"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <small className="text-[11px] text-text-muted">
            Sau khi tạo thành công, bạn có thể tải ảnh bìa và thêm phòng trọ mới.
          </small>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
              Hủy bỏ
            </Button>
            <Button type="submit" form="add-property-form" isLoading={isPending}>
              <img src={managementAssets.property.createPropertyIcon} alt="" />
              Tạo khu trọ mới
            </Button>
          </div>
        </div>
      }
    >
      <form
        id="add-property-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']"
      >
        <section>
          <h3>Thông tin nhận diện &amp; vị trí hành chính</h3>
          <Input
            id="property-name"
            name="name"
            label="Tên khu trọ *"
            required
            placeholder="VD: Khu trọ Xanh Thủ Đức"
            value={values.name}
            error={errors.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
          />
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              id="property-city"
              name="city"
              label="Tỉnh / Thành phố *"
              required
              placeholder="VD: TP. Hồ Chí Minh"
              value={values.city}
              error={errors.city}
              onChange={(e) => setValues({ ...values, city: e.target.value })}
            />
            <Input
              id="property-district"
              name="district"
              label="Quận / Huyện / TP *"
              required
              placeholder="VD: TP. Thủ Đức"
              value={values.district}
              error={errors.district}
              onChange={(e) => setValues({ ...values, district: e.target.value })}
            />
            <Input
              id="property-ward"
              name="ward"
              label="Phường / Xã *"
              required
              placeholder="VD: Phường Linh Trung"
              value={values.ward}
              error={errors.ward}
              onChange={(e) => setValues({ ...values, ward: e.target.value })}
            />
            <Input
              id="property-street"
              name="street"
              label="Số nhà, tên đường *"
              required
              placeholder="VD: 123 Đường số 5"
              value={values.street}
              error={errors.street}
              onChange={(e) => setValues({ ...values, street: e.target.value })}
            />
          </div>
        </section>

        <section>
          <h3>Ghim vị trí trên bản đồ OpenStreetMap (tùy chọn)</h3>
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

        <section>
          <h3>Tiện ích chung của khu trọ</h3>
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
          ) : amenityOptions.length === 0 ? (
            <p className="text-xs text-text-muted">
              Chưa có danh mục tiện ích khu trọ. Bạn có thể cập nhật sau khi tạo.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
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
          <h3>Nội quy khu trọ</h3>
          <label htmlFor="property-house-rules" className="mb-1.5 block text-xs font-semibold text-text-primary">
            Quy định giờ giấc, an ninh, giữ gìn vệ sinh (mỗi dòng một ý, tối đa 2000 ký tự)
          </label>
          <textarea
            id="property-house-rules"
            name="houseRules"
            rows={4}
            maxLength={2000}
            value={values.houseRules ?? ''}
            onChange={(e) => setValues({ ...values, houseRules: e.target.value })}
            placeholder="VD:&#10;- Đóng cổng lúc 23:30 (tự mở bằng vân tay)&#10;- Giữ yên tĩnh sau 22:00&#10;- Không sử dụng bếp than / gas mini"
            className="w-full rounded-sm border border-border-subtle bg-canvas px-3 py-2 text-xs leading-5 text-text-primary focus:border-brand-500 focus:bg-white focus:outline-none"
          />
          {errors.houseRules && (
            <p className="mt-1 text-[11px] text-danger">{errors.houseRules}</p>
          )}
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

import { managementAssets } from '@/assets/property-management';

import { Button } from '@/components/ui';

import type { PropertySelectorHeaderProps } from '../types';
import { buildAddressString } from '../utils/propertyManagementMappers';

export function PropertySelectorHeader({
  property,
  properties,
  roomCount,
  vacantCount,
  onSelectProperty,
  onOpenSettings,
  onOpenAddProperty,
}: PropertySelectorHeaderProps) {
  return (
    <section
      className="flex items-center justify-between gap-5 p-[17px] border border-border-subtle rounded-[12px]
        bg-surface-card shadow-soft-sm [&>div:first-child]:min-w-0 max-[1250px]:flex-col max-[1250px]:items-start
        max-[640px]:p-3"
    >
      <div>
        {property ? (
          <>
            <label
              className="inline-flex max-w-full items-center gap-3 rounded-sm border border-border-subtle bg-canvas px-3.5
                py-[11px] [&>img]:box-content [&>img]:rounded-sm [&>img]:border [&>img]:border-brand-200
                [&>img]:bg-brand-50 [&>img]:p-2.5 [&>span]:min-w-0 [&_select]:w-full [&_select]:max-w-[400px]
                [&_select]:font-heading [&_select]:text-base/6 [&_select]:font-bold [&_select]:text-text-primary
                [&_small]:mt-[3px] [&_small]:block [&_small]:text-xs [&_small]:text-text-muted
                [&_small_b]:text-secondary-600 max-[640px]:[&_select]:text-[13px] max-[640px]:[&>img]:p-1.5
                max-[480px]:w-full max-[480px]:p-2.5"
            >
              <img src={managementAssets.page.propertyIcon} alt="" />
              <span>
                <select
                  aria-label="Khu trọ đang quản lý"
                  value={property.id}
                  onChange={(e) => onSelectProperty(e.target.value)}
                >
                  {properties.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <small>
                  Tổng: {roomCount} phòng • <b>{vacantCount} phòng trống</b>
                </small>
              </span>
            </label>
            <div
              className="mt-3 flex flex-wrap items-center gap-2 [&>span:first-child]:inline-flex [&>span:first-child]:items-center [&>span:first-child]:gap-[7px]
                [&>span:first-child]:rounded-pill [&>span:first-child]:border [&>span:first-child]:border-border-subtle [&>span:first-child]:bg-canvas [&>span:first-child]:px-[11px]
                [&>span:first-child]:py-1.5 [&>span:first-child]:text-[11px] max-[640px]:[&>span:first-child]:rounded-sm"
            >
              <span>
                <img src={managementAssets.page.locationIcon} alt="" />
                {buildAddressString(property)}
              </span>
              <span
                className={`inline-block whitespace-nowrap rounded-pill border px-[9px] py-1 font-sans text-[10px]/[15px] font-semibold aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-current ${
                  property.isArchived
                    ? 'border-warning-border bg-warning-soft text-warning'
                    : 'border-success-border bg-success-soft text-secondary-600'
                }`}
              >
                {property.isArchived ? '● Đã lưu trữ' : '● Đang hoạt động ổn định'}
              </span>
            </div>
          </>
        ) : (
          <h2>Chưa có khu trọ</h2>
        )}
      </div>

      <div
        className="flex items-center gap-2 [&_button]:max-w-[170px] [&_button]:text-xs max-[640px]:flex-wrap
          max-[480px]:[&_button]:max-w-none"
      >
        <Button type="button" variant="outline" disabled={!property} onClick={onOpenSettings}>
          <img src={managementAssets.page.settingsIcon} alt="" />
          Cài đặt &amp; Nội quy khu trọ
        </Button>
        <Button type="button" onClick={onOpenAddProperty}>
          <img src={managementAssets.page.addPropertyIcon} alt="" />
          Thêm khu trọ mới
        </Button>
      </div>
    </section>
  );
}

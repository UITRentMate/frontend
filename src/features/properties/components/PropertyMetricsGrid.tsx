import { managementAssets } from '@/assets/property-management';
import { rentFormatter } from '@/utils/formatCurrency';

import type { PropertyMetricsGridProps } from '../types';

export function PropertyMetricsGrid({
  totalRooms,
  occupiedCount,
  vacantCount,
  reservedCount,
  expectedRevenue,
}: PropertyMetricsGridProps) {
  const occupancyRate = totalRooms
    ? ((occupiedCount / totalRooms) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
    : 0;

  return (
    <>
      <div
        className="grid grid-cols-4 gap-4 [&>section]:flex [&>section]:min-h-[120px] [&>section]:items-center
          [&>section]:justify-between [&>section]:gap-2 [&>section]:rounded-[12px] [&>section]:border
          [&>section]:border-border-subtle [&>section]:bg-surface-card [&>section]:p-[17px]
          [&>section]:shadow-soft-sm [&_h2]:font-sans [&_h2]:text-[10px]/[17px] [&_h2]:font-bold
          [&_h2]:tracking-[.4px] [&_h2]:text-text-muted [&_h2]:uppercase [&_strong]:my-[5px] [&_strong]:block
          [&_strong]:font-heading [&_strong]:text-[clamp(20px,1.7vw,28px)] [&_strong]:leading-[1.4]
          [&_strong]:font-bold [&_small]:block [&_small]:text-[10px] [&_small]:text-secondary-600
          [&_strong_small]:inline [&_strong_small]:font-sans [&_strong_small]:text-xs [&_strong_small]:font-normal
          [&_strong_small]:text-text-muted [&>section>span]:grid [&>section>span]:shrink-0
          [&>section>span]:place-items-center [&>section>span]:rounded-sm [&>section>span]:border
          [&>section>span]:border-brand-100 [&>section>span]:bg-brand-50 [&>section>span]:p-3
          [&>section:nth-child(2)>span]:border-success-border [&>section:nth-child(2)>span]:bg-success-soft
          [&>section:nth-child(3)>span]:border-warning-border [&>section:nth-child(3)>span]:bg-warning-soft
          [&>section:nth-child(4)>span]:border-info-border [&>section:nth-child(4)>span]:bg-info-soft
          max-[1250px]:grid-cols-2 max-[640px]:gap-2 max-[640px]:[&>section]:p-3 max-[640px]:[&>section>span]:p-2
          max-[640px]:[&_strong]:text-[19px] max-[480px]:[&>section>span]:hidden"
      >
        <section>
          <div>
            <h2>Tỷ lệ lấp đầy</h2>
            <strong>{occupancyRate}%</strong>
            <small>
              {occupiedCount} / {totalRooms} phòng đang thuê
            </small>
          </div>
          <span>
            <img src={managementAssets.page.occupancyIcon} alt="" />
          </span>
        </section>

        <section>
          <div>
            <h2>Phòng sẵn sàng</h2>
            <strong className="text-secondary-600">{vacantCount.toString().padStart(2, '0')}</strong>
            <small>Phòng trống trong khu</small>
          </div>
          <span>
            <img src={managementAssets.page.vacantRoomIcon} alt="" />
          </span>
        </section>

        <section>
          <div>
            <h2>Đang chờ cọc</h2>
            <strong className="text-warning">{reservedCount.toString().padStart(2, '0')}</strong>
            <small>Phòng đang giữ chỗ</small>
          </div>
          <span>
            <img src={managementAssets.page.reservationIcon} alt="" />
          </span>
        </section>

        <section>
          <div>
            <h2>Doanh thu dự tính</h2>
            <strong>
              {rentFormatter.format(expectedRevenue)}
              <small> đ</small>
            </strong>
            <small>Tổng giá phòng đang thuê / tháng</small>
          </div>
          <span>
            <img src={managementAssets.page.revenueIcon} alt="" />
          </span>
        </section>
      </div>

      <p className="-mt-2.5 text-[11px] text-text-muted">
        Dữ liệu minh họa • Chỉ số của toàn khu đang chọn, không đổi theo bộ lọc • Thay đổi sẽ mất khi tải lại trang.
      </p>
    </>
  );
}

import { Link } from 'react-router-dom';

import * as icons from '@/assets/owner-dashboard';
import { ROUTES } from '@/routes/paths';

import { countFormatter } from '../formatters';
import type { DashboardHeaderProps } from '../types';

const dashboardDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export function DashboardHeader({ date, billingMonth, utilityProgress }: DashboardHeaderProps) {
  const formattedDate = date ? dashboardDateFormatter.format(new Date(date)) : null;

  return (
    <header className="dashboard-hero dashboard-surface">
      <div className="dashboard-hero-copy">
        <div className="dashboard-dateline">
          <span className="dashboard-live-badge">
            <span />
            Dữ liệu trực tiếp
          </span>
          {formattedDate && (
            <>
              <span aria-hidden="true">•</span>
              <time dateTime={date}>{formattedDate}</time>
            </>
          )}
        </div>
        <h1>Trung tâm vận hành &amp; Giám sát khu trọ</h1>
      </div>
      <div className="dashboard-hero-actions" aria-label="Thao tác nhanh">
        <div className="dashboard-iot">
          <img src={icons.utilities} alt="" />
          <div>
            <p>Chốt điện nước kỳ {billingMonth ?? utilityProgress?.billingMonth ?? '—'}</p>
            <strong>
              {utilityProgress
                ? `${countFormatter.format(utilityProgress.recordedCount)}/${countFormatter.format(utilityProgress.totalActiveContracts)} hợp đồng`
                : 'Đang tải tiến độ…'}
            </strong>
          </div>
        </div>
        <Link
          to={ROUTES.LANDLORD_UTILITIES_INVOICES}
          className="dashboard-ocr-button inline-flex items-center justify-center bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600"
        >
          <img src={icons.invoices} alt="" />
          Ghi chỉ số điện nước
        </Link>
      </div>
    </header>
  );
}

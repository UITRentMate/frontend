import { Link } from 'react-router-dom';

import * as icons from '@/assets/owner-dashboard';
import { ROUTES } from '@/routes/paths';

import { roomStatusCountField, roomStatusMeta, roomStatusOrder } from '../constants';
import { countFormatter } from '../formatters';
import type { DashboardCardsProps, MetricProgressProps } from '../types';

const percentFormatter = new Intl.NumberFormat('vi-VN', { style: 'percent' });
const millions = (value: number) => `${Number((value / 1_000_000).toFixed(1))}M`;

function MetricProgress({
  label,
  value,
  fillClassName,
  remainderClassName = 'bg-canvas',
}: MetricProgressProps) {
  const percent = Math.round(Math.max(0, Math.min(value, 1)) * 100);
  return (
    <div
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      role="progressbar"
      className={`dashboard-progress ${remainderClassName}`}
    >
      <div className={`h-full rounded-pill ${fillClassName}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function DashboardCards({
  roomCounts,
  revenue,
  utilityProgress,
  propertyLabel,
}: DashboardCardsProps) {
  const occupancyRatio =
    roomCounts.total > 0 ? roomCounts.rented / roomCounts.total : 0;
  const revenueRatio =
    revenue.monthlyRevenue > 0 ? revenue.receivedRevenue / revenue.monthlyRevenue : 0;
  const utilityRatio =
    utilityProgress.totalActiveContracts > 0
      ? utilityProgress.recordedCount / utilityProgress.totalActiveContracts
      : 0;

  return (
    <section aria-label="Chỉ số vận hành" className="dashboard-four-columns dashboard-metrics">
      <article className="dashboard-metric dashboard-surface">
        <header>
          <h2>Tỷ lệ lấp đầy</h2>
          <span className="dashboard-metric-icon bg-success-soft">
            <img src={icons.occupancy} alt="" />
          </span>
        </header>
        <div className="dashboard-occupancy-value">
          <p className="dashboard-metric-value">
            <strong>{percentFormatter.format(occupancyRatio)}</strong>
            <span>
              ({roomCounts.rented} / {roomCounts.total} phòng)
            </span>
          </p>
          <MetricProgress
            label="Tỷ lệ phòng đang thuê"
            value={occupancyRatio}
            fillClassName="bg-secondary-500"
          />
        </div>
      </article>
      <article className="dashboard-metric dashboard-surface">
        <header>
          <h2>
            Trạng thái
            <br />
            phòng
          </h2>
          <Link to={ROUTES.LANDLORD_PROPERTIES} className="dashboard-detail-link">
            Chi tiết
            <img src={icons.chevronRight} alt="" />
          </Link>
        </header>
        <dl className="dashboard-room-counts">
          {roomStatusOrder.map((status) => (
            <div key={status} className={roomStatusMeta[status].countClassName}>
              <dt>{roomStatusMeta[status].label}</dt>
              <dd>{countFormatter.format(roomCounts[roomStatusCountField[status]])}</dd>
            </div>
          ))}
        </dl>
        <p className="dashboard-caption">
          Phạm vi: {propertyLabel}
          {roomCounts.adminLocked > 0 ? ` · ${roomCounts.adminLocked} bị khóa (Admin)` : ''}
        </p>
      </article>
      <article className="dashboard-metric dashboard-surface">
        <header>
          <h2 title={`Kỳ ${revenue.billingMonth}`}>Doanh thu tháng này</h2>
          <span className="dashboard-metric-icon bg-brand-50">
            <img src={icons.revenue} alt="" />
          </span>
        </header>
        <div className="dashboard-revenue-value">
          <p className="dashboard-metric-value">
            <strong>{countFormatter.format(revenue.monthlyRevenue)}</strong>
            <span>đ</span>
          </p>
          <MetricProgress
            label="Tỷ lệ doanh thu đã thu"
            value={revenueRatio}
            fillClassName="bg-secondary-500"
            remainderClassName="bg-danger"
          />
          <p className="dashboard-revenue-legend">
            <span>Đã thu: {millions(revenue.receivedRevenue)}</span>
            <span>Còn thiếu: {millions(revenue.remainingRevenue)}</span>
          </p>
        </div>
      </article>
      <article id="dashboard-utilities" className="dashboard-metric dashboard-surface">
        <header>
          <h2>Chỉ số điện nước kỳ này</h2>
          <span className="dashboard-metric-icon bg-info-soft">
            <img src={icons.utilities} alt="" />
          </span>
        </header>
        <div className="dashboard-utilities-value">
          <p className="dashboard-metric-value">
            <strong>{countFormatter.format(utilityProgress.recordedCount)}</strong>
            <span>/ {utilityProgress.totalActiveContracts} hợp đồng đã chốt</span>
          </p>
          <MetricProgress
            label="Tỷ lệ hợp đồng đã chốt chỉ số điện"
            value={utilityRatio}
            fillClassName="bg-brand-500"
          />
          <div className="dashboard-utility-footer">
            <span className="dashboard-caption">Kỳ: {utilityProgress.billingMonth}</span>
            <Link to={ROUTES.LANDLORD_UTILITIES_INVOICES} className="dashboard-detail-link">
              Ghi chỉ số
              <img src={icons.arrowRight} alt="" />
            </Link>
          </div>
        </div>
      </article>
    </section>
  );
}

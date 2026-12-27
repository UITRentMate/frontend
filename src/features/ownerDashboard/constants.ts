import type { LandlordOccupancyStatus } from './types';

export const dashboardSections = {
  appointments: 'lich-don-khach',
  reconciliation: 'doi-soat-bien-nhan',
  roomMap: 'so-do-phong',
} as const;

export const roomStatusMeta: Record<
  LandlordOccupancyStatus,
  { label: string; className: string; tileClassName: string; countClassName: string }
> = {
  VACANT: {
    label: 'Trống',
    className: 'border-success-border bg-success-soft text-secondary-700',
    tileClassName: 'dashboard-room-vacant',
    countClassName: 'dashboard-status-vacant',
  },
  HELD: {
    label: 'Giữ chỗ',
    className: 'border-warning-border bg-warning-soft text-amber-800',
    tileClassName: 'dashboard-room-reserved',
    countClassName: 'dashboard-status-reserved',
  },
  RENTED: {
    label: 'Đang thuê',
    className: 'border-brand-100 bg-brand-50 text-brand-700',
    tileClassName: 'dashboard-room-occupied',
    countClassName: 'dashboard-status-occupied',
  },
  MAINTENANCE: {
    label: 'Bảo trì',
    className: 'border-danger-border bg-danger-soft text-red-700',
    tileClassName: 'dashboard-room-maintenance',
    countClassName: 'dashboard-status-maintenance',
  },
};

export const roomStatusOrder: readonly LandlordOccupancyStatus[] = [
  'VACANT',
  'HELD',
  'RENTED',
  'MAINTENANCE',
];

export const roomStatusCountField: Record<
  LandlordOccupancyStatus,
  'vacant' | 'held' | 'rented' | 'maintenance'
> = {
  VACANT: 'vacant',
  HELD: 'held',
  RENTED: 'rented',
  MAINTENANCE: 'maintenance',
};

export const adminLockedRoomBadge = {
  label: 'Bị khóa (Admin)',
  className: 'border-danger-border bg-danger-soft text-red-700',
  tileClassName: 'dashboard-room-maintenance',
} as const;

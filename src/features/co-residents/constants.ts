import type { CoResidentOccupancyStatus, CoResidentRole } from './types';

export const CO_RESIDENT_ROLE_LABELS: Record<CoResidentRole, string> = {
  CO_RESIDENT: 'Người ở cùng',
};

export const CO_RESIDENT_STATUS_LABELS: Record<CoResidentOccupancyStatus, string> = {
  ACTIVE: 'Đang cư trú hợp lệ',
  MOVED_OUT: 'Đã ngừng cư trú',
};

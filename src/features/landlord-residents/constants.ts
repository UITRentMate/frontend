import type {
  LandlordResidentTab,
  ResidentFloorFilter,
  TemporaryResidenceStatus,
} from './types';

export const RESIDENT_PAGE_SIZE = 5;

export const RESIDENT_TAB_OPTIONS: Array<{
  key: LandlordResidentTab;
  label: string;
  dotColor?: string;
}> = [
  { key: 'all', label: 'Tất cả cư dân' },
  { key: 'contract_holder', label: 'Chủ hợp đồng' },
  { key: 'roommate', label: 'Người ở cùng' },
  { key: 'new_arrival', label: 'Mới dọn vào (Cần nộp tạm trú)', dotColor: 'bg-amber-500' },
  { key: 'missing_cccd', label: 'Hồ sơ thiếu CCCD', dotColor: 'bg-rose-500' },
];

export const RESIDENT_FLOOR_FILTER_OPTIONS: Array<{
  value: ResidentFloorFilter;
  label: string;
}> = [
  { value: 'all', label: 'Tất cả các phòng (Tầng 1, 2, 3)' },
  { value: '1', label: 'Tầng 1' },
  { value: '2', label: 'Tầng 2' },
  { value: '3', label: 'Tầng 3' },
  { value: 'vacant', label: 'Phòng còn chỗ trống' },
];

export const RESIDENCE_STATUS_META: Record<
  TemporaryResidenceStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  registered: {
    label: 'Đã khai báo tạm trú',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  pending_submission: {
    label: 'Chưa nộp tạm trú (Mới)',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  ready_for_batch: {
    label: 'Chờ nộp đợt này (Đủ hồ sơ)',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
  },
};

export const REMOVE_RESIDENT_REASONS = [
  'Người ở cùng đã chuyển sang phòng / nơi ở khác',
  'Kết thúc thỏa thuận ở ghép với chủ hợp đồng',
  'Nhập nhầm thông tin cư dân vào phòng',
  'Vi phạm nội quy tòa nhà nên chấm dứt lưu trú',
];

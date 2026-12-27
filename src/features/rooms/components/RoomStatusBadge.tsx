import type { RoomStatusBadgeProps } from '../types';
import type { RoomStatus } from '@/types/room';

const MAP: Record<RoomStatus, { label: string; cls: string; dot: string }> = {
  available: { label: 'Còn trống', cls: 'bg-[rgba(16,185,129,.95)] text-white', dot: 'bg-white' },
  reserved: { label: 'Đã giữ chỗ', cls: 'bg-[#fef3c7] text-[#b45309]', dot: 'bg-[#d97706]' },
  occupied: { label: 'Đã cho thuê', cls: 'bg-slate-200 text-slate-600', dot: 'bg-slate-500' },
};

export function RoomStatusBadge({ status }: RoomStatusBadgeProps) {
  const { label, cls, dot } = MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${cls}`}
    >
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

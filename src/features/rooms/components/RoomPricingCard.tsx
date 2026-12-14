import { useState } from 'react';
import { formatVnd } from '../../../lib/format';
import { useSavedRooms } from '../saved/SavedRoomsProvider';
import type { Room } from '../../../types/room';

export function RoomPricingCard({ room }: { room: Room }) {
  const [notice, setNotice] = useState(false);
  const { isSaved, toggle } = useSavedRooms();
  const saved = isSaved(room.id);
  const rows: [string, string][] = [
    ['Tiền cọc', formatVnd(room.depositVnd)],
    ['Tiền điện', `${formatVnd(room.electricityPerKwhVnd)}/kWh`],
    ['Tiền nước', `${formatVnd(room.waterPerM3Vnd)}/m³`],
    ...room.serviceFees.map((f): [string, string] => [f.isRequired ? f.feeName : `${f.feeName} (tùy chọn)`, `${formatVnd(f.monthlyAmountVnd)}/tháng`]),
  ];
  const canRequest = room.status === 'available';
  return (
    <aside className="rounded-xl border border-line-strong bg-white p-5 shadow-sm lg:sticky lg:top-24">
      <p className="text-3xl font-bold text-brand">{formatVnd(room.priceVnd)}<span className="text-sm font-normal text-muted">/tháng</span></p>
      <dl className="mt-4 divide-y divide-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between py-2"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-5 grid gap-2">
        <button disabled={!canRequest} onClick={() => setNotice(true)} className="rounded-lg bg-brand px-4 py-2.5 font-medium text-white hover:bg-[#142197] disabled:cursor-not-allowed disabled:bg-slate-300">Đặt lịch xem phòng</button>
        <button disabled={!canRequest} onClick={() => setNotice(true)} className="rounded-lg border border-brand px-4 py-2.5 font-medium text-brand hover:bg-wash disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400">Gửi yêu cầu thuê</button>
        <button type="button" aria-pressed={saved} onClick={() => toggle(room)} className="rounded-lg border border-line-strong px-4 py-2.5 font-medium text-ink hover:bg-wash">
          {saved ? '♥ Bỏ lưu phòng' : 'Lưu phòng'}
        </button>
      </div>
      <p className="mt-3 text-xs text-soft">Tin đăng minh họa. Chưa hỗ trợ liên hệ chủ trọ hoặc đặt cọc trong bản xem trước.</p>
      {!canRequest && <p className="mt-3 text-sm text-muted">Phòng hiện không nhận yêu cầu mới.</p>}
      {notice && (
        <p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Tính năng này chưa được kích hoạt. Yêu cầu của bạn chưa được gửi đi.
        </p>
      )}
    </aside>
  );
}

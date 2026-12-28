import { Link } from 'react-router-dom';

import { Dialog } from '@/components/ui/Dialog';
import { ROUTES } from '@/routes/paths';

import { useSavedRooms } from '../saved/SavedRoomsProvider';
import type { SavedRoomsDialogProps } from '../types';

export function SavedRoomsDialog({ onClose }: SavedRoomsDialogProps) {
  const { saved, toggle } = useSavedRooms();
  return (
    <Dialog title="Phòng đã lưu" onClose={onClose}>
      <div className="space-y-3">
        <p className="text-sm text-muted">
          Danh sách được lưu trên trình duyệt này và được giữ lại khi tải lại trang.
        </p>
        {saved.length ? (
          <ul className="divide-y divide-line-strong">
            {saved.map((room) => (
              <li key={room.id} className="flex flex-wrap items-center justify-between gap-x-2 py-1">
                <Link
                  to={ROUTES.ROOM_DETAIL.replace(':id', room.id)}
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center text-left text-sm font-semibold text-brand hover:underline"
                >
                  {room.name}
                </Link>
                <button
                  type="button"
                  className="min-h-11 text-sm text-muted hover:underline"
                  aria-label={`Bỏ lưu ${room.name}`}
                  onClick={() => toggle(room)}
                >
                  Bỏ lưu
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg bg-chip p-4 text-sm text-muted">
            Chưa có phòng đã lưu. Chọn biểu tượng lưu phòng (dấu trang) trên tin phòng để thêm vào danh sách.
          </p>
        )}
      </div>
    </Dialog>
  );
}

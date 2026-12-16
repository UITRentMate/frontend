import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { RoomDetailView } from '@/features/rooms/components/RoomDetailView';
import { useRoomDetailQuery } from '@/features/rooms/hooks/useDiscoveryRooms';
import { ROUTES } from '@/routes/paths';

export default function RoomDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: room, isPending, isError, refetch } = useRoomDetailQuery(id);

  return (
    <div className="shell py-6 sm:py-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link to={ROUTES.ROOMS} className="font-medium hover:text-brand hover:underline">
          Tìm phòng
        </Link>
        {room ? (
          <>
            <ChevronRight className="size-3.5 text-soft" aria-hidden="true" />
            <Link
              to={`${ROUTES.ROOMS}?district=${encodeURIComponent(room.address.district)}`}
              className="font-medium hover:text-brand hover:underline"
            >
              {room.propertyName}
            </Link>
            <ChevronRight className="size-3.5 text-soft" aria-hidden="true" />
            <span className="font-semibold text-ink">{room.name}</span>
          </>
        ) : (
          <>
            <ChevronRight className="size-3.5 text-soft" aria-hidden="true" />
            <span className="font-semibold text-ink">Chi tiết phòng</span>
          </>
        )}
      </nav>

      {isPending && <LoadingState label="Đang tải thông tin phòng…" />}
      {isError && (
        <ErrorState
          message="Không tải được thông tin phòng."
          onAction={() => {
            void refetch();
          }}
        />
      )}
      {!isPending &&
        !isError &&
        (room ? (
          <RoomDetailView room={room} />
        ) : (
          <EmptyState
            title="Không tìm thấy phòng"
            message="Phòng có thể đã được gỡ hoặc đường dẫn không đúng."
            actionLabel="Quay lại danh sách phòng"
            onAction={() => {
              navigate(ROUTES.ROOMS);
            }}
          />
        ))}
    </div>
  );
}

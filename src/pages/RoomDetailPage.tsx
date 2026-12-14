import { Link, useParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { getRoomById } from '../features/rooms/api/roomsApi';
import { RoomDetailView } from '../features/rooms/components/RoomDetailView';
import { useAsync } from '../hooks/useAsync';

export default function RoomDetailPage() {
  const { id = '' } = useParams();
  const { state, retry } = useAsync(() => getRoomById(id), [id]);

  return (
    <div className="shell py-8">
      <Link to="/home" className="mb-5 inline-block text-sm text-brand hover:underline">‹ Quay lại danh sách phòng</Link>
      {state.status === 'loading' && <LoadingState label="Đang tải thông tin phòng…" />}
      {state.status === 'error' && <ErrorState message="Không tải được thông tin phòng." onAction={retry} />}
      {state.status === 'success' &&
        (state.data ? (
          <RoomDetailView room={state.data} />
        ) : (
          <EmptyState title="Không tìm thấy phòng" message="Phòng có thể đã bị gỡ hoặc đường dẫn không đúng." />
        ))}
    </div>
  );
}

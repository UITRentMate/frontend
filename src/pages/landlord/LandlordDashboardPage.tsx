import { useSearchParams } from 'react-router-dom';

import EmptyState from '@/components/ui/EmptyState';
import {
  DashboardHeader,
  DashboardSkeleton,
  DashboardWorkspace,
  useOwnerDashboard,
} from '@/features/ownerDashboard';

export function LandlordDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const propertyId = searchParams.get('propertyId');
  const { data, isPending, isError, error, isFetching, refetch } = useOwnerDashboard(propertyId);

  const clearPropertyFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('propertyId');
    next.delete('room');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      {!data && <DashboardHeader />}
      {isPending && <DashboardSkeleton />}
      {isError && (
        <div role="alert">
          <EmptyState
            title="Không tải được dữ liệu tổng quan"
            description={
              error instanceof Error
                ? error.message
                : 'Vui lòng thử tải lại để tiếp tục theo dõi và xử lý công việc.'
            }
            actionLabel={
              propertyId
                ? 'Xem tất cả khu trọ'
                : isFetching
                  ? 'Đang thử lại…'
                  : 'Thử lại'
            }
            onAction={() => {
              if (propertyId) {
                clearPropertyFilter();
                return;
              }
              if (!isFetching) void refetch();
            }}
          />
        </div>
      )}
      {data && <DashboardWorkspace data={data} />}
    </div>
  );
}

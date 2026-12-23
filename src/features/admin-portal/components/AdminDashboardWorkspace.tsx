import { useNavigate } from 'react-router-dom';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminPortal } from '../hooks/useAdminPortal';
import { AdminDashboardView } from './AdminDashboardView';

export function AdminDashboardWorkspace() {
  const navigate = useNavigate();
  const vm = useAdminPortal();

  if (vm.isLoading && !vm.overview) {
    return <Loading message="Đang tải tổng quan quản trị..." />;
  }

  if (vm.isError && !vm.overview) {
    return (
      <EmptyState
        title="Không thể tải dữ liệu quản trị"
        description={
          vm.error instanceof Error
            ? vm.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void vm.refetch();
        }}
      />
    );
  }

  if (!vm.overview) {
    return (
      <EmptyState
        title="Chưa có dữ liệu tổng quan"
        description="Vui lòng tải lại để đồng bộ số liệu hệ thống mới nhất."
        actionLabel="Tải lại"
        onAction={() => {
          void vm.refetch();
        }}
      />
    );
  }

  return (
    <AdminDashboardView
      overview={vm.overview}
      regionFilter={vm.regionFilter}
      dateRange={vm.dateRange}
      isRefreshing={vm.isFetching}
      filteredRegions={vm.filteredRegions}
      pendingKycCount={vm.tabCounts.pending}
      onChangeRegion={vm.setRegionFilter}
      onChangeDateRange={vm.setDateRange}
      onRefresh={() => {
        void vm.refetch();
      }}
      onOpenKycQueue={() => navigate(ROUTES.ADMIN_LANDLORD_KYC)}
    />
  );
}

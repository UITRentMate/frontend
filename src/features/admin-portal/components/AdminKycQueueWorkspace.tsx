import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ShieldCheck } from 'lucide-react';

import { Badge, Button, EmptyState, Loading } from '@/components/ui';
import { useAdminLandlordVerifications } from '@/features/landlord-verifications/hooks/useLandlordVerifications';
import type { LandlordApplicationStatus } from '@/features/landlord-verifications/types';
import { ROUTES } from '@/routes/paths';

import {
  DANGER_BADGE_CLASS,
  formatAdminDateTime,
  getAdminKycStatusLabel,
} from '../utils/liveFormatters';
import { AdminPaginationBar } from './AdminLiveShared';

const STATUS_TABS: ReadonlyArray<{
  value: 'ALL' | LandlordApplicationStatus;
  label: string;
}> = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Đã từ chối' },
  { value: 'ALL', label: 'Tất cả' },
];

export function AdminKycQueueWorkspace() {
  const [statusTab, setStatusTab] = useState<'ALL' | LandlordApplicationStatus>('PENDING');
  const [page, setPage] = useState(1);

  const query = useAdminLandlordVerifications({
    status: statusTab === 'ALL' ? undefined : statusTab,
    page,
    limit: 20,
  });

  if (query.isLoading && !query.data) {
    return <Loading message="Đang tải danh sách hồ sơ xác minh Chủ trọ..." />;
  }

  if (query.isError && !query.data) {
    return (
      <EmptyState
        title="Không thể tải hàng đợi duyệt chủ trọ"
        description={
          query.error instanceof Error
            ? query.error.message
            : 'Vui lòng thử lại sau.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void query.refetch();
        }}
      />
    );
  }

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Xét duyệt hồ sơ Chủ trọ
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Thẩm định CCCD 2 mặt và giấy tờ sở hữu/cho thuê trước khi nâng quyền LANDLORD.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={query.isFetching}
          onClick={() => {
            void query.refetch();
          }}
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border-subtle bg-white p-1.5 w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatusTab(tab.value);
              setPage(1);
            }}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              statusTab === tab.value
                ? 'bg-brand-500 text-white'
                : 'text-text-secondary hover:bg-canvas'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Không có hồ sơ phù hợp"
          description="Thử chuyển sang tab trạng thái khác hoặc làm mới dữ liệu."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border-subtle bg-white shadow-soft-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-subtle bg-canvas/60 text-text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Mã hồ sơ</th>
                <th scope="col" className="px-4 py-3 font-semibold">Ứng viên</th>
                <th scope="col" className="px-4 py-3 font-semibold">Liên hệ</th>
                <th scope="col" className="px-4 py-3 font-semibold">Ngày nộp</th>
                <th scope="col" className="px-4 py-3 font-semibold">Trạng thái</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-canvas/40">
                  <td className="px-4 py-3 font-mono font-semibold text-text-secondary">
                    #{item.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-text-primary">{item.applicant.fullName}</p>
                    <p className="text-[11px] text-text-muted">{item.applicant.email}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-text-secondary">
                    {item.applicant.phone}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-text-secondary">
                    {formatAdminDateTime(item.submittedAt)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge
                      variant={item.status === 'APPROVED' ? 'success' : 'warning'}
                      className={item.status === 'REJECTED' ? DANGER_BADGE_CLASS : ''}
                    >
                      {getAdminKycStatusLabel(item.status)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Link
                      to={ROUTES.ADMIN_LANDLORD_KYC_DETAIL.replace(
                        ':kycId',
                        encodeURIComponent(item.id),
                      )}
                      className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-100"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Thẩm định
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminPaginationBar
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        isFetching={query.isFetching}
        onChangePage={setPage}
      />
    </div>
  );
}

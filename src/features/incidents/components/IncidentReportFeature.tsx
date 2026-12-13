import { ArrowLeft, ChevronRight, DoorClosed } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import { Button, EmptyState } from '@/components/ui';

import { useIncidentReportRooms } from '../hooks/useIncidentReport';
import { IncidentReportForm } from './IncidentReportForm';
import { IncidentReportSummary } from './IncidentReportSummary';

export const IncidentReportFeature = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const isTenant = Boolean(user?.id && user.role === 'tenant');
  const { data: rooms, isLoading, isFetching, refetch } = useIncidentReportRooms(
    isTenant && user ? user.id : ''
  );
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const room = rooms?.find(({ id }) => id === selectedRoomId) ?? rooms?.[0];

  return (
    <div className="mx-auto flex w-full flex-col gap-7 pb-8 sm:pb-12">
      <header className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
          <nav aria-label="Đường dẫn điều hướng">
            <ol className="flex flex-wrap items-center gap-1.5 text-text-muted">
              <li><Link to={ROUTES.HOME} className="hover:text-brand-500 hover:underline">Trang chủ</Link></li>
              <li aria-hidden="true"><ChevronRight className="size-3" /></li>
              <li><Link to={ROUTES.INCIDENTS} className="hover:text-brand-500 hover:underline">Sự cố</Link></li>
              <li aria-hidden="true"><ChevronRight className="size-3" /></li>
              <li aria-current="page" className="font-semibold text-text-primary">Báo sự cố</li>
            </ol>
          </nav>

          <Link to={ROUTES.INCIDENTS} className="inline-flex min-h-8 items-center gap-1.5 rounded-xs font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Quay lại danh sách sự cố
          </Link>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-[32px]">Báo sự cố</h1>
          <p className="text-sm text-text-secondary">Cung cấp thông tin để chủ trọ tiếp nhận và xử lý sự cố.</p>
        </div>
      </header>

      {isAuthLoading || (isTenant && isLoading) ? (
        <div role="status" className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.08fr)_minmax(0,1fr)]">
          <span className="sr-only">Đang tải phòng thuê…</span>
          <div aria-hidden="true" className="h-120 animate-pulse rounded-lg border border-border-subtle bg-surface-card" />
          <div aria-hidden="true" className="hidden h-80 animate-pulse rounded-lg border border-border-subtle bg-surface-card lg:block" />
        </div>
      ) : !isTenant || !user ? (
        <EmptyState title="Trang dành cho người thuê" description="Bạn cần dùng tài khoản người thuê đang cư trú để báo sự cố." />
      ) : !rooms ? (
        <div role="alert" className="space-y-3 rounded-lg border border-danger-border bg-danger-soft p-5">
          <p className="font-semibold">Không thể tải thông tin phòng thuê</p>
          <p className="text-sm text-text-secondary">Vui lòng thử tải lại để tiếp tục báo sự cố.</p>
          <Button type="button" variant="outline" onClick={() => void refetch()} isLoading={isFetching}>
            Thử tải lại
          </Button>
        </div>
      ) : !room ? (
        <EmptyState
          icon={<DoorClosed className="size-6" aria-hidden="true" />}
          title="Chưa có phòng đang thuê"
          description="Bạn có thể báo sự cố cho phòng có hợp đồng đang hiệu lực mà bạn đang cư trú."
          actionElement={
            <Link
              to={ROUTES.CONTRACTS}
              className="rounded-xs font-semibold text-brand-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
            >
              Xem hợp đồng của tôi
            </Link>
          }
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.08fr)_minmax(0,1fr)] lg:gap-8">
          <IncidentReportForm rooms={rooms} room={room} userId={user.id} onRoomChange={setSelectedRoomId} />
          <IncidentReportSummary room={room} reporter={user} />
        </div>
      )}
    </div>
  );
};

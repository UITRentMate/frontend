import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, CircleAlert, UserRound } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';
import Modal from '@/components/ui/Modal';

import { useInviteToRoommateGroup, useRoommateDetail } from '../hooks/useRoommateDetail';
import { useSendRoommateConnection } from '../hooks/useSendRoommateConnection';
import type { RoommateDetailFeatureProps } from '../types';
import { RefreshWarningBanner } from './RoommatesBanners';
import { RoommateDetailSections } from './RoommateDetailSections';
import { RoommateDetailSidebar } from './RoommateDetailSidebar';

const LINK_CLASS = 'rounded-sm hover:text-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

export function RoommateDetailFeature({ candidateId }: RoommateDetailFeatureProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const detailQuery = useRoommateDetail(candidateId);
  const connection = useSendRoommateConnection();
  const groupInvitation = useInviteToRoommateGroup();
  const [isGroupDialogOpen, setIsGroupDialogOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [candidateId]);

  const detail = detailQuery.data;
  const error = detailQuery.error;
  const isDemoUnavailable = error && 'statusCode' in error && error.statusCode === 503;
  const actionError = connection.error?.message ?? groupInvitation.error?.message;
  const actionStatus = actionError
    ? ''
    : [
      connection.isSuccess && 'Đã gửi lời mời kết nối.',
      groupInvitation.isSuccess && 'Đã gửi lời mời tham gia nhóm.',
    ].filter(Boolean).join(' ');

  function handleSendConnection() {
    groupInvitation.reset();
    connection.mutate(candidateId);
  }

  function handleConfirmGroupInvitation() {
    setIsGroupDialogOpen(false);
    connection.reset();
    groupInvitation.mutate(candidateId);
  }

  return (
    <div className="space-y-6 pb-8 sm:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs font-medium text-text-muted sm:text-sm">
        <nav aria-label="Điều hướng trang">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to={ROUTES.HOME} className={LINK_CLASS}>Trang chủ</Link></li>
            <li className="flex items-center gap-2">
              <ChevronRight aria-hidden="true" className="size-3" />
              <Link to={ROUTES.ROOMMATES} className={LINK_CLASS}>Tìm người ở ghép</Link>
            </li>
            <li aria-current="page" className="flex items-center gap-2 font-semibold text-text-primary">
              <ChevronRight aria-hidden="true" className="size-3 text-text-muted" />
              Chi tiết hồ sơ
            </li>
          </ol>
        </nav>
        <Link to={ROUTES.ROOMMATES} className={`${LINK_CLASS} inline-flex items-center gap-1.5`}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Quay lại danh sách
        </Link>
      </div>

      <header>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Chi tiết hồ sơ người ở ghép
        </h1>
        <p className="mt-1.5 text-sm text-text-muted">
          Tìm hiểu thói quen và mong muốn của ứng viên trước khi kết nối.
        </p>
      </header>

      {(isAuthLoading || detailQuery.isLoading) && <Loading message="Đang tải hồ sơ ở ghép..." />}
      {!isAuthLoading && (!isAuthenticated || !user?.id) && (
        <EmptyState
          icon={<CircleAlert aria-hidden="true" className="size-6 text-brand-500" />}
          title="Vui lòng đăng nhập lại"
          description="Phiên đăng nhập chưa hợp lệ để xem chi tiết hồ sơ ở ghép."
          actionLabel="Đăng nhập"
          onAction={() => navigate(ROUTES.LOGIN)}
        />
      )}
      {!isAuthLoading && isAuthenticated && user?.id && detailQuery.isError && detail && (
        <RefreshWarningBanner isFetching={detailQuery.isFetching} onRetry={() => void detailQuery.refetch()} />
      )}
      {!isAuthLoading && isAuthenticated && user?.id && detailQuery.isError && !detail && (
        <EmptyState
          icon={<CircleAlert aria-hidden="true" className="size-6 text-brand-500" />}
          title="Chưa thể tải hồ sơ"
          description={isDemoUnavailable ? error.message : 'Vui lòng thử tải lại hồ sơ.'}
          actionLabel={isDemoUnavailable ? undefined : 'Thử lại'}
          onAction={() => void detailQuery.refetch()}
        />
      )}
      {!isAuthLoading && isAuthenticated && user?.id && !detailQuery.isLoading && !detailQuery.isError && !detail && (
        <EmptyState
          icon={<UserRound aria-hidden="true" className="size-6 text-brand-500" />}
          title="Không tìm thấy hồ sơ"
          description="Ứng viên này không có trong danh sách tìm người ở ghép."
          actionElement={(
            <Link to={ROUTES.ROOMMATES} className={`${LINK_CLASS} font-semibold text-brand-500`}>
              Về danh sách ứng viên
            </Link>
          )}
        />
      )}

      <div role="status" className={actionStatus
        ? 'rounded-md border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-secondary-700'
        : 'sr-only'}
      >
        {actionStatus}
      </div>
      {actionError && (
        <p role="alert" className="rounded-md border border-danger-border bg-danger-soft px-4 py-3 text-sm font-medium text-text-primary">
          {actionError}
        </p>
      )}
      {detail && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(18rem,1fr)] lg:gap-7">
          <RoommateDetailSections detail={detail} />
          <RoommateDetailSidebar
            detail={detail}
            isSendingConnection={connection.isPending}
            isSendingGroupInvitation={groupInvitation.isPending}
            onSendConnection={handleSendConnection}
            onInviteToGroup={() => setIsGroupDialogOpen(true)}
          />
          <Modal
            isOpen={isGroupDialogOpen}
            onClose={() => setIsGroupDialogOpen(false)}
            title="Mời tham gia nhóm ở ghép"
            footer={(
              <>
                <Button type="button" variant="outline" onClick={() => setIsGroupDialogOpen(false)}>Hủy</Button>
                <Button type="button" onClick={handleConfirmGroupInvitation}>Gửi lời mời</Button>
              </>
            )}
          >
            Bạn muốn mời <strong>{detail.candidate.displayName}</strong> tham gia nhóm ở ghép của mình?
          </Modal>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, FlaskConical, Users } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';

import { useRoommateGroup } from '../hooks/useRoommateGroup';
import type { RoommateGroupAction, RoommateGroupMode } from '../types';
import { RoommateGroupDashboard } from './RoommateGroupDashboard';
import { RoommateGroupEntry } from './RoommateGroupEntry';
import { RefreshWarningBanner } from './RoommatesBanners';

const SUCCESS_MESSAGES: Record<RoommateGroupAction['type'], string> = {
  create: 'Đã tạo nhóm ở ghép.',
  join: 'Bạn đã tham gia nhóm.',
  edit: 'Đã lưu thay đổi của nhóm.',
  transfer: 'Đã chuyển vai trò trưởng nhóm.',
  message: '',
};
const LINK_CLASS = 'rounded-sm text-text-muted hover:text-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500';

export function RoommateGroupsFeature() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [mode, setMode] = useState<RoommateGroupMode>('account');
  const [notice, setNotice] = useState('');
  const { query, mutation, userId, isMock } = useRoommateGroup(mode);
  const group = query.data;
  const hasSession = Boolean(isAuthenticated && user?.id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  function handleChangeMode(nextMode: RoommateGroupMode) {
    if (mutation.isPending || nextMode === mode) return;
    setMode(nextMode);
    setNotice('');
    mutation.reset();
  }

  function handleSubmit(action: RoommateGroupAction, onSuccess?: () => void) {
    if (mutation.isPending) return;
    setNotice('');
    mutation.mutate(action, {
      onSuccess: () => {
        setNotice(SUCCESS_MESSAGES[action.type]);
        onSuccess?.();
      },
    });
  }

  return (
    <div className="space-y-6 pb-10 sm:pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium sm:text-sm">
        <nav aria-label="Điều hướng trang">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to={ROUTES.HOME} className={LINK_CLASS}>Trang chủ</Link></li>
            <li className="flex items-center gap-2">
              <ChevronRight aria-hidden="true" className="size-3 text-text-muted" />
              <Link to={ROUTES.ROOMMATES} className={LINK_CLASS}>Tìm người ở ghép</Link>
            </li>
            <li aria-current="page" className="flex items-center gap-2 font-semibold">
              <ChevronRight aria-hidden="true" className="size-3 text-text-muted" />
              Quản lý nhóm
            </li>
          </ol>
        </nav>
        <Link to={ROUTES.ROOMMATES} className={`${LINK_CLASS} inline-flex items-center gap-1.5`}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Về danh sách
        </Link>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border-subtle pb-5">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Quản lý nhóm ở ghép</h1>
          <p className="mt-2 text-sm text-text-secondary">Tìm bạn cùng thuê, quản lý thành viên và thống nhất người đại diện tìm phòng.</p>
        </div>
        {group && (
          <span className="inline-flex items-center gap-2 rounded-pill border border-success-border bg-success-soft px-3 py-1.5 text-xs font-semibold text-secondary-700">
            <Users aria-hidden="true" className="size-4" /> {group.members.length}/{group.capacity} thành viên
          </span>
        )}
      </header>

      {isMock && (
        <section className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-lg border border-border-subtle bg-surface-card/75 px-4 py-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold">
              <FlaskConical aria-hidden="true" className="size-4 text-brand-500" /> Xem thử luồng nhóm
            </p>
            <p className="mt-1 text-xs text-text-muted">Dữ liệu demo được lưu trong trình duyệt này.</p>
          </div>
          <div role="group" aria-label="Chế độ xem nhóm" className="flex flex-wrap gap-1 rounded-md border border-border-subtle bg-canvas p-1">
            <Button type="button" size="sm" variant={mode === 'account' ? 'primary' : 'ghost'} aria-pressed={mode === 'account'}
              disabled={mutation.isPending} onClick={() => handleChangeMode('account')}>
              Nhóm của tôi
            </Button>
            <Button type="button" size="sm" variant={mode === 'demo' ? 'primary' : 'ghost'} aria-pressed={mode === 'demo'}
              disabled={mutation.isPending} onClick={() => handleChangeMode('demo')}>
              Nhóm mẫu
            </Button>
          </div>
        </section>
      )}

      <div role="status" className={notice ? 'rounded-md border border-success-border bg-success-soft px-4 py-3 text-sm font-medium text-secondary-700' : 'sr-only'}>
        {notice}
      </div>
      {(isAuthLoading || query.isLoading) && <Loading message="Đang tải nhóm ở ghép..." />}
      {!isAuthLoading && !hasSession && (
        <EmptyState
          title="Vui lòng đăng nhập lại"
          description="Phiên đăng nhập chưa hợp lệ để xem hoặc quản lý nhóm ở ghép."
          actionLabel="Đăng nhập"
          onAction={() => navigate(ROUTES.LOGIN)}
        />
      )}
      {!isAuthLoading && hasSession && query.isError && group !== undefined && (
        <RefreshWarningBanner isFetching={query.isFetching} onRetry={() => void query.refetch()} />
      )}
      {!isAuthLoading && hasSession && query.isError && group === undefined && (
        <EmptyState title="Chưa thể tải nhóm" description={query.error.message}
          actionLabel={isMock ? 'Thử lại' : undefined} onAction={() => void query.refetch()} />
      )}
      {!isAuthLoading && hasSession && group === null && (
        <RoommateGroupEntry isPending={mutation.isPending} showSampleCode={isMock}
          onSubmit={handleSubmit} pendingAction={mutation.variables} error={mutation.error?.message}
          onClearError={() => mutation.reset()} />
      )}
      {!isAuthLoading && hasSession && group && (
        <RoommateGroupDashboard key={`${mode}:${group.code}`} group={group} userId={userId}
          isPending={mutation.isPending} pendingAction={mutation.variables} onSubmit={handleSubmit}
          error={mutation.error?.message} onClearError={() => mutation.reset()} />
      )}
    </div>
  );
}

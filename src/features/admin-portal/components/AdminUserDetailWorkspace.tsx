import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, FileText, Lock, ShieldCheck, Unlock } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, UserAvatar } from '@/components/ui';
import {
  useAdminOperationsUserDetail,
  useLockAdminUser,
  useUnlockAdminUser,
  useWarnAdminUser,
} from '@/features/admin-api/hooks/useAdminApi';
import { ROUTES } from '@/routes/paths';

import type { AdminReasonModalKind } from '../types';
import {
  DANGER_BADGE_CLASS,
  DANGER_BUTTON_CLASS,
  extractAdminErrorMessage,
  formatAdminDateOnly,
  formatAdminDateTime,
  getAdminAccountStatusLabel,
  getAdminRoleLabel,
  NEUTRAL_BADGE_CLASS,
} from '../utils/liveFormatters';
import { AdminReasonDialog, AdminStatusBanner } from './AdminLiveShared';

export function AdminUserDetailWorkspace() {
  const { userId = '' } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const detailQuery = useAdminOperationsUserDetail(userId);
  const lockMutation = useLockAdminUser();
  const unlockMutation = useUnlockAdminUser();
  const warnMutation = useWarnAdminUser();

  const [modalKind, setModalKind] = useState<AdminReasonModalKind | null>(null);
  const [modalError, setModalError] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(
    null,
  );

  useEffect(() => {
    setFeedback(null);
    setModalKind(null);
    setModalError('');
  }, [userId]);

  if (detailQuery.isLoading && !detailQuery.data) {
    return <Loading message="Đang tải hồ sơ người dùng..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <EmptyState
        title="Không tìm thấy người dùng"
        description={extractAdminErrorMessage(detailQuery.error, 'Mã người dùng không hợp lệ.')}
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_USERS)}
      />
    );
  }

  const { user, stats, latestLandlordApplicationId } = detailQuery.data;
  const isMutating =
    lockMutation.isPending || unlockMutation.isPending || warnMutation.isPending;

  const handleSubmitModal = async (value: string) => {
    if (!modalKind) return;
    setModalError('');
    setFeedback(null);
    try {
      if (modalKind === 'lock-user') {
        await lockMutation.mutateAsync({ targetUserId: user.id, payload: { reason: value } });
        setFeedback({ tone: 'success', message: 'Đã khóa tài khoản thành công.' });
      } else if (modalKind === 'unlock-user') {
        await unlockMutation.mutateAsync({
          targetUserId: user.id,
          payload: value ? { reason: value } : undefined,
        });
        setFeedback({ tone: 'success', message: 'Đã mở khóa tài khoản thành công.' });
      } else if (modalKind === 'warn-user') {
        await warnMutation.mutateAsync({ targetUserId: user.id, payload: { message: value } });
        setFeedback({ tone: 'success', message: 'Đã gửi cảnh báo tới người dùng.' });
      }
      setModalKind(null);
    } catch (error) {
      setModalError(extractAdminErrorMessage(error, 'Thao tác thất bại.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            to={ROUTES.ADMIN_USERS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách tài khoản
          </Link>
          <div className="flex items-center gap-3">
            <UserAvatar name={user.fullName} sizeClassName="h-12 w-12 text-base" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl font-bold text-text-primary">
                  {user.fullName}
                </h1>
                <Badge variant="info">{getAdminRoleLabel(user.role)}</Badge>
                <Badge
                  variant={user.accountStatus === 'ACTIVE' ? 'success' : 'info'}
                  className={
                    user.accountStatus === 'LOCKED'
                      ? DANGER_BADGE_CLASS
                      : user.accountStatus === 'INACTIVE'
                        ? NEUTRAL_BADGE_CLASS
                        : ''
                  }
                >
                  {getAdminAccountStatusLabel(user.accountStatus)}
                </Badge>
                {user.hasBadDebt && <Badge variant="warning">Nợ xấu</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-text-muted">
                {user.email} • {user.phone} • Tham gia {formatAdminDateTime(user.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {user.role !== 'ADMIN' && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={() => {
                setModalError('');
                setModalKind('warn-user');
              }}
            >
              <AlertTriangle className="mr-1.5 h-4 w-4 text-warning-text" />
              Gửi cảnh báo
            </Button>
            {user.accountStatus === 'LOCKED' ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={isMutating}
                onClick={() => {
                  setModalError('');
                  setModalKind('unlock-user');
                }}
              >
                <Unlock className="mr-1.5 h-4 w-4" />
                Mở khóa
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                className={DANGER_BUTTON_CLASS}
                disabled={isMutating}
                onClick={() => {
                  setModalError('');
                  setModalKind('lock-user');
                }}
              >
                <Lock className="mr-1.5 h-4 w-4" />
                Khóa tài khoản
              </Button>
            )}
          </div>
        )}
      </div>

      {feedback && (
        <AdminStatusBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-border-subtle bg-white p-4">
          <p className="text-[11px] font-semibold text-text-muted">Khu trọ</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums">{stats.propertyCount}</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-white p-4">
          <p className="text-[11px] font-semibold text-text-muted">Tổng hợp đồng</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums">{stats.contractCount}</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-white p-4">
          <p className="text-[11px] font-semibold text-text-muted">HĐ hiệu lực</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums text-brand-600">
            {stats.activeContractCount}
          </p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-white p-4">
          <p className="text-[11px] font-semibold text-text-muted">Khiếu nại đã gửi</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums">
            {stats.complaintsFiledCount}
          </p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-white p-4">
          <p className="text-[11px] font-semibold text-text-muted">Bị khiếu nại</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums text-danger">
            {stats.complaintsAgainstCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs lg:col-span-2">
          <h2 className="text-sm font-bold text-text-primary">
            Thông tin cá nhân & Định danh
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-text-muted">Số CCCD (đã che bởi máy chủ)</dt>
              <dd className="mt-0.5 font-mono font-semibold text-text-primary">
                {user.idCardNumber || 'Chưa cập nhật'}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Ngày sinh</dt>
              <dd className="mt-0.5 font-semibold text-text-primary">
                {formatAdminDateOnly(user.dateOfBirth)}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Ngày cấp CCCD</dt>
              <dd className="mt-0.5 font-semibold text-text-primary">
                {formatAdminDateOnly(user.idCardIssuedDate)}
              </dd>
            </div>
            <div>
              <dt className="text-text-muted">Nơi cấp CCCD</dt>
              <dd className="mt-0.5 font-semibold text-text-primary">
                {user.idCardIssuedPlace || 'Chưa cập nhật'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-text-muted">Địa chỉ liên hệ</dt>
              <dd className="mt-0.5 font-semibold text-text-primary">
                {user.address || 'Chưa cập nhật'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs">
          <h2 className="text-sm font-bold text-text-primary">Hồ sơ liên quan</h2>
          <Link
            to={ROUTES.ADMIN_USER_DOCUMENTS.replace(':userId', encodeURIComponent(user.id))}
            className="flex items-center justify-between rounded-xl border border-border-subtle bg-canvas/50 px-3.5 py-3 text-xs font-semibold text-text-primary hover:border-brand-300"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand-500" />
              Giấy tờ xác minh KYC
            </span>
            <span className="text-brand-600">Xem →</span>
          </Link>

          {latestLandlordApplicationId && (
            <Link
              to={ROUTES.ADMIN_LANDLORD_KYC_DETAIL.replace(
                ':kycId',
                encodeURIComponent(latestLandlordApplicationId),
              )}
              className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-3 text-xs font-semibold text-brand-700 hover:bg-brand-100"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                Hồ sơ KYC mới nhất
              </span>
              <span>Mở →</span>
            </Link>
          )}

          <Link
            to={ROUTES.ADMIN_AUDIT_ACTOR_DETAIL.replace(':actorId', encodeURIComponent(user.id))}
            className="flex items-center justify-between rounded-xl border border-border-subtle bg-canvas/50 px-3.5 py-3 text-xs font-semibold text-text-primary hover:border-brand-300"
          >
            <span>Nhật ký hoạt động (Actor)</span>
            <span className="text-brand-600">Xem →</span>
          </Link>
        </section>
      </div>

      {modalKind && (
        <AdminReasonDialog
          key={`${modalKind}-${user.id}`}
          isOpen
          kind={modalKind}
          targetLabel={`${user.fullName} (${user.email})`}
          isPending={isMutating}
          errorMessage={modalError}
          onClose={() => {
            setModalKind(null);
            setModalError('');
          }}
          onSubmit={handleSubmitModal}
        />
      )}
    </div>
  );
}

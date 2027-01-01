import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Maximize2, ShieldCheck } from 'lucide-react';

import { Badge, Button, buttonClassName, EmptyState, Loading } from '@/components/ui';
import { useAdminOperationsUserDetail } from '@/features/admin-api/hooks/useAdminApi';
import {
  useAdminLandlordVerificationDetail,
  useAdminLandlordVerifications,
} from '@/features/landlord-verifications/hooks/useLandlordVerifications';
import { ROUTES } from '@/routes/paths';

import {
  DANGER_BADGE_CLASS,
  extractAdminErrorMessage,
  formatAdminDateTime,
  getAdminKycStatusLabel,
  isSafeHttpUrl,
} from '../utils/liveFormatters';
import { AdminImageViewerModal } from './AdminLiveShared';

export function AdminUserDocumentsWorkspace() {
  const { userId = '' } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const userQuery = useAdminOperationsUserDetail(userId);
  const linkedAppId = userQuery.data?.latestLandlordApplicationId ?? '';
  const shouldFallbackLookup =
    userQuery.isSuccess && userQuery.data?.latestLandlordApplicationId === undefined;
  const fallbackListQuery = useAdminLandlordVerifications(
    {
      applicantId: userId,
      page: 1,
      limit: 1,
    },
    shouldFallbackLookup,
  );

  const resolvedAppId =
    linkedAppId || (shouldFallbackLookup ? fallbackListQuery.data?.items[0]?.id ?? '' : '');
  const appDetailQuery = useAdminLandlordVerificationDetail(resolvedAppId);
  const [zoomTarget, setZoomTarget] = useState<string | null>(null);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  useEffect(() => {
    setZoomTarget(null);
    setFailedUrls([]);
  }, [userId]);

  const userDetailUrl = ROUTES.ADMIN_USER_DETAIL.replace(
    ':userId',
    encodeURIComponent(userId),
  );

  const isLoading =
    (userQuery.isLoading && !userQuery.data) ||
    (shouldFallbackLookup && fallbackListQuery.isLoading && !fallbackListQuery.data) ||
    (Boolean(resolvedAppId) && appDetailQuery.isLoading && !appDetailQuery.data);

  if (isLoading) {
    return <Loading message="Đang tải giấy tờ xác minh KYC..." />;
  }

  if (userQuery.isError) {
    return (
      <div className="space-y-4">
        <Link
          to={userDetailUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại chi tiết người dùng
        </Link>
        <EmptyState
          title="Không thể tải thông tin người dùng"
          description={extractAdminErrorMessage(
            userQuery.error,
            'Vui lòng kiểm tra mã người dùng và thử lại.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void userQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (shouldFallbackLookup && fallbackListQuery.isError) {
    return (
      <div className="space-y-4">
        <Link
          to={userDetailUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại chi tiết người dùng
        </Link>
        <EmptyState
          title="Không thể tra cứu hồ sơ KYC"
          description={extractAdminErrorMessage(
            fallbackListQuery.error,
            'Vui lòng thử lại sau.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void fallbackListQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (Boolean(resolvedAppId) && appDetailQuery.isError && !appDetailQuery.data) {
    return (
      <div className="space-y-4">
        <Link
          to={userDetailUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại chi tiết người dùng
        </Link>
        <EmptyState
          title="Không thể tải chi tiết giấy tờ KYC"
          description={extractAdminErrorMessage(
            appDetailQuery.error,
            'Vui lòng thử lại sau.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void appDetailQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (!resolvedAppId || !appDetailQuery.data) {
    return (
      <div className="space-y-4">
        <Link
          to={userDetailUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại chi tiết người dùng
        </Link>
        <EmptyState
          title="Chưa có hồ sơ giấy tờ KYC"
          description="Người dùng này chưa nộp hồ sơ xác minh Chủ trọ nào trên hệ thống."
          actionLabel="Quay lại"
          onAction={() => navigate(userDetailUrl)}
        />
      </div>
    );
  }

  const app = appDetailQuery.data;
  const docs = [
    { id: 'front', title: 'CCCD mặt trước', url: app.cccdFrontUrl },
    { id: 'back', title: 'CCCD mặt sau', url: app.cccdBackUrl },
    { id: 'proof', title: 'Giấy tờ sở hữu / cho thuê', url: app.ownershipProofUrl },
  ];
  const activeZoomDoc = zoomTarget ? docs.find((doc) => doc.id === zoomTarget) ?? null : null;
  const activeZoomUrl =
    activeZoomDoc && isSafeHttpUrl(activeZoomDoc.url) ? activeZoomDoc.url : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to={userDetailUrl}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại {userQuery.data?.user.fullName || 'chi tiết người dùng'}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Tài liệu xác minh KYC
            </h1>
            <Badge
              variant={app.status === 'APPROVED' ? 'success' : 'warning'}
              className={app.status === 'REJECTED' ? DANGER_BADGE_CLASS : ''}
            >
              {getAdminKycStatusLabel(app.status)}
            </Badge>
          </div>
          <p className="text-xs text-text-muted">
            Mã hồ sơ #{app.id.slice(0, 8).toUpperCase()} • Nộp lúc{' '}
            {formatAdminDateTime(app.submittedAt)}
          </p>
        </div>

        <Link
          to={ROUTES.ADMIN_LANDLORD_KYC_DETAIL.replace(':kycId', encodeURIComponent(app.id))}
          className={buttonClassName({ variant: 'primary', size: 'md', className: 'gap-1.5' })}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          Mở trang thẩm định KYC
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {docs.map((doc) => {
          const safeUrl = isSafeHttpUrl(doc.url) ? doc.url : null;
          const isFailed = Boolean(safeUrl && failedUrls.includes(safeUrl));
          return (
            <article
              key={doc.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-white shadow-soft-xs"
            >
              <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
                <h2 className="text-sm font-bold text-text-primary">{doc.title}</h2>
                {safeUrl && !isFailed && (
                  <button
                    type="button"
                    onClick={() => setZoomTarget(doc.id)}
                    aria-label={`Phóng to ${doc.title}`}
                    className="rounded-lg p-1.5 text-text-muted hover:bg-canvas hover:text-brand-600"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-1 items-center justify-center bg-canvas/50 p-3">
                {safeUrl ? (
                  isFailed ? (
                    <div className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-white px-4 text-center">
                      <p className="text-xs font-medium text-text-secondary">
                        Liên kết ảnh đã hết hạn — bấm tải lại để xem
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        isLoading={appDetailQuery.isFetching}
                        onClick={() => {
                          void appDetailQuery.refetch().then((result) => {
                            if (!result.isError) {
                              setFailedUrls((prev) => prev.filter((url) => url !== safeUrl));
                            }
                          });
                        }}
                      >
                        Tải lại
                      </Button>
                    </div>
                  ) : (
                    <img
                      src={safeUrl}
                      alt={doc.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedUrls((prev) => (prev.includes(safeUrl) ? prev : [...prev, safeUrl]))
                      }
                      onClick={() => setZoomTarget(doc.id)}
                      className="h-64 w-full cursor-zoom-in rounded-lg object-contain bg-white"
                    />
                  )
                ) : (
                  <p className="py-16 text-xs text-text-muted">Không có ảnh hợp lệ</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <AdminImageViewerModal
        isOpen={Boolean(activeZoomDoc)}
        title={activeZoomDoc?.title ?? ''}
        imageUrl={activeZoomUrl}
        isRetrying={appDetailQuery.isFetching}
        onRetry={async () => {
          const result = await appDetailQuery.refetch();
          if (result.isError) {
            throw result.error instanceof Error
              ? result.error
              : new Error('Không thể tải lại ảnh.');
          }
          if (activeZoomUrl) {
            setFailedUrls((prev) => prev.filter((url) => url !== activeZoomUrl));
          }
        }}
        onClose={() => setZoomTarget(null)}
      />
    </div>
  );
}

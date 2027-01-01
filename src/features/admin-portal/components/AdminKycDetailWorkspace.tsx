import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Maximize2, XCircle } from 'lucide-react';

import { Badge, Button, EmptyState, Loading, Modal, useToast } from '@/components/ui';
import {
  useAdminLandlordVerificationDetail,
  useApproveLandlordVerification,
  useRejectLandlordVerification,
} from '@/features/landlord-verifications/hooks/useLandlordVerifications';
import { validateRejectReason } from '@/features/landlord-verifications/utils/validation';
import { ROUTES } from '@/routes/paths';

import {
  DANGER_BADGE_CLASS,
  DANGER_BUTTON_CLASS,
  extractAdminErrorMessage,
  formatAdminDateTime,
  getAdminKycStatusLabel,
  isSafeHttpUrl,
} from '../utils/liveFormatters';
import { AdminImageViewerModal, AdminStatusBanner } from './AdminLiveShared';

export function AdminKycDetailWorkspace() {
  const { kycId = '' } = useParams<{ kycId: string }>();
  const navigate = useNavigate();

  const detailQuery = useAdminLandlordVerificationDetail(kycId);
  const approveMutation = useApproveLandlordVerification();
  const rejectMutation = useRejectLandlordVerification();

  const [zoomTarget, setZoomTarget] = useState<string | null>(null);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const [isApproveConfirmOpen, setIsApproveConfirmOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const toast = useToast();

  useEffect(() => {
    setIsApproveConfirmOpen(false);
    setIsRejectOpen(false);
    setRejectReason('');
    setRejectError('');
    setZoomTarget(null);
    setFailedUrls([]);
  }, [kycId]);

  if (detailQuery.isLoading && !detailQuery.data) {
    return <Loading message="Đang tải chi tiết hồ sơ xác minh..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <EmptyState
        title="Không thể tải hồ sơ xác minh"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Hồ sơ không tồn tại hoặc mã hồ sơ không hợp lệ.'
        }
        actionLabel="Quay lại hàng đợi"
        onAction={() => navigate(ROUTES.ADMIN_LANDLORD_KYC)}
      />
    );
  }

  const app = detailQuery.data;
  const isPendingReview = app.status === 'PENDING';
  const isMutating = approveMutation.isPending || rejectMutation.isPending;

  const docs = [
    { id: 'front', title: 'CCCD mặt trước', url: app.cccdFrontUrl },
    { id: 'back', title: 'CCCD mặt sau', url: app.cccdBackUrl },
    { id: 'proof', title: 'Giấy tờ sở hữu / cho thuê', url: app.ownershipProofUrl },
  ];
  const activeZoomDoc = zoomTarget ? docs.find((doc) => doc.id === zoomTarget) ?? null : null;
  const activeZoomUrl =
    activeZoomDoc && isSafeHttpUrl(activeZoomDoc.url) ? activeZoomDoc.url : null;

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(app.id);
      setIsApproveConfirmOpen(false);
      toast.success('Đã phê duyệt hồ sơ và nâng quyền tài khoản lên Chủ trọ.');
    } catch (error) {
      toast.error(extractAdminErrorMessage(error, 'Không thể phê duyệt hồ sơ.'));
    }
  };

  const handleRejectSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErr = validateRejectReason(rejectReason);
    if (validationErr) {
      setRejectError(validationErr);
      return;
    }
    setRejectError('');
    try {
      await rejectMutation.mutateAsync({
        applicationId: app.id,
        payload: { rejectionReason: rejectReason.trim() },
      });
      setIsRejectOpen(false);
      setRejectReason('');
      toast.success('Đã từ chối hồ sơ xác minh và ghi nhận lý do.');
    } catch (error) {
      setRejectError(extractAdminErrorMessage(error, 'Không thể từ chối hồ sơ.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to={ROUTES.ADMIN_LANDLORD_KYC}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại hàng đợi KYC
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Hồ sơ #{app.id.slice(0, 8).toUpperCase()}
            </h1>
            <Badge
              variant={app.status === 'APPROVED' ? 'success' : 'warning'}
              className={app.status === 'REJECTED' ? DANGER_BADGE_CLASS : ''}
            >
              {getAdminKycStatusLabel(app.status)}
            </Badge>
          </div>
        </div>

        {isPendingReview && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              className={DANGER_BUTTON_CLASS}
              disabled={isMutating}
              onClick={() => {
                setRejectReason('');
                setRejectError('');
                setIsRejectOpen(true);
              }}
            >
              <XCircle className="mr-1.5 h-4 w-4" />
              Từ chối
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isMutating}
              onClick={() => {
                setIsApproveConfirmOpen(true);
              }}
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" />
              Phê duyệt Chủ trọ
            </Button>
          </div>
        )}
      </div>

      {isPendingReview && isApproveConfirmOpen && (
        <div
          role="region"
          aria-label="Xác nhận phê duyệt Chủ trọ"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-xs text-warning-text"
        >
          <p className="font-medium">
            Xác nhận nâng cấp tài khoản{' '}
            <strong className="text-text-primary">{app.applicant.fullName}</strong> từ{' '}
            <strong>TENANT</strong> lên <strong>LANDLORD</strong>?
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={approveMutation.isPending}
              onClick={() => setIsApproveConfirmOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={approveMutation.isPending}
              disabled={isMutating}
              onClick={() => {
                void handleApprove();
              }}
            >
              Xác nhận phê duyệt
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border-subtle bg-white p-5 shadow-soft-xs sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <div>
          <p className="text-text-muted">Họ tên ứng viên</p>
          <Link
            to={ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(app.applicant.id))}
            className="mt-0.5 inline-block font-semibold text-brand-600 hover:underline"
          >
            {app.applicant.fullName}
          </Link>
        </div>
        <div>
          <p className="text-text-muted">Email / SĐT</p>
          <p className="mt-0.5 font-semibold text-text-primary">{app.applicant.email}</p>
          <p className="text-text-secondary">{app.applicant.phone}</p>
        </div>
        <div>
          <p className="text-text-muted">Thời điểm nộp</p>
          <p className="mt-0.5 font-semibold text-text-primary">
            {formatAdminDateTime(app.submittedAt)}
          </p>
        </div>
        <div>
          <p className="text-text-muted">Người xét duyệt</p>
          <p className="mt-0.5 font-semibold text-text-primary">
            {app.reviewer?.fullName || 'Chưa xét duyệt'}
          </p>
          {app.reviewedAt && (
            <p className="text-text-secondary">{formatAdminDateTime(app.reviewedAt)}</p>
          )}
        </div>
      </div>

      {app.status === 'REJECTED' && app.rejectionReason && (
        <AdminStatusBanner tone="error" message={`Lý do từ chối: ${app.rejectionReason}`} />
      )}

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
                        isLoading={detailQuery.isFetching}
                        onClick={() => {
                          void detailQuery.refetch().then((result) => {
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
        isRetrying={detailQuery.isFetching}
        onRetry={async () => {
          const result = await detailQuery.refetch();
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

      <Modal
        isOpen={isRejectOpen}
        onClose={() => {
          if (!rejectMutation.isPending) {
            setIsRejectOpen(false);
            setRejectError('');
          }
        }}
        title="Từ chối hồ sơ xác minh Chủ trọ"
        size="md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          {rejectError && <AdminStatusBanner tone="error" message={rejectError} />}
          <div className="space-y-1.5">
            <label
              htmlFor="kyc-reject-reason"
              className="block text-xs font-semibold text-text-primary"
            >
              Lý do từ chối (tối thiểu 10 ký tự) <span className="text-danger">*</span>
            </label>
            <textarea
              id="kyc-reject-reason"
              rows={4}
              maxLength={1000}
              value={rejectReason}
              disabled={rejectMutation.isPending}
              onChange={(event) => {
                setRejectReason(event.target.value);
                if (rejectError) setRejectError('');
              }}
              placeholder="Ví dụ: Ảnh CCCD mặt sau bị lóa sáng, không đọc rõ ngày cấp..."
              className="w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={rejectMutation.isPending}
              onClick={() => setIsRejectOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className={DANGER_BUTTON_CLASS}
              isLoading={rejectMutation.isPending}
            >
              Xác nhận từ chối
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

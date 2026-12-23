import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminPortalMutations } from '../hooks/useAdminPortalMutations';
import { useAdminPortalOverview } from '../hooks/useAdminPortalOverview';
import type {
  AdminKycDocumentTab,
  ApproveKycInput,
  RejectKycInput,
  SaveKycDraftInput,
} from '../types';
import { validateApproveKycChecklist, validateRejectKycInput } from '../utils/helpers';
import { AdminKycDetailView } from './AdminKycDetailView';

export function AdminKycDetailWorkspace() {
  const { kycId = '' } = useParams<{ kycId: string }>();
  const navigate = useNavigate();
  const overviewQuery = useAdminPortalOverview();
  const mutations = useAdminPortalMutations();

  const [activeDocumentTab, setActiveDocumentTab] = useState<AdminKycDocumentTab>('id-card');
  const [localError, setLocalError] = useState('');

  if (overviewQuery.isLoading && !overviewQuery.overview) {
    return <Loading message="Đang tải hồ sơ thẩm định..." />;
  }

  if (overviewQuery.isError && !overviewQuery.overview) {
    return (
      <EmptyState
        title="Không thể tải chi tiết hồ sơ KYC"
        description={
          overviewQuery.error instanceof Error
            ? overviewQuery.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void overviewQuery.refetch();
        }}
      />
    );
  }

  const decodedId = decodeURIComponent(kycId);
  const application = overviewQuery.overview?.kycApplications.find(
    (item) => item.id === decodedId,
  );

  if (!application) {
    return (
      <EmptyState
        title="Không tìm thấy hồ sơ KYC"
        description="Hồ sơ có thể đã được xử lý hoặc mã hồ sơ không hợp lệ."
        actionLabel="Quay lại hàng đợi"
        onAction={() => navigate(ROUTES.ADMIN_LANDLORD_KYC)}
      />
    );
  }

  const handleSaveDraft = async (input: SaveKycDraftInput): Promise<boolean> => {
    setLocalError('');
    try {
      await mutations.saveDraft(input);
      return true;
    } catch {
      return false;
    }
  };

  const handleApprove = async (input: ApproveKycInput): Promise<boolean> => {
    const checklistError = validateApproveKycChecklist(input.checklist);
    if (checklistError) {
      setLocalError(checklistError);
      return false;
    }
    setLocalError('');
    try {
      await mutations.approveKyc(input);
      return true;
    } catch {
      return false;
    }
  };

  const handleReject = async (input: RejectKycInput): Promise<boolean> => {
    const validationError = validateRejectKycInput(input);
    if (validationError) {
      setLocalError(validationError);
      return false;
    }
    setLocalError('');
    try {
      await mutations.rejectKyc(input);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {mutations.feedbackError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-semibold text-danger"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {mutations.feedbackError}
          </span>
          <button
            type="button"
            onClick={mutations.clearFeedback}
            aria-label="Đóng thông báo lỗi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {mutations.feedbackSuccess && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-xs font-semibold text-secondary-700"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {mutations.feedbackSuccess}
          </span>
          <button
            type="button"
            onClick={mutations.clearFeedback}
            aria-label="Đóng thông báo thành công"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <AdminKycDetailView
        key={application.id}
        application={application}
        activeDocumentTab={activeDocumentTab}
        isPending={mutations.isMutating}
        activeAction={mutations.activeAction}
        localError={localError}
        onChangeDocumentTab={setActiveDocumentTab}
        onBackToQueue={() => navigate(ROUTES.ADMIN_LANDLORD_KYC)}
        onClearError={() => setLocalError('')}
        onSaveDraft={handleSaveDraft}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { EmptyState, Loading } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

import { useAdminUserDetail } from '../hooks/useAdminUsers';
import type { AdminUserDocumentTab } from '../types';
import { AdminUserDocumentsView } from './AdminUserDocumentsView';

export function AdminUserDocumentsWorkspace() {
  const { userId = '' } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const detailQuery = useAdminUserDetail(userId);

  const [activeTab, setActiveTab] = useState<AdminUserDocumentTab>('id-card');

  if (detailQuery.isLoading && !detailQuery.userRecord) {
    return <Loading message="Đang tải tài liệu gốc..." />;
  }

  if (detailQuery.isError && !detailQuery.userRecord) {
    return (
      <EmptyState
        title="Không thể tải tài liệu gốc"
        description={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại.'
        }
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_USERS)}
      />
    );
  }

  const user = detailQuery.userRecord;
  if (!user) {
    return (
      <EmptyState
        title="Không tìm thấy tài khoản"
        description="Tài khoản không tồn tại hoặc mã tài khoản không hợp lệ."
        actionLabel="Quay lại danh sách"
        onAction={() => navigate(ROUTES.ADMIN_USERS)}
      />
    );
  }

  const resolvedTab: AdminUserDocumentTab =
    activeTab === 'business-license' && !user.landlordLegal?.businessLicense
      ? 'id-card'
      : activeTab;

  return (
    <AdminUserDocumentsView
      user={user}
      activeTab={resolvedTab}
      onChangeTab={setActiveTab}
      onBackToDetail={() =>
        navigate(ROUTES.ADMIN_USER_DETAIL.replace(':userId', encodeURIComponent(user.id)))
      }
    />
  );
}

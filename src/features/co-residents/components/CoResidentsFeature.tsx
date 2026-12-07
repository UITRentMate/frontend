import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useContractCoResidents } from '../hooks';
import { CoResidentsBreadcrumbHeader } from './CoResidentsBreadcrumbHeader';
import { CoResidentsListSection } from './CoResidentsListSection';
import { CoResidentsRoomSummaryCard } from './CoResidentsRoomSummaryCard';

export const CoResidentsFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const contractId = id?.trim() || '';
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useContractCoResidents(contractId);

  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const handleToggleMemberDetail = (memberId: string) => {
    setExpandedMemberId((prev) => (prev === memberId ? null : memberId));
  };

  const handleNavigateBack = () => {
    const targetContractId = data?.contractId || contractId;
    navigate(
      targetContractId
        ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(targetContractId))
        : ROUTES.CONTRACTS
    );
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải danh sách người ở cùng..." fullScreen />
      </div>
    );
  }

  if (!data) {
    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <span aria-hidden="true">
            <AlertCircleIcon className="w-6 h-6" />
          </span>
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không thể tải danh sách người ở cùng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Hợp đồng này không tồn tại, bạn không thuộc danh sách cư trú hợp lệ hoặc kết nối máy chủ
          tạm thời gián đoạn.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              void refetch();
            }}
            className="w-full sm:w-auto"
          >
            Thử tải lại
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNavigateBack}
            className="w-full sm:w-auto"
          >
            Chi tiết hợp đồng
          </Button>
        </div>
      </div>
    );
  }

  const resolvedContractId = data.contractId || contractId;
  const resolvedPrimaryTenantName =
    data.viewerRole === 'PRIMARY_TENANT'
      ? user?.name || data.primaryTenant.name || 'Thành viên RentMate'
      : data.primaryTenant.name || 'Thành viên RentMate';

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 pt-2 pb-8">
      <CoResidentsBreadcrumbHeader contractId={resolvedContractId} />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể cập nhật dữ liệu mới nhất từ máy chủ. Danh sách người ở cùng hiện có vẫn đang
            được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      <CoResidentsRoomSummaryCard
        contractId={resolvedContractId}
        contractCode={data.contractCode}
        primaryTenantName={resolvedPrimaryTenantName}
        room={data.room}
        coResidentCount={data.coResidents.length}
      />

      <CoResidentsListSection
        contractId={resolvedContractId}
        coResidents={data.coResidents}
        expandedMemberId={expandedMemberId}
        onToggleMemberDetail={handleToggleMemberDetail}
      />
    </div>
  );
};

export default CoResidentsFeature;

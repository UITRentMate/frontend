import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useCoResidentDetail } from '../hooks';
import {
  isCoResidentAccessDeniedError,
  isCoResidentNotFoundError,
} from '../utils/validation';
import { CoResidentAccessDeniedState } from './CoResidentAccessDeniedState';
import { CoResidentContextSummaryCard } from './CoResidentContextSummaryCard';
import { CoResidentDetailBreadcrumbHeader } from './CoResidentDetailBreadcrumbHeader';
import { CoResidentPolicyCallout } from './CoResidentPolicyCallout';
import { CoResidentProfileCard } from './CoResidentProfileCard';

export const CoResidentDetailFeature: React.FC = () => {
  const { id, residentId } = useParams<{ id: string; residentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const contractId = id?.trim() || '';
  const targetResidentId = residentId?.trim() || '';

  const {
    data,
    error,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useCoResidentDetail(contractId, targetResidentId);

  const handleBackToList = () => {
    const resolvedContractId = data?.contractId || contractId;
    navigate(
      resolvedContractId
        ? ROUTES.CONTRACT_CO_RESIDENTS_BY_ID.replace(':id', encodeURIComponent(resolvedContractId))
        : ROUTES.CONTRACTS
    );
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải chi tiết người ở cùng..." fullScreen />
      </div>
    );
  }

  if (!data && isCoResidentAccessDeniedError(error)) {
    return (
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 pt-2 pb-8">
        <CoResidentDetailBreadcrumbHeader contractId={contractId} />
        <CoResidentAccessDeniedState contractId={contractId} />
      </div>
    );
  }

  if (!data) {
    const isNotFound = isCoResidentNotFoundError(error);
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
          {isNotFound
            ? 'Không tìm thấy hồ sơ người ở cùng'
            : 'Không thể tải chi tiết người ở cùng'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {isNotFound
            ? 'Thành viên này không tồn tại hoặc không còn được ghi nhận trong hợp đồng thuê phòng.'
            : 'Kết nối máy chủ tạm thời gián đoạn. Vui lòng thử tải lại hoặc quay về danh sách người ở cùng.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {!isNotFound && (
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
          )}
          <Button
            type="button"
            variant={isNotFound ? 'primary' : 'outline'}
            size="sm"
            onClick={handleBackToList}
            className="w-full sm:w-auto"
          >
            Danh sách người ở cùng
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
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 pt-2 pb-8">
      <CoResidentDetailBreadcrumbHeader contractId={resolvedContractId} />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể cập nhật dữ liệu mới nhất từ máy chủ. Thông tin hồ sơ hiện có vẫn đang được
            hiển thị.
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

      <CoResidentContextSummaryCard
        contractId={resolvedContractId}
        contractCode={data.contractCode}
        primaryTenantName={resolvedPrimaryTenantName}
        room={data.room}
      />

      <CoResidentProfileCard contractCode={data.contractCode} resident={data.resident} />

      <CoResidentPolicyCallout />
    </div>
  );
};

export default CoResidentDetailFeature;

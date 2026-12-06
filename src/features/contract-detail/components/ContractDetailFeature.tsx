import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useContractDetail } from '../hooks';
import {
  canConfirmPendingContract,
  canMutateContractLifecycle,
  canRequestContractTermination,
  isWithinRenewalWindow,
} from '../utils/validation';
import { ContractActionsCard } from './ContractActionsCard';
import { ContractDetailHeader } from './ContractDetailHeader';
import { ContractFinancialSummaryCard } from './ContractFinancialSummaryCard';
import { ContractHandoverMetersSection } from './ContractHandoverMetersSection';
import { ContractLeaseClausesSection } from './ContractLeaseClausesSection';
import { ContractStakeholdersSection } from './ContractStakeholdersSection';

export const ContractDetailFeature: React.FC = () => {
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
  } = useContractDetail(contractId);

  const [isCoResidentsExpanded, setIsCoResidentsExpanded] = useState(false);
  const [isFullClausesExpanded, setIsFullClausesExpanded] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleMessageLandlord = () => {
    if (!data) return;
    setErrorMessage(null);
    setActionNotice(
      `Tính năng nhắn tin trực tuyến đang được hoàn thiện. Bạn đang trao đổi về hợp đồng ${data.contractCode} với chủ trọ ${data.landlord.name}.`
    );
    scrollToTop();
  };

  const handleRequestRenewal = () => {
    if (!data) return;
    if (!canMutateContractLifecycle(data.viewerRole, data.status)) {
      setActionNotice(null);
      setErrorMessage('Chỉ chủ hợp đồng chính của hợp đồng đang hiệu lực mới có thể gửi yêu cầu gia hạn.');
      scrollToTop();
      return;
    }

    setErrorMessage(null);
    const eligibleNow = isWithinRenewalWindow(data.daysRemaining, data.renewalWindowDays);
    if (!eligibleNow && data.daysRemaining !== null) {
      setActionNotice(
        `Hợp đồng ${data.contractCode} hiện còn ${data.daysRemaining} ngày hiệu lực. Bạn có thể gửi yêu cầu gia hạn khi thời hạn còn từ ${data.renewalWindowDays} ngày trở xuống.`
      );
    } else {
      setActionNotice(
        `Luồng gửi Yêu cầu gia hạn hợp đồng cho mã ${data.contractCode} đang được tích hợp ở bước tiếp theo.`
      );
    }
    scrollToTop();
  };

  const handleRequestTermination = () => {
    if (!data) return;
    if (!canRequestContractTermination(data.viewerRole, data.status)) {
      setActionNotice(null);
      setErrorMessage(
        'Chỉ chủ hợp đồng chính của hợp đồng đang hiệu lực hoặc vừa hết hạn mới có thể gửi yêu cầu trả phòng.'
      );
      scrollToTop();
      return;
    }

    setErrorMessage(null);
    setActionNotice(
      `Luồng gửi Yêu cầu trả phòng và thanh lý cho hợp đồng ${data.contractCode} (báo trước tối thiểu ${data.terminationNoticeDays} ngày) đang được tích hợp ở bước tiếp theo.`
    );
    scrollToTop();
  };

  const handleConfirmContractInfo = () => {
    if (!data || !canConfirmPendingContract(data.viewerRole, data.status)) return;
    setErrorMessage(null);
    setActionNotice(
      `Màn hình Xác nhận thông tin hợp đồng cho mã ${data.contractCode} đang được tích hợp ở bước tiếp theo.`
    );
    scrollToTop();
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải chi tiết hợp đồng..." fullScreen />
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
          Không thể tải chi tiết hợp đồng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Hợp đồng này không tồn tại, bạn không thuộc danh sách lưu trú hợp lệ hoặc kết nối tạm thời
          gián đoạn.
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
            onClick={() => navigate(ROUTES.CONTRACTS)}
            className="w-full sm:w-auto"
          >
            Danh sách hợp đồng
          </Button>
        </div>
      </div>
    );
  }

  const resolvedPrimaryTenant =
    data.viewerRole === 'PRIMARY_TENANT'
      ? {
          ...data.primaryTenant,
          name: user?.name || data.primaryTenant.name || 'Thành viên RentMate',
        }
      : {
          ...data.primaryTenant,
          name: data.primaryTenant.name || 'Thành viên RentMate',
        };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <ContractDetailHeader
        contractCode={data.contractCode}
        roomTitle={data.room.title}
        status={data.status}
        viewerRole={data.viewerRole}
        billingCycleLabel={data.leaseTerms.billingCycleLabel}
      />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể cập nhật dữ liệu mới nhất từ máy chủ. Thông tin hợp đồng hiện có vẫn đang được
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

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-danger-soft border border-danger-border rounded-md text-xs sm:text-sm text-danger font-medium flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Đóng thông báo lỗi"
            className="text-danger hover:opacity-80 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 bg-brand-50 border border-brand-200 rounded-md text-xs sm:text-sm text-brand-700 font-medium flex items-center justify-between gap-3"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Đóng thông báo"
            className="text-brand-700 hover:text-brand-900 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ContractStakeholdersSection
            room={data.room}
            landlord={data.landlord}
            primaryTenant={resolvedPrimaryTenant}
            coResidents={data.coResidents}
            isCoResidentsExpanded={isCoResidentsExpanded}
            onToggleCoResidents={() => setIsCoResidentsExpanded((prev) => !prev)}
            onMessageLandlord={handleMessageLandlord}
          />

          <ContractLeaseClausesSection
            leaseTerms={data.leaseTerms}
            isFullClausesExpanded={isFullClausesExpanded}
            onToggleFullClauses={() => setIsFullClausesExpanded((prev) => !prev)}
          />

          <ContractHandoverMetersSection handoverMeters={data.handoverMeters} />
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <ContractFinancialSummaryCard financials={data.financials} />

          <ContractActionsCard
            contract={data}
            onRequestRenewal={handleRequestRenewal}
            onRequestTermination={handleRequestTermination}
            onConfirmContractInfo={handleConfirmContractInfo}
          />
        </div>
      </div>
    </div>
  );
};

export default ContractDetailFeature;

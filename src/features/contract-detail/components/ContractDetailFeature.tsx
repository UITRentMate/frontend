import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { useCancelContractHold } from '@/features/contracts-deposits/hooks/useContractsDeposits';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import {
  getDepositReceiptStatusLabelVi,
  mapContractDetailToView,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { validateCancelHoldReason } from '@/features/contracts-deposits/utils/validation';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useContractDetailDto } from '../hooks/useContractDetail';
import {
  canConfirmPendingContract,
  canMutateContractLifecycle,
  canRequestContractTermination,
} from '../utils/validation';
import { ContractActionsCard } from './ContractActionsCard';
import { ContractDetailHeader } from './ContractDetailHeader';
import { ContractFinancialSummaryCard } from './ContractFinancialSummaryCard';
import { ContractHandoverMetersSection } from './ContractHandoverMetersSection';
import { ContractLeaseClausesSection } from './ContractLeaseClausesSection';
import { ContractStakeholdersSection } from './ContractStakeholdersSection';
import { TenantWaterReadingCard } from './TenantWaterReadingCard';

export const ContractDetailFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const contractId = id?.trim() || '';
  const {
    data: rawDto,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useContractDetailDto(contractId);
  const cancelHoldMutation = useCancelContractHold();
  const data = rawDto ? mapContractDetailToView(rawDto, user?.id, user?.role) : undefined;

  const [isFullClausesExpanded, setIsFullClausesExpanded] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showCancelHoldForm, setShowCancelHoldForm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleMessageLandlord = () => {
    if (!data) return;
    setErrorMessage(null);
    navigate(ROUTES.MESSAGES);
  };

  const handleSubmitCancelHold = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rawDto || cancelHoldMutation.isPending) return;
    const err = validateCancelHoldReason(cancelReason);
    if (err) {
      setCancelError(err);
      return;
    }
    setCancelError(null);
    setErrorMessage(null);
    cancelHoldMutation.mutate(
      { contractId: rawDto.id, payload: { reason: cancelReason.trim() } },
      {
        onSuccess: () => {
          setShowCancelHoldForm(false);
          setCancelReason('');
          setActionNotice('Đã hủy giữ chỗ hợp đồng.');
          void queryClient.invalidateQueries({ queryKey: contractKeys.all });
          void queryClient.invalidateQueries({
            queryKey: contractsDepositsKeys.detail(user?.id ?? 'anonymous', rawDto.id),
          });
          scrollToTop();
        },
        onError: (mutationErr) => {
          setCancelError(mutationErr.message || 'Không thể hủy giữ chỗ hợp đồng.');
        },
      },
    );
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
    navigate(
      ROUTES.CONTRACT_RENEWAL_BY_ID.replace(':id', encodeURIComponent(data.id || contractId))
    );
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
    navigate(
      ROUTES.CONTRACT_TERMINATION_BY_ID.replace(':id', encodeURIComponent(data.id || contractId))
    );
  };

  const handleConfirmContractInfo = () => {
    if (!data || !canConfirmPendingContract(data.viewerRole, data.status)) return;
    setErrorMessage(null);
    navigate(
      ROUTES.CONTRACT_CONFIRMATION_BY_ID.replace(':id', encodeURIComponent(data.id || contractId))
    );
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
          {!isValidUuid(contractId)
            ? 'Mã hợp đồng trong đường dẫn không hợp lệ.'
            : 'Hợp đồng này không tồn tại, bạn không thuộc danh sách lưu trú hợp lệ hoặc kết nối tạm thời gián đoạn.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {isValidUuid(contractId) && (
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
            contractId={data.id || contractId}
            room={data.room}
            landlord={data.landlord}
            primaryTenant={resolvedPrimaryTenant}
            coResidents={data.coResidents}
            onMessageLandlord={handleMessageLandlord}
          />

          <ContractLeaseClausesSection
            leaseTerms={data.leaseTerms}
            isFullClausesExpanded={isFullClausesExpanded}
            onToggleFullClauses={() => setIsFullClausesExpanded((prev) => !prev)}
          />

          <ContractHandoverMetersSection handoverMeters={data.handoverMeters} />

          {rawDto &&
            rawDto.status === 'ACTIVE' &&
            (data.viewerRole === 'PRIMARY_TENANT' || data.viewerRole === 'CO_RESIDENT') && (
              <TenantWaterReadingCard contract={rawDto} />
            )}

          {rawDto?.handoverRecord && (
            <section className="rounded-lg border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3">
              <h2 className="text-sm font-semibold text-text-primary">
                Ảnh bằng chứng bàn giao chỉ số E0 / W0
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={rawDto.handoverRecord.electricPhotoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group overflow-hidden rounded-md border border-border-subtle bg-canvas"
                >
                  <img
                    src={rawDto.handoverRecord.electricPhotoUrl}
                    alt="Ảnh công tơ điện đầu kỳ"
                    className="h-44 w-full object-cover transition group-hover:scale-[1.02]"
                  />
                  <div className="px-3 py-2 text-xs font-medium text-text-secondary">
                    Công tơ điện E0: {rawDto.handoverRecord.electricityE0} kWh
                  </div>
                </a>
                <a
                  href={rawDto.handoverRecord.waterPhotoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group overflow-hidden rounded-md border border-border-subtle bg-canvas"
                >
                  <img
                    src={rawDto.handoverRecord.waterPhotoUrl}
                    alt="Ảnh đồng hồ nước đầu kỳ"
                    className="h-44 w-full object-cover transition group-hover:scale-[1.02]"
                  />
                  <div className="px-3 py-2 text-xs font-medium text-text-secondary">
                    Đồng hồ nước W0: {rawDto.handoverRecord.waterW0} m³
                  </div>
                </a>
              </div>
            </section>
          )}

          {rawDto && rawDto.depositReceipts.length > 0 && (
            <section className="rounded-lg border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3">
              <h2 className="text-sm font-semibold text-text-primary">
                Lịch sử biên nhận tiền đặt cọc
              </h2>
              <ul className="divide-y divide-border-subtle text-xs">
                {rawDto.depositReceipts.map((receipt) => (
                  <li key={receipt.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-semibold text-text-primary">
                        {formatCurrency(Number(receipt.amount))}
                      </p>
                      <p className="text-text-muted">
                        Gửi lúc: {new Date(receipt.submittedAt).toLocaleString('vi-VN')}
                      </p>
                      {receipt.rejectionReason && (
                        <p className="text-danger font-medium">
                          Lý do từ chối: {receipt.rejectionReason}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`rounded-pill border px-2.5 py-0.5 text-[11px] font-semibold ${
                          receipt.status === 'CONFIRMED'
                            ? 'border-success-border bg-success-soft text-secondary-700'
                            : receipt.status === 'REJECTED'
                              ? 'border-danger-border bg-danger-soft text-danger'
                              : 'border-warning-border bg-warning-soft text-warning-text'
                        }`}
                      >
                        {getDepositReceiptStatusLabelVi(receipt.status)}
                      </span>
                      <a
                        href={receipt.proofUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-brand-500 hover:underline"
                      >
                        Xem ảnh chuyển khoản
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <ContractFinancialSummaryCard financials={data.financials} />

          {rawDto &&
            data.viewerRole === 'PRIMARY_TENANT' &&
            rawDto.status === 'AWAITING_DEPOSIT' && (
              <Link
                to={`${ROUTES.ROOM_DEPOSIT_PAYMENT.replace(':id', encodeURIComponent(rawDto.roomId))}?contractId=${encodeURIComponent(rawDto.id)}`}
                className="w-full h-11 rounded-sm bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold px-4 inline-flex items-center justify-center transition-colors"
              >
                Chuyển khoản &amp; nộp biên nhận cọc
              </Link>
            )}

          {rawDto &&
            (data.viewerRole === 'PRIMARY_TENANT' || data.viewerRole === 'CO_RESIDENT') && (
              <Link
                to={ROUTES.CONTRACT_CO_RESIDENTS_BY_ID.replace(':id', encodeURIComponent(rawDto.id))}
                className="w-full h-10 rounded-sm border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-600 text-sm font-semibold px-4 inline-flex items-center justify-center transition-colors"
              >
                Danh sách người ở cùng
              </Link>
            )}

          <ContractActionsCard
            contract={data}
            onRequestRenewal={handleRequestRenewal}
            onRequestTermination={handleRequestTermination}
            onConfirmContractInfo={handleConfirmContractInfo}
          />

          {rawDto &&
            data.viewerRole === 'PRIMARY_TENANT' &&
            (rawDto.status === 'DRAFT' ||
              rawDto.status === 'PENDING_TENANT_CONFIRMATION' ||
              rawDto.status === 'AWAITING_DEPOSIT') && (
              <section className="rounded-lg border border-danger-border bg-surface-card p-5 shadow-soft-xs space-y-3">
                <h2 className="text-sm font-semibold text-danger">Hủy giữ chỗ hợp đồng</h2>
                {!showCancelHoldForm ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCancelHoldForm(true)}
                    className="w-full border-danger-border text-danger hover:bg-danger-soft"
                  >
                    Yêu cầu hủy giữ chỗ
                  </Button>
                ) : (
                  <form onSubmit={handleSubmitCancelHold} className="space-y-3" noValidate>
                    <label
                      htmlFor="contract-cancel-hold-reason"
                      className="block text-xs font-medium text-text-secondary"
                    >
                      Lý do hủy giữ chỗ (10–500 ký tự)
                    </label>
                    <textarea
                      id="contract-cancel-hold-reason"
                      rows={3}
                      value={cancelReason}
                      onChange={(event) => {
                        setCancelReason(event.target.value);
                        if (cancelError) setCancelError(null);
                      }}
                      className="w-full rounded-sm border border-border-subtle bg-white px-3 py-2 text-xs text-text-primary focus:border-danger focus:outline-none"
                    />
                    {cancelError && (
                      <p role="alert" className="text-xs font-medium text-danger">
                        {cancelError}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={cancelHoldMutation.isPending}
                        onClick={() => {
                          setShowCancelHoldForm(false);
                          setCancelError(null);
                        }}
                      >
                        Quay lại
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={cancelHoldMutation.isPending}
                        className="bg-danger hover:bg-danger/90"
                      >
                        Xác nhận hủy
                      </Button>
                    </div>
                  </form>
                )}
              </section>
            )}
        </div>
      </div>
    </div>
  );
};

export default ContractDetailFeature;

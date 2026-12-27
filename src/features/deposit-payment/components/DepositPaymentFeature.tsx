import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import {
  useDepositReceipts,
  useSubmitDepositReceipt,
} from '@/features/contracts-deposits/hooks/useContractsDeposits';
import type { ContractDetailDTO, DepositReceiptDTO } from '@/features/contracts-deposits/types';
import {
  formatContractCode,
  getContractStatusLabelVi,
  getDepositReceiptStatusLabelVi,
  getDepositSubmissionState,
  resolveContractViewerRole,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { findActiveHoldContract } from '@/features/viewing-appointments/utils/pr3a1Mappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';
import { isoDateToDmy } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';

import { formatCurrency } from '@/utils';

import { DepositPaymentBreadcrumb } from './DepositPaymentBreadcrumb';
import { DepositReceiptUploadCard } from './DepositReceiptUploadCard';

export const DepositPaymentFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  const userId = user?.id ?? 'anonymous';
  const roomId = id?.trim() || '';
  const contractIdParam = searchParams.get('contractId')?.trim() || '';
  const hasExplicitContractId = Boolean(contractIdParam);
  const explicitContractIdValid = isValidUuid(contractIdParam);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [uploadResetSignal, setUploadResetSignal] = useState(0);
  const isTargetIdValid = hasExplicitContractId ? explicitContractIdValid : isValidUuid(roomId);

  const contractQuery = useQuery<ContractDetailDTO | null, Error>({
    queryKey: contractsDepositsKeys.depositPaymentTarget(userId, roomId, contractIdParam),
    queryFn: async ({ signal }) => {
      if (hasExplicitContractId) {
        if (!explicitContractIdValid) return null;
        return contractsDepositsApi.getDetail(contractIdParam, signal);
      }
      if (!isValidUuid(roomId)) return null;
      const allContracts = await fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ page, pageSize }, signal),
      );
      return findActiveHoldContract(allContracts, { roomId });
    },
    enabled:
      isAuthenticated &&
      (user?.role === 'tenant' || user?.role === 'landlord') &&
      Boolean(hasExplicitContractId ? explicitContractIdValid : isValidUuid(roomId)),
    staleTime: 30_000,
  });

  const resolvedContract = contractQuery.data ?? null;
  const contractId = resolvedContract?.id ?? '';

  const receiptsQuery = useDepositReceipts(contractId);
  const submitMutation = useSubmitDepositReceipt();

  const handleBackToRoom = () => {
    const targetRoomId = resolvedContract?.roomId || roomId;
    navigate(
      targetRoomId ? ROUTES.ROOM_DETAIL.replace(':id', encodeURIComponent(targetRoomId)) : ROUTES.ROOMS,
    );
  };

  if (contractQuery.isLoading) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải thông tin hợp đồng và tiền đặt cọc..." fullScreen />
      </div>
    );
  }

  if (contractQuery.isError || !resolvedContract) {
    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không tìm thấy hợp đồng đặt cọc phù hợp
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          {!isTargetIdValid
            ? 'Mã hợp đồng hoặc mã phòng trong đường dẫn không hợp lệ.'
            : contractQuery.error?.message ||
              'Phiên giữ chỗ không tồn tại, mã hợp đồng không hợp lệ hoặc bạn chưa có hợp đồng nào chờ nộp cọc.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {isTargetIdValid && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                void contractQuery.refetch();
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
            onClick={handleBackToRoom}
            className="w-full sm:w-auto"
          >
            Quay lại phòng trọ
          </Button>
        </div>
      </div>
    );
  }

  const receipts: DepositReceiptDTO[] =
    receiptsQuery.data?.items ??
    resolvedContract.depositReceipts.map((item) => ({
      ...item,
      contractId: resolvedContract.id,
    }));

  const viewerRole = resolveContractViewerRole(resolvedContract, user?.id, user?.role);
  const submissionState = getDepositSubmissionState(
    resolvedContract,
    receipts,
    new Date(),
    viewerRole,
  );
  const roomCode = resolvedContract.room?.roomCode ?? resolvedContract.roomId.slice(0, 8);
  const propertyName = resolvedContract.room?.property?.name ?? 'Khu trọ RentMate';

  const handleSubmitReceipt = (payload: { amount: string; proof: File }) => {
    setSubmitError(null);
    setSubmitSuccess(null);
    submitMutation.mutate(
      { contractId: resolvedContract.id, payload },
      {
        onSuccess: async () => {
          setUploadResetSignal((prev) => prev + 1);
          setSubmitSuccess(
            'Đã gửi biên nhận tiền đặt cọc. Chủ trọ sẽ kiểm tra và xác nhận trong thời hạn giữ chỗ.',
          );
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: contractsDepositsKeys.detail(userId, resolvedContract.id),
            }),
            queryClient.invalidateQueries({
              queryKey: contractsDepositsKeys.lists(userId),
            }),
            queryClient.invalidateQueries({ queryKey: contractKeys.all }),
          ]);
        },
        onError: (err) => {
          setSubmitError(err.message || 'Không thể tải lên biên nhận tiền cọc. Vui lòng thử lại.');
        },
      },
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <DepositPaymentBreadcrumb
        roomId={resolvedContract.roomId}
        buildingName={propertyName}
        roomTitle={`Phòng ${roomCode}`}
        contractId={resolvedContract.id}
      />

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-heading font-bold text-text-primary tracking-tight">
          Thanh toán &amp; xác nhận tiền đặt cọc
        </h1>
        <p className="text-sm text-text-muted">
          Tải lên ảnh biên nhận chuyển khoản ngân hàng để chủ trọ đối soát thủ công trên hệ thống.
        </p>
      </div>

      {submitSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-success-border bg-success-soft px-4 py-3 text-xs sm:text-sm font-medium text-secondary-700"
        >
          {submitSuccess}
        </div>
      )}

      {receiptsQuery.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning-border bg-warning-soft px-4 py-3 text-xs font-medium text-warning-text"
        >
          <span>Không thể làm mới lịch sử biên nhận. Đang hiển thị dữ liệu theo hợp đồng.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void receiptsQuery.refetch();
            }}
          >
            Thử lại
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <DepositReceiptUploadCard
            depositSnapshot={Number(resolvedContract.depositSnapshot)}
            submissionState={submissionState}
            isSubmitting={submitMutation.isPending}
            serverError={submitError}
            resetSignal={uploadResetSignal}
            onSubmit={handleSubmitReceipt}
          />

          <section className="rounded-xl border border-border-subtle bg-surface-card p-5 sm:p-6 shadow-soft-xs space-y-3">
            <h2 className="font-heading text-base font-bold text-text-primary">
              Lịch sử biên nhận đã gửi
            </h2>
            {receipts.length === 0 ? (
              <p className="text-xs sm:text-sm text-text-muted">
                Chưa có biên nhận chuyển khoản nào được tải lên cho hợp đồng này.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle text-xs sm:text-sm">
                {receipts.map((receipt) => (
                  <li
                    key={receipt.id}
                    className="py-3 flex flex-wrap items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-text-primary tabular-nums">
                        {formatCurrency(Number(receipt.amount))}
                      </p>
                      <p className="text-xs text-text-muted">
                        Nộp lúc: {new Date(receipt.submittedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
                      </p>
                      {receipt.confirmedAt && (
                        <p className="text-xs text-text-muted">
                          Xử lý lúc: {new Date(receipt.confirmedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
                        </p>
                      )}
                      {receipt.rejectionReason && (
                        <p className="text-xs font-medium text-danger">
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
                        className="text-xs font-semibold text-brand-500 hover:underline"
                      >
                        Xem ảnh biên nhận
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 rounded-xl border border-border-subtle bg-surface-card p-5 sm:p-6 shadow-soft-xs space-y-4">
          <div className="space-y-1 border-b border-border-subtle pb-3">
            <span className="inline-flex rounded-pill bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600">
              {getContractStatusLabelVi(resolvedContract.status)}
            </span>
            <h2 className="font-heading text-lg font-bold text-text-primary">
              Phòng {roomCode}
            </h2>
            <p className="text-xs text-text-muted">{propertyName}</p>
          </div>

          <dl className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-text-muted">Mã hợp đồng</dt>
              <dd className="font-semibold text-text-primary">
                {formatContractCode(resolvedContract.id)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-text-muted">Tiền thuê / tháng</dt>
              <dd className="font-semibold text-text-primary tabular-nums">
                {formatCurrency(Number(resolvedContract.rentSnapshot))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-text-muted">Tiền đặt cọc đã chốt</dt>
              <dd className="font-heading text-base font-bold text-brand-600 tabular-nums">
                {formatCurrency(Number(resolvedContract.depositSnapshot))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-text-muted">Hạn nộp cọc</dt>
              <dd className="font-semibold text-warning-text text-right">
                {resolvedContract.depositDeadlineAt
                  ? new Date(resolvedContract.depositDeadlineAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
                  : 'Chưa xác định'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-text-muted">Thời hạn thuê</dt>
              <dd className="font-medium text-text-primary tabular-nums">
                {isoDateToDmy(resolvedContract.startDate)} → {isoDateToDmy(resolvedContract.endDate)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 border-t border-border-subtle pt-4">
            <Link
              to={ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(resolvedContract.id))}
              className="h-10 rounded-sm border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-600 text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-colors"
            >
              Xem chi tiết hợp đồng
            </Link>
            <Button type="button" variant="outline" size="sm" onClick={handleBackToRoom}>
              Quay lại bài đăng phòng
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DepositPaymentFeature;

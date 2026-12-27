import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { useAcceptContractTerms } from '@/features/contracts-deposits/hooks/useContractsDeposits';
import { isoDateToDmy } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { rentalRequestsApi } from '@/features/rental-requests/api/rentalRequestsApi';
import { rentalRequestKeys } from '@/features/rental-requests/hooks/rentalRequestKeys';
import { findActiveHoldContract } from '@/features/viewing-appointments/utils/pr3a1Mappers';
import { useAuth } from '@/hooks/useAuth';
import { formatVnd } from '@/lib/format';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';

const CONTRACT_STATUS_LABELS: Readonly<Record<string, string>> = {
  DRAFT: 'Hợp đồng nháp',
  PENDING_TENANT_CONFIRMATION: 'Chờ bạn xác nhận điều khoản',
  AWAITING_DEPOSIT: 'Chờ nộp tiền đặt cọc',
  DEPOSIT_CONFIRMED: 'Đã xác nhận tiền cọc',
  ACTIVE: 'Đang có hiệu lực',
  RENEWED: 'Đã gia hạn',
  LIQUIDATING: 'Đang thanh lý',
  TERMINATED: 'Đã chấm dứt',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Đã hết hạn',
};

export const BookingConfirmationFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const roomId = id?.trim() ?? '';
  const contractIdParam = searchParams.get('contractId')?.trim() ?? '';
  const hasExplicitContractId = Boolean(contractIdParam);
  const isExplicitContractUuid = !hasExplicitContractId || isValidUuid(contractIdParam);

  const explicitContractQuery = useQuery<ContractDetailDTO, Error>({
    queryKey: contractsDepositsKeys.detail(userId, contractIdParam),
    queryFn: ({ signal }) => contractsDepositsApi.getDetail(contractIdParam, signal),
    enabled: Boolean(user?.id && hasExplicitContractId && isExplicitContractUuid),
    staleTime: 15_000,
    retry: false,
  });

  const allContractsQuery = useQuery<ContractDetailDTO[], Error>({
    queryKey: contractsDepositsKeys.allHolds(userId, roomId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id && !hasExplicitContractId),
    staleTime: 15_000,
  });

  const requestsQuery = useQuery({
    queryKey: rentalRequestKeys.byRoom(userId, roomId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        rentalRequestsApi.list(
          { ...(isValidUuid(roomId) ? { roomId } : {}), page, pageSize },
          signal,
        ),
      ),
    enabled: Boolean(user?.id && !hasExplicitContractId && isValidUuid(roomId)),
    staleTime: 15_000,
  });

  const acceptMutation = useAcceptContractTerms();

  if (!isExplicitContractUuid) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs">
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold font-heading text-text-primary">
          Mã hợp đồng không hợp lệ
        </h2>
        <p className="text-xs text-text-muted">
          Liên kết xác nhận đặt phòng chứa mã hợp đồng không hợp lệ.
        </p>
        <Button type="button" size="sm" onClick={() => navigate(ROUTES.CONTRACTS)}>
          Danh sách hợp đồng
        </Button>
      </div>
    );
  }

  const isLoading = hasExplicitContractId
    ? explicitContractQuery.isPending
    : allContractsQuery.isPending || requestsQuery.isPending;

  if (isLoading) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang đồng bộ trạng thái giữ chỗ và hợp đồng..." fullScreen />
      </div>
    );
  }

  const activeError = hasExplicitContractId
    ? explicitContractQuery.error
    : allContractsQuery.error ?? requestsQuery.error;

  if (activeError) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs">
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold font-heading text-text-primary">
          Không thể tải thông tin xác nhận đặt phòng
        </h2>
        <p className="text-xs text-text-muted">{activeError.message}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              if (hasExplicitContractId) {
                void explicitContractQuery.refetch();
              } else {
                void allContractsQuery.refetch();
                void requestsQuery.refetch();
              }
            }}
          >
            Thử tải lại
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => navigate(ROUTES.CONTRACTS)}>
            Danh sách hợp đồng
          </Button>
        </div>
      </div>
    );
  }

  const holdContract = hasExplicitContractId
    ? (explicitContractQuery.data ?? null)
    : findActiveHoldContract(allContractsQuery.data ?? [], { roomId: roomId || null });

  const roomRequests = (requestsQuery.data ?? []).filter((item) => item.roomId === roomId);
  const roomRequest =
    roomRequests.find((item) => item.status === 'PENDING') ??
    [...roomRequests].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];

  if (!holdContract) {
    return (
      <div className="max-w-lg mx-auto my-12 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs">
        <h1 className="font-heading text-lg font-bold text-text-primary">
          {roomRequest?.status === 'PENDING'
            ? 'Yêu cầu thuê đang chờ chủ trọ duyệt'
            : roomRequest?.status === 'REJECTED'
              ? 'Yêu cầu thuê đã bị từ chối'
              : 'Chưa có hợp đồng giữ chỗ cho phòng này'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted">
          {roomRequest?.status === 'PENDING'
            ? 'Sau khi chủ trọ duyệt yêu cầu, hợp đồng nháp sẽ được tạo tự động để bạn xác nhận điều khoản và nộp tiền cọc.'
            : roomRequest?.status === 'REJECTED'
              ? roomRequest.rejectionReason || 'Chủ trọ đã từ chối yêu cầu thuê này.'
              : 'Hãy gửi yêu cầu thuê phòng trước khi thực hiện bước xác nhận và đặt cọc.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {roomId && (
            <Button
              type="button"
              size="sm"
              onClick={() => navigate(ROUTES.ROOM_DETAIL.replace(':id', roomId))}
            >
              Xem lại phòng
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => navigate(ROUTES.CONTRACTS)}>
            Danh sách hợp đồng
          </Button>
        </div>
      </div>
    );
  }

  const depositUrl = `${ROUTES.ROOM_DEPOSIT_PAYMENT.replace(':id', holdContract.roomId)}?contractId=${encodeURIComponent(holdContract.id)}`;
  const confirmUrl = ROUTES.CONTRACT_CONFIRMATION_BY_ID.replace(':id', encodeURIComponent(holdContract.id));
  const detailUrl = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(holdContract.id));
  const isHoldStage = ['DRAFT', 'PENDING_TENANT_CONFIRMATION', 'AWAITING_DEPOSIT'].includes(
    holdContract.status,
  );

  const isZeroDeposit = Number(holdContract.depositSnapshot) === 0;
  const handleAcceptNow = () => {
    setErrorMessage(null);
    acceptMutation.mutate(holdContract.id, {
      onSuccess: async (updated) => {
        await queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) });
        navigate(isZeroDeposit || updated?.status === 'DEPOSIT_CONFIRMED' ? detailUrl : depositUrl);
      },
      onError: (err) => {
        setErrorMessage(err.message);
      },
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          {isHoldStage
            ? 'Xác nhận giữ chỗ & chuyển bước đặt cọc'
            : 'Trạng thái hợp đồng phòng trọ'}
        </h1>
        <p className="text-sm text-text-muted">
          Dữ liệu đồng bộ trực tiếp từ hợp đồng giữ chỗ trên hệ thống RentMate.
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger">
          {errorMessage}
        </div>
      )}

      <section className="rounded-xl border border-border-subtle bg-surface-card p-6 shadow-soft-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-text-muted">Phòng / Khu trọ</p>
            <h2 className="font-heading text-lg font-bold text-text-primary">
              {holdContract.room?.roomCode ?? holdContract.roomId.slice(0, 8)} —{' '}
              {holdContract.room?.property.name ?? 'Khu trọ RentMate'}
            </h2>
          </div>
          <span className="rounded-pill border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
            {CONTRACT_STATUS_LABELS[holdContract.status] ?? holdContract.status}
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-border-subtle pt-4">
          <div>
            <dt className="text-text-muted">Thời hạn thuê</dt>
            <dd className="font-semibold text-text-primary tabular-nums">
              {isoDateToDmy(holdContract.startDate)} → {isoDateToDmy(holdContract.endDate)}
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">Tiền thuê / tháng</dt>
            <dd className="font-semibold text-text-primary">{formatVnd(holdContract.rentSnapshot)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Tiền đặt cọc</dt>
            <dd className="font-semibold text-brand-600">{formatVnd(holdContract.depositSnapshot)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Hạn giữ chỗ / đóng cọc</dt>
            <dd className="font-semibold text-text-primary">
              {holdContract.depositDeadlineAt
                ? new Date(holdContract.depositDeadlineAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
                : holdContract.holdExpiresAt
                  ? new Date(holdContract.holdExpiresAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
                  : 'Chưa xác định'}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 pt-2">
          {holdContract.status === 'PENDING_TENANT_CONFIRMATION' && (
            <>
              <Button type="button" size="sm" onClick={() => navigate(confirmUrl)}>
                Xem &amp; xác nhận điều khoản chi tiết
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={acceptMutation.isPending}
                onClick={handleAcceptNow}
              >
                {isZeroDeposit ? 'Đồng ý ngay' : 'Đồng ý ngay & nộp cọc'}
              </Button>
            </>
          )}
          {holdContract.status === 'AWAITING_DEPOSIT' && !isZeroDeposit && (
            <Button type="button" size="sm" onClick={() => navigate(depositUrl)}>
              Đi tới nộp biên nhận tiền cọc
            </Button>
          )}
          {holdContract.status === 'AWAITING_DEPOSIT' && isZeroDeposit && (
            <p className="w-full rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              Hợp đồng không yêu cầu đặt cọc — bạn có thể xem chi tiết hợp đồng và chờ chủ trọ bàn giao.
            </p>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => navigate(detailUrl)}>
            Xem chi tiết hợp đồng
          </Button>
        </div>
      </section>
    </div>
  );
};

export default BookingConfirmationFeature;

import React from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { isoDateToDmy } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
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

const RECEIPT_STATUS_LABELS: Readonly<Record<string, string>> = {
  PENDING: 'Chờ duyệt',
  CONFIRMED: 'Đã xác nhận',
  REJECTED: 'Bị từ chối',
};

export const BookingDetailFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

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
    queryKey: contractsDepositsKeys.allBookingDetail(userId, roomId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id && !hasExplicitContractId),
    staleTime: 15_000,
  });

  const holdContract = hasExplicitContractId
    ? (explicitContractQuery.data ?? null)
    : findActiveHoldContract(allContractsQuery.data ?? [], { roomId: roomId || null });

  const receiptsQuery = useQuery({
    queryKey: contractsDepositsKeys.receipts(userId, holdContract?.id ?? ''),
    queryFn: ({ signal }) =>
      contractsDepositsApi.listDepositReceipts(holdContract!.id, signal),
    enabled: Boolean(user?.id && holdContract?.id),
    staleTime: 15_000,
  });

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
          Liên kết chi tiết giữ chỗ chứa mã hợp đồng không hợp lệ.
        </p>
        <Button type="button" size="sm" onClick={() => navigate(ROUTES.CONTRACTS)}>
          Danh sách hợp đồng
        </Button>
      </div>
    );
  }

  if (hasExplicitContractId ? explicitContractQuery.isPending : allContractsQuery.isPending) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải chi tiết giữ chỗ..." fullScreen />
      </div>
    );
  }

  const activeError = hasExplicitContractId
    ? explicitContractQuery.error
    : allContractsQuery.error;

  if (activeError) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs">
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold font-heading text-text-primary">
          Không thể tải chi tiết đặt phòng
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

  if (!holdContract) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs">
        <h2 className="text-base font-bold font-heading text-text-primary">
          Không tìm thấy hợp đồng giữ chỗ
        </h2>
        <p className="text-xs text-text-muted">
          Hiện chưa có hợp đồng giữ chỗ đang hoạt động cho phòng này.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {roomId && (
            <Button
              type="button"
              size="sm"
              onClick={() => navigate(ROUTES.ROOM_DETAIL.replace(':id', roomId))}
            >
              Quay lại phòng
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => navigate(ROUTES.CONTRACTS)}>
            Danh sách hợp đồng
          </Button>
        </div>
      </div>
    );
  }

  const receipts = receiptsQuery.data?.items ?? [];
  const depositUrl = `${ROUTES.ROOM_DEPOSIT_PAYMENT.replace(':id', holdContract.roomId)}?contractId=${encodeURIComponent(holdContract.id)}`;
  const detailUrl = ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(holdContract.id));
  const confirmUrl = ROUTES.CONTRACT_CONFIRMATION_BY_ID.replace(':id', encodeURIComponent(holdContract.id));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Chi tiết giữ chỗ &amp; trạng thái cọc
          </h1>
          <p className="text-sm text-text-muted">
            {holdContract.room?.roomCode ?? holdContract.roomId.slice(0, 8)} —{' '}
            {holdContract.room?.property.name ?? 'Khu trọ RentMate'}
          </p>
        </div>
        <span className="rounded-pill border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
          {CONTRACT_STATUS_LABELS[holdContract.status] ?? holdContract.status}
        </span>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-2 text-xs">
          <h2 className="font-heading text-sm font-bold text-text-primary">Thông tin giữ chỗ</h2>
          <p>Giá thuê: <strong>{formatVnd(holdContract.rentSnapshot)}/tháng</strong></p>
          <p>Tiền cọc: <strong className="text-brand-600">{formatVnd(holdContract.depositSnapshot)}</strong></p>
          <p>Thời hạn: <strong className="tabular-nums">{isoDateToDmy(holdContract.startDate)} → {isoDateToDmy(holdContract.endDate)}</strong></p>
          <p>
            Hạn giữ chỗ:{' '}
            <strong>
              {holdContract.holdExpiresAt
                ? new Date(holdContract.holdExpiresAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
                : '—'}
            </strong>
          </p>
          <p>
            Hạn đóng cọc:{' '}
            <strong>
              {holdContract.depositDeadlineAt
                ? new Date(holdContract.depositDeadlineAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
                : '—'}
            </strong>
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3 text-xs">
          <h2 className="font-heading text-sm font-bold text-text-primary">Lịch sử biên nhận cọc</h2>
          {receiptsQuery.isPending ? (
            <p className="text-text-muted">Đang tải lịch sử biên nhận...</p>
          ) : receiptsQuery.isError ? (
            <div className="space-y-2">
              <p className="text-danger">{receiptsQuery.error.message}</p>
              <Button type="button" size="sm" variant="outline" onClick={() => void receiptsQuery.refetch()}>
                Thử lại
              </Button>
            </div>
          ) : receipts.length === 0 ? (
            <p className="text-text-muted">Chưa có biên nhận đặt cọc nào được nộp.</p>
          ) : (
            <ul className="space-y-2">
              {receipts.map((receipt) => (
                <li
                  key={receipt.id}
                  className="rounded-lg border border-border-subtle bg-canvas p-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong>{formatVnd(Number(receipt.amount))}</strong>
                    <span className="font-semibold text-brand-600">
                      {RECEIPT_STATUS_LABELS[receipt.status] ?? receipt.status}
                    </span>
                  </div>
                  <p className="text-text-muted">
                    {new Date(receipt.submittedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
                  </p>
                  {receipt.rejectionReason && (
                    <p className="text-danger">Lý do từ chối: {receipt.rejectionReason}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        {holdContract.status === 'PENDING_TENANT_CONFIRMATION' && (
          <Button type="button" size="sm" onClick={() => navigate(confirmUrl)}>
            Xác nhận điều khoản hợp đồng
          </Button>
        )}
        {holdContract.status === 'AWAITING_DEPOSIT' && Number(holdContract.depositSnapshot) > 0 && (
          <Button type="button" size="sm" onClick={() => navigate(depositUrl)}>
            Nộp biên nhận tiền cọc
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={() => navigate(detailUrl)}>
          Xem chi tiết hợp đồng
        </Button>
      </div>
    </div>
  );
};

export default BookingDetailFeature;

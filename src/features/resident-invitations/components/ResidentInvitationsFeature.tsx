import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, MailOpen, RefreshCw, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { useToast } from '@/components/ui/ToastProvider';
import { contractResidentsApi } from '@/features/contract-residents/api/contractResidentsApi';
import { contractResidentKeys } from '@/features/contract-residents/hooks/contractResidentKeys';
import type { ResidentInvitationStatus } from '@/features/contract-residents/types';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

const STATUS_TABS: ReadonlyArray<{ key: 'ALL' | ResidentInvitationStatus; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Đang chờ' },
  { key: 'ACCEPTED', label: 'Đã chấp nhận' },
  { key: 'REJECTED', label: 'Đã từ chối' },
  { key: 'EXPIRED', label: 'Hết hạn' },
  { key: 'CANCELLED', label: 'Đã thu hồi' },
];

function getInvitationStatusLabelVi(status: ResidentInvitationStatus): string {
  switch (status) {
    case 'PENDING':
      return 'Chờ phản hồi (72h)';
    case 'ACCEPTED':
      return 'Đã chấp nhận';
    case 'REJECTED':
      return 'Đã từ chối';
    case 'EXPIRED':
      return 'Đã hết hạn';
    case 'CANCELLED':
      return 'Đã thu hồi';
    default:
      return status;
  }
}

function getInvitationBadgeClass(status: ResidentInvitationStatus): string {
  switch (status) {
    case 'ACCEPTED':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'PENDING':
      return 'border-amber-200 bg-amber-50 text-amber-800';
    case 'REJECTED':
    case 'EXPIRED':
    case 'CANCELLED':
    default:
      return 'border-slate-200 bg-slate-100 text-slate-600';
  }
}

export const ResidentInvitationsFeature: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<'ALL' | ResidentInvitationStatus>('ALL');
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');
  const [acceptedContractId, setAcceptedContractId] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: contractResidentKeys.invitationList(userId, {
      ...(statusFilter === 'ALL' ? {} : { status: statusFilter }),
      page,
      limit: 20,
    }),
    queryFn: ({ signal }) =>
      contractResidentsApi.listMyInvitations(
        {
          ...(statusFilter === 'ALL' ? {} : { status: statusFilter }),
          page,
          limit: 20,
        },
        signal,
      ),
    staleTime: 15_000,
  });

  const acceptMutation = useMutation({
    mutationFn: (invitationId: string) => contractResidentsApi.acceptInvitation(invitationId),
    onSuccess: async (res) => {
      setActionError('');
      setAcceptedContractId(res.contractId);
      toast.success('Bạn đã chấp nhận lời mời ở cùng và được ghi nhận vào hợp đồng thuê phòng.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: contractResidentKeys.user(userId) }),
        queryClient.invalidateQueries({ queryKey: contractKeys.all }),
      ]);
    },
    onError: (err: Error) => {
      setActionError(err.message || 'Không thể chấp nhận lời mời ở cùng.');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (invitationId: string) => contractResidentsApi.rejectInvitation(invitationId),
    onSuccess: async () => {
      setActionError('');
      toast.success('Bạn đã từ chối lời mời ở cùng.');
      await queryClient.invalidateQueries({ queryKey: contractResidentKeys.user(userId) });
    },
    onError: (err: Error) => {
      setActionError(err.message || 'Không thể từ chối lời mời ở cùng.');
    },
  });

  const isPending = acceptMutation.isPending || rejectMutation.isPending;
  const items = listQuery.data?.items ?? [];
  const totalPages = Math.max(1, listQuery.data?.totalPages ?? 1);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to={ROUTES.CONTRACTS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Quay lại danh sách hợp đồng
          </Link>
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Lời mời ở cùng phòng trọ
          </h1>
          <p className="text-xs text-text-muted">
            Chấp nhận lời mời trong vòng 72 giờ để được thêm vào danh sách cư trú và khai báo tạm trú.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={listQuery.isFetching}
          onClick={() => void listQuery.refetch()}
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Làm mới
        </Button>
      </div>

      {acceptedContractId && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <span>Bạn đã được ghi nhận vào hợp đồng thuê phòng.</span>
          <Link
            to={ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(acceptedContractId))}
            className="font-bold text-emerald-900 underline"
          >
            Xem hợp đồng vừa tham gia
          </Link>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft-xs">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'bg-slate-50 text-text-secondary hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {listQuery.isLoading && !listQuery.data ? (
        <Loading message="Đang tải hộp thư lời mời ở cùng..." />
      ) : listQuery.isError && !listQuery.data ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-white p-6 text-center text-xs text-rose-700 space-y-3"
        >
          <p>{listQuery.error?.message || 'Không thể tải danh sách lời mời ở cùng.'}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center space-y-2 shadow-soft-xs">
          <MailOpen className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="font-heading text-sm font-bold text-text-primary">
            Chưa có lời mời ở cùng nào
          </p>
          <p className="text-xs text-text-muted">
            Khi chủ trọ hoặc người thuê chính gửi lời mời bằng email/SĐT của bạn, lời mời sẽ hiển thị tại đây.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((inv) => {
            const isExpired =
              inv.status === 'PENDING' && Date.parse(inv.expiresAt) <= Date.now();
            const canAct = inv.status === 'PENDING' && !isExpired;

            return (
              <li
                key={inv.invitationId}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft-xs flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-semibold text-brand-600">
                      Phòng {inv.room.roomCode}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getInvitationBadgeClass(inv.status)}`}
                    >
                      {isExpired ? 'Đã hết hạn' : getInvitationStatusLabelVi(inv.status)}
                    </span>
                  </div>
                  <h2 className="font-heading text-base font-bold text-text-primary">
                    {inv.room.property.name}
                  </h2>
                  <p className="text-text-secondary">{inv.room.property.address}</p>
                  <p className="text-text-muted">
                    Người mời: <strong className="text-text-primary">{inv.invitedBy.fullName}</strong>{' '}
                    • Hạn phản hồi: {new Date(inv.expiresAt).toLocaleString('vi-VN')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {inv.status === 'ACCEPTED' && (
                    <Link
                      to={ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(inv.contractId))}
                      className="inline-flex h-9 items-center rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-semibold text-brand-600 hover:bg-indigo-100"
                    >
                      Xem hợp đồng
                    </Link>
                  )}
                  {canAct && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        isLoading={
                          rejectMutation.isPending &&
                          rejectMutation.variables === inv.invitationId
                        }
                        onClick={() => rejectMutation.mutate(inv.invitationId)}
                        className="border-rose-200 text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                        Từ chối
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={isPending}
                        isLoading={
                          acceptMutation.isPending &&
                          acceptMutation.variables === inv.invitationId
                        }
                        onClick={() => acceptMutation.mutate(inv.invitationId)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                        Chấp nhận ở cùng
                      </Button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Trang trước
          </Button>
          <span className="text-xs font-semibold text-text-secondary tabular-nums">
            Trang {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Trang sau
          </Button>
        </div>
      )}
    </div>
  );
};

export default ResidentInvitationsFeature;

import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, UserMinus, UserPlus, X } from 'lucide-react';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';
import { coResidentDetailKeys } from '@/features/co-resident-detail/hooks/coResidentDetailKeys';
import { contractResidentsApi } from '@/features/contract-residents/api/contractResidentsApi';
import { contractResidentKeys } from '@/features/contract-residents/hooks/contractResidentKeys';
import { validateResidentIdentifier } from '@/features/contract-residents/utils/validation';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import { useContractCoResidents } from '../hooks';
import { CoResidentsBreadcrumbHeader } from './CoResidentsBreadcrumbHeader';
import { CoResidentsListSection } from './CoResidentsListSection';
import { CoResidentsRoomSummaryCard } from './CoResidentsRoomSummaryCard';

export const CoResidentsFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const contractId = id?.trim() || '';
  const {
    data: liveData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useContractCoResidents(contractId);

  const [identifier, setIdentifier] = useState('');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  const invalidateResidents = async (targetContractId: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: contractResidentKeys.contract(userId, targetContractId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, targetContractId) }),
    ]);
  };

  const inviteMutation = useMutation({
    mutationFn: () => contractResidentsApi.inviteResident(contractId, { identifier }),
    onSuccess: async (res) => {
      await invalidateResidents(contractId);
      setIdentifier('');
      setActionError('');
      setNotice(
        `Đã gửi lời mời ở cùng tới ${res.invitedUser.fullName}. Lời mời có hiệu lực trong 72 giờ (chờ người được mời xác nhận).`,
      );
    },
    onError: (err: Error) => {
      setNotice('');
      setActionError(err.message || 'Không thể gửi lời mời ở cùng.');
    },
  });

  const cancelInvitationMutation = useMutation({
    mutationFn: (invitationId: string) => contractResidentsApi.cancelInvitation(invitationId),
    onSuccess: async () => {
      await invalidateResidents(contractId);
      setActionError('');
      setNotice('Đã thu hồi lời mời ở cùng.');
    },
    onError: (err: Error) => {
      setNotice('');
      setActionError(err.message || 'Không thể thu hồi lời mời ở cùng.');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (targetUserId: string) =>
      contractResidentsApi.removeResident(contractId, targetUserId),
    onSuccess: async (_res, targetUserId) => {
      setActionError('');
      setConfirmRemoveId(null);
      if (targetUserId === user?.id) {
        // Avoid refetching the contract we just left (which immediately returns 404).
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: contractKeys.all }),
          queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
          queryClient.invalidateQueries({ queryKey: coResidentDetailKeys.all }),
        ]);
        navigate(ROUTES.CONTRACTS, { replace: true });
        return;
      }
      await Promise.all([
        invalidateResidents(contractId),
        queryClient.invalidateQueries({
          queryKey: coResidentDetailKeys.detail(contractId, targetUserId),
        }),
        queryClient.invalidateQueries({ queryKey: contractKeys.all }),
      ]);
      setNotice('Đã gỡ người ở cùng khỏi danh sách cư trú của hợp đồng.');
    },
    onError: (err: Error) => {
      setNotice('');
      setActionError(err.message || 'Không thể gỡ người ở cùng.');
    },
  });

  const data = liveData?.overview;
  const raw = liveData?.raw;
  const isActionPending =
    inviteMutation.isPending || cancelInvitationMutation.isPending || removeMutation.isPending;

  const handleNavigateBack = () => {
    const targetContractId = data?.contractId || contractId;
    navigate(
      targetContractId
        ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(targetContractId))
        : ROUTES.CONTRACTS,
    );
  };

  const handleInviteSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isActionPending) return;
    const validationErr = validateResidentIdentifier(identifier);
    if (validationErr) {
      setActionError(validationErr);
      return;
    }
    setActionError('');
    inviteMutation.mutate();
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải danh sách người ở cùng..." fullScreen />
      </div>
    );
  }

  if (!data || !raw) {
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
          {error?.message ||
            'Hợp đồng này không tồn tại, bạn không thuộc danh sách cư trú hợp lệ hoặc kết nối máy chủ tạm thời gián đoạn.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => void refetch()}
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
  const canManageResidents =
    data.viewerRole === 'PRIMARY_TENANT' || data.viewerRole === 'LANDLORD';
  const canInvite =
    canManageResidents && raw.contractStatus === 'ACTIVE' && raw.remainingSlots > 0;
  const pendingInvitations = raw.pendingInvitations ?? [];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 pt-2 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CoResidentsBreadcrumbHeader contractId={resolvedContractId} />
        {user?.role === 'tenant' && (
          <Link
            to={ROUTES.RESIDENT_INVITATIONS}
            className="inline-flex h-9 items-center rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 text-xs font-semibold text-brand-600 hover:bg-indigo-100 whitespace-nowrap"
          >
            Hộp thư lời mời ở cùng
          </Link>
        )}
      </div>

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
            onClick={() => void refetch()}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setNotice('')}
            className="p-1 hover:bg-emerald-100 rounded cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
        >
          <span>{actionError}</span>
          <button
            type="button"
            aria-label="Đóng cảnh báo"
            onClick={() => setActionError('')}
            className="p-1 hover:bg-rose-100 rounded cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <CoResidentsRoomSummaryCard
        contractId={resolvedContractId}
        contractCode={data.contractCode}
        primaryTenantName={resolvedPrimaryTenantName}
        room={data.room}
        coResidentCount={data.coResidents.length}
      />

      {canManageResidents && (
        <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Mời người ở cùng mới
              </h2>
              <p className="text-xs text-text-muted">
                Còn trống {raw.remainingSlots}/{raw.maxOccupants} chỗ. Người được mời cần xác nhận trong vòng 72 giờ.
              </p>
            </div>
          </div>

          {raw.contractStatus !== 'ACTIVE' ? (
            <p className="text-xs text-amber-700">
              Chỉ có thể gửi lời mời ở cùng khi hợp đồng đang ở trạng thái ACTIVE.
            </p>
          ) : raw.remainingSlots <= 0 ? (
            <p className="text-xs text-amber-700">
              Phòng đã đạt số lượng người ở tối đa ({raw.maxOccupants} người).
            </p>
          ) : (
            <form
              onSubmit={handleInviteSubmit}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
              noValidate
            >
              <input
                type="text"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Nhập email hoặc SĐT tài khoản RentMate (ví dụ: 0912345678)"
                aria-label="Email hoặc số điện thoại người được mời"
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={inviteMutation.isPending}
                disabled={!canInvite || isActionPending}
                className="h-10 whitespace-nowrap"
              >
                <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Gửi lời mời (72h)
              </Button>
            </form>
          )}

          {pendingInvitations.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-bold text-text-secondary">
                Lời mời đang chờ xác nhận ({pendingInvitations.length})
              </h3>
              <ul className="space-y-2">
                {pendingInvitations.map((inv) => (
                  <li
                    key={inv.invitationId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <strong className="text-text-primary">{inv.invitedUser.fullName}</strong>
                      <span className="ml-2 text-text-muted">
                        Hạn: {new Date(inv.expiresAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isActionPending}
                      isLoading={
                        cancelInvitationMutation.isPending &&
                        cancelInvitationMutation.variables === inv.invitationId
                      }
                      onClick={() => cancelInvitationMutation.mutate(inv.invitationId)}
                      className="border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Thu hồi
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <CoResidentsListSection contractId={resolvedContractId} coResidents={data.coResidents} />

      {data.coResidents.length > 0 && (canManageResidents || data.viewerRole === 'CO_RESIDENT') && (
        <section className="rounded-xl border border-border-subtle bg-surface-card p-4 shadow-soft-xs space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
            Quản lý lưu trú thành viên
          </h3>
          <ul className="divide-y divide-slate-100 text-xs">
            {data.coResidents
              .filter((member) => canManageResidents || member.id === user?.id)
              .map((member) => (
                <li
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span className="font-semibold text-text-primary">{member.fullName}</span>
                  {confirmRemoveId === member.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-rose-700 font-medium">
                        {member.id === user?.id
                          ? 'Xác nhận rời hợp đồng?'
                          : `Xác nhận gỡ ${member.fullName}?`}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isActionPending}
                        onClick={() => setConfirmRemoveId(null)}
                      >
                        Hủy
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={isActionPending}
                        isLoading={removeMutation.isPending && removeMutation.variables === member.id}
                        onClick={() => removeMutation.mutate(member.id)}
                        className="bg-rose-600 hover:bg-rose-700"
                      >
                        Xác nhận
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isActionPending}
                      onClick={() => setConfirmRemoveId(member.id)}
                      className="border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <UserMinus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      {member.id === user?.id ? 'Rời khỏi phòng' : 'Gỡ khỏi phòng'}
                    </Button>
                  )}
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default CoResidentsFeature;

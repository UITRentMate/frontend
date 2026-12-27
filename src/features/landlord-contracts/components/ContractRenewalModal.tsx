import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, RefreshCw, X, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { Modal } from '@/components/ui/Modal';
import { contractRenewalsApi } from '@/features/contract-renewals/api/contractRenewalsApi';
import { contractRenewalKeys } from '@/features/contract-renewals/hooks/contractRenewalKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  getRenewalActionState,
  getRenewalStatusLabelVi,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrency } from '@/utils';
import { formatVndInput, parseVndInput, sanitizeVndDigits } from '@/utils/formatCurrency';

import type { ContractRenewalModalLiveProps } from '../types';

export const ContractRenewalModal: React.FC<ContractRenewalModalLiveProps> = ({
  contract,
  onClose,
  onSuccessNotice,
  onOpenContractDetail,
}) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [proposedEndDate, setProposedEndDate] = useState('');
  const [proposedRentInput, setProposedRentInput] = useState('');
  const [note, setNote] = useState('');
  const [responseNote, setResponseNote] = useState('');
  const [localError, setLocalError] = useState('');

  const renewalsQuery = useQuery({
    queryKey: contractRenewalKeys.list(userId, contract?.id ?? ''),
    queryFn: ({ signal }) => contractRenewalsApi.list(contract!.id, signal),
    enabled: Boolean(contract?.id),
    refetchOnWindowFocus: false,
    staleTime: 15_000,
  });

  const invalidateAll = async (contractId: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: contractRenewalKeys.list(userId, contractId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, contractId) }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: () => {
      const rentRaw = proposedRentInput.trim();
      const parsedRent = rentRaw ? parseVndInput(rentRaw) : undefined;
      return contractRenewalsApi.create(contract!.id, {
        proposedEndDate: proposedEndDate.trim(),
        ...(parsedRent !== undefined && Number.isFinite(parsedRent) && parsedRent > 0
          ? { proposedRent: parsedRent }
          : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
    },
    onSuccess: async () => {
      await invalidateAll(contract!.id);
      setProposedEndDate('');
      setProposedRentInput('');
      setNote('');
      setLocalError('');
      onSuccessNotice('Đã gửi đề xuất gia hạn hợp đồng tới người thuê.');
    },
    onError: (err: Error) => {
      setLocalError(err.message || 'Không thể tạo đề xuất gia hạn hợp đồng.');
    },
  });

  const respondMutation = useMutation({
    mutationFn: (vars: { renewalId: string; decision: 'ACCEPTED' | 'REJECTED' }) =>
      contractRenewalsApi.respond(contract!.id, vars.renewalId, {
        decision: vars.decision,
        ...(responseNote.trim() ? { responseNote: responseNote.trim() } : {}),
      }),
    onSuccess: async (res, vars) => {
      await invalidateAll(contract!.id);
      setResponseNote('');
      setLocalError('');
      if (vars.decision === 'ACCEPTED' && res.newContract) {
        onSuccessNotice(
          `Đã chấp thuận gia hạn và tạo hợp đồng mới ${formatContractCode(res.newContract.id)} (mang nguyên tiền cọc ${formatCurrency(Number(res.newContract.depositCarried))}).`,
        );
        if (onOpenContractDetail) {
          onOpenContractDetail(res.newContract.id);
        }
        onClose();
        return;
      }
      onSuccessNotice('Đã từ chối đề xuất gia hạn hợp đồng.');
    },
    onError: (err: Error) => {
      setLocalError(err.message || 'Không thể phản hồi đề xuất gia hạn.');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (renewalId: string) => contractRenewalsApi.cancel(contract!.id, renewalId),
    onSuccess: async () => {
      await invalidateAll(contract!.id);
      setLocalError('');
      onSuccessNotice('Đã hủy đề xuất gia hạn hợp đồng.');
    },
    onError: (err: Error) => {
      setLocalError(err.message || 'Không thể hủy đề xuất gia hạn.');
    },
  });

  if (!contract) {
    return null;
  }

  const renewals = renewalsQuery.data?.items ?? [];
  const state = getRenewalActionState(
    contract.status,
    renewals,
    'LANDLORD',
    user?.id,
    contract.pendingMoveout,
  );
  const isBusy =
    createMutation.isPending || respondMutation.isPending || cancelMutation.isPending;
  const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);

  const handleSubmitCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    if (!proposedEndDate.trim()) {
      setLocalError('Vui lòng chọn ngày kết thúc đề xuất mới.');
      return;
    }
    const rentRaw = proposedRentInput.trim();
    const parsedRent = rentRaw ? parseVndInput(rentRaw) : undefined;
    if (
      rentRaw &&
      (parsedRent === undefined || !Number.isFinite(parsedRent) || parsedRent <= 0)
    ) {
      setLocalError('Giá thuê đề xuất phải là số dương hợp lệ.');
      return;
    }
    setLocalError('');
    createMutation.mutate();
  };

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={() => {
        if (!isBusy) onClose();
      }}
      size="2xl"
      showCloseButton={false}
      ariaLabel={`Gia hạn hợp đồng phòng ${roomCode}`}
      bodyClassName="p-0"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
        <div>
          <h2 className="font-heading text-lg font-bold text-text-primary">
            Gia hạn hợp đồng — Phòng {roomCode} ({formatContractCode(contract.id)})
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Thời hạn hiện tại: <strong>{contract.startDate}</strong> →{' '}
            <strong>{contract.endDate}</strong> • Giá thuê:{' '}
            <strong>{formatCurrency(Number(contract.rentSnapshot))}</strong> • Cọc chuyển tiếp:{' '}
            <strong>{formatCurrency(Number(contract.depositSnapshot))}</strong>
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[70vh] overflow-y-auto p-6 space-y-5 text-xs">
        {localError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 font-medium text-rose-700"
          >
            {localError}
          </div>
        )}

        {renewalsQuery.isLoading && <Loading message="Đang tải lịch sử đề xuất gia hạn..." />}

        {renewalsQuery.isError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-rose-700"
          >
            <span>{renewalsQuery.error?.message || 'Không thể tải danh sách gia hạn.'}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void renewalsQuery.refetch()}
            >
              Thử lại
            </Button>
          </div>
        )}

        {renewals.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="font-heading text-sm font-bold text-text-primary">
              Lịch sử đề xuất gia hạn
            </h3>
            <ul className="space-y-2.5">
              {renewals.map((item) => {
                const canRespond = state.canRespondRenewalId === item.id;
                const canCancel = state.canCancelRenewalId === item.id;
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-text-primary">
                        Gia hạn đến: {item.proposedEndDate}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
                        {getRenewalStatusLabelVi(item.status)}
                      </span>
                    </div>
                    <p className="text-text-muted">
                      Giá thuê đề xuất:{' '}
                      <strong className="text-text-primary">
                        {item.proposedRent !== null
                          ? formatCurrency(Number(item.proposedRent))
                          : 'Giữ nguyên giá hiện tại'}
                      </strong>
                    </p>
                    {item.note && <p className="text-text-secondary">Ghi chú: {item.note}</p>}
                    {item.responseNote && (
                      <p className="text-text-secondary">Phản hồi: {item.responseNote}</p>
                    )}

                    {canRespond && (
                      <div className="space-y-2 border-t border-slate-100 pt-2.5">
                        <label
                          htmlFor={`renewal-response-${item.id}`}
                          className="block text-[11px] font-semibold text-text-muted"
                        >
                          Ghi chú phản hồi (tùy chọn)
                        </label>
                        <input
                          id={`renewal-response-${item.id}`}
                          type="text"
                          value={responseNote}
                          onChange={(event) => setResponseNote(event.target.value)}
                          placeholder="Ví dụ: Đồng ý gia hạn, giữ nguyên giá thuê..."
                          className="h-9 w-full rounded-lg border border-slate-200 px-3 text-xs"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            isLoading={respondMutation.isPending}
                            disabled={isBusy}
                            onClick={() =>
                              respondMutation.mutate({ renewalId: item.id, decision: 'ACCEPTED' })
                            }
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                            Chấp thuận gia hạn
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              respondMutation.mutate({ renewalId: item.id, decision: 'REJECTED' })
                            }
                            className="border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            <XCircle className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                            Từ chối
                          </Button>
                        </div>
                      </div>
                    )}

                    {canCancel && (
                      <div className="pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          isLoading={cancelMutation.isPending}
                          disabled={isBusy}
                          onClick={() => cancelMutation.mutate(item.id)}
                          className="border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          Hủy đề xuất của tôi
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {state.canCreate && (
          <form
            onSubmit={handleSubmitCreate}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            noValidate
          >
            <h3 className="flex items-center gap-1.5 font-heading text-sm font-bold text-text-primary">
              <RefreshCw className="h-4 w-4 text-brand-500" aria-hidden="true" />
              Gửi đề xuất gia hạn mới tới người thuê
            </h3>
            <p className="text-[11px] text-text-muted">
              Chỉ hợp lệ trong vòng 30 ngày trước khi hết hạn hợp đồng và không có hóa đơn quá hạn.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lc-renewal-end-date"
                  className="mb-1 block text-[11px] font-semibold text-text-muted"
                >
                  Ngày kết thúc mới *
                </label>
                <input
                  id="lc-renewal-end-date"
                  type="date"
                  value={proposedEndDate}
                  onChange={(event) => setProposedEndDate(event.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold"
                />
              </div>
              <div>
                <label
                  htmlFor="lc-renewal-rent"
                  className="mb-1 block text-[11px] font-semibold text-text-muted"
                >
                  Giá thuê đề xuất (bỏ trống = giữ nguyên)
                </label>
                <input
                  id="lc-renewal-rent"
                  type="text"
                  inputMode="numeric"
                  maxLength={15}
                  value={formatVndInput(proposedRentInput)}
                  onChange={(event) =>
                    setProposedRentInput(sanitizeVndDigits(event.target.value))
                  }
                  placeholder={formatVndInput(Number(contract.rentSnapshot))}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs tabular-nums"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="lc-renewal-note"
                className="mb-1 block text-[11px] font-semibold text-text-muted"
              >
                Ghi chú gửi người thuê
              </label>
              <textarea
                id="lc-renewal-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="sm" isLoading={createMutation.isPending}>
                Gửi đề xuất gia hạn
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="flex justify-end border-t border-slate-100 bg-white px-6 py-3.5">
        <Button type="button" variant="ghost" disabled={isBusy} onClick={onClose}>
          Đóng
        </Button>
      </div>
    </Modal>
  );
};

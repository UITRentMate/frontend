import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, FileText, RefreshCw, Wallet, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { Modal } from '@/components/ui/Modal';
import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractRenewalsApi } from '@/features/contract-renewals/api/contractRenewalsApi';
import { contractRenewalKeys } from '@/features/contract-renewals/hooks/contractRenewalKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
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

  useEffect(() => {
    setProposedEndDate('');
    setProposedRentInput('');
    setNote('');
    setResponseNote('');
    setLocalError('');
  }, [contract?.id]);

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
      queryClient.invalidateQueries({ queryKey: contractKeys.all }),
      queryClient.invalidateQueries({ queryKey: contractDetailKeys.all }),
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
      title={`Gia Hạn Hợp Đồng — Phòng ${roomCode}`}
      description={`${formatContractCode(contract.id)} · ${contract.startDate} → ${contract.endDate} · Giá ${formatCurrency(Number(contract.rentSnapshot))} · Cọc ${formatCurrency(Number(contract.depositSnapshot))}`}
      size="2xl"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button type="button" variant="outline" disabled={isBusy} onClick={onClose}>
            Đóng
          </Button>
          {state.canCreate && (
            <Button
              type="submit"
              form="lc-renewal-create-form"
              variant="primary"
              isLoading={createMutation.isPending}
              className="gap-1.5"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Gửi đề xuất gia hạn
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-xs [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']">
        {localError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {localError}
          </p>
        )}

        {renewalsQuery.isLoading && <Loading message="Đang tải lịch sử đề xuất gia hạn..." />}

        {renewalsQuery.isError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-sm border border-danger-border bg-danger-soft px-3.5 py-2.5 text-danger"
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
          <section>
            <h3>Lịch sử đề xuất gia hạn</h3>
            <ul className="space-y-2.5">
              {renewals.map((item) => {
                const canRespond = state.canRespondRenewalId === item.id;
                const canCancel = state.canCancelRenewalId === item.id;
                return (
                  <li
                    key={item.id}
                    className="space-y-2 rounded-sm border border-border-subtle bg-canvas/40 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-text-primary">
                        Gia hạn đến: {item.proposedEndDate}
                      </span>
                      <span className="rounded-pill border border-border-subtle bg-white px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
                        {getRenewalStatusLabelVi(item.status)}
                      </span>
                    </div>
                    <p className="text-text-muted">
                      Giá thuê đề xuất:{' '}
                      <strong className="tabular-nums text-text-primary">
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
                      <div className="space-y-2 border-t border-border-subtle pt-2.5">
                        <label
                          htmlFor={`renewal-response-${item.id}`}
                          className="block text-xs font-semibold text-text-primary"
                        >
                          Ghi chú phản hồi (tùy chọn)
                        </label>
                        <input
                          id={`renewal-response-${item.id}`}
                          type="text"
                          value={responseNote}
                          onChange={(event) => setResponseNote(event.target.value)}
                          placeholder="VD: Đồng ý gia hạn, giữ nguyên giá thuê..."
                          className="h-9 w-full rounded-sm border border-border-subtle bg-white px-3 text-xs focus:border-brand-500 focus:outline-none"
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
                            className="bg-secondary-500 hover:bg-secondary-600"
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
                            className="border-danger-border! text-danger hover:bg-danger-soft"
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
                          className="border-danger-border! text-danger hover:bg-danger-soft"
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
          <section>
            <h3>Gửi đề xuất gia hạn mới</h3>
            <form
              id="lc-renewal-create-form"
              onSubmit={handleSubmitCreate}
              className="space-y-3"
              noValidate
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="lc-renewal-end-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-text-primary"
                  >
                    <Calendar className="size-3.5 text-text-muted" aria-hidden="true" />
                    Ngày kết thúc mới *
                  </label>
                  <input
                    id="lc-renewal-end-date"
                    type="date"
                    value={proposedEndDate}
                    onChange={(event) => setProposedEndDate(event.target.value)}
                    className="h-11 w-full rounded-xl border border-border-subtle bg-canvas/70 px-3.5 text-xs font-semibold text-text-primary transition focus:border-brand-500 focus:bg-white focus:ring-3 focus:ring-brand-500/15 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="lc-renewal-rent"
                    className="flex items-center gap-1.5 text-xs font-semibold text-text-primary"
                  >
                    <Wallet className="size-3.5 text-text-muted" aria-hidden="true" />
                    Giá thuê đề xuất (bỏ trống = giữ nguyên)
                  </label>
                  <div
                    className="flex h-11 items-center gap-2 rounded-xl border border-border-subtle bg-canvas/70 px-3.5
                      transition focus-within:border-brand-500 focus-within:bg-white focus-within:ring-3
                      focus-within:ring-brand-500/15"
                  >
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
                      className="min-w-0 flex-1 bg-transparent font-heading text-sm font-bold tabular-nums text-text-primary placeholder:text-text-disabled focus:outline-none"
                    />
                    <span className="shrink-0 text-xs font-medium text-text-muted">đ/tháng</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="lc-renewal-note"
                  className="flex items-center gap-1.5 text-xs font-semibold text-text-primary"
                >
                  <FileText className="size-3.5 text-text-muted" aria-hidden="true" />
                  Ghi chú gửi người thuê (không bắt buộc)
                </label>
                <textarea
                  id="lc-renewal-note"
                  rows={2}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="VD: Giữ nguyên tiền cọc và điều khoản hiện tại..."
                  className="w-full rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-disabled transition focus:border-brand-500 focus:bg-white focus:ring-3 focus:ring-brand-500/15 focus:outline-none"
                />
                <p className="text-[11px] text-text-muted">
                  Chỉ hợp lệ trong vòng 30 ngày trước khi hết hạn hợp đồng và không có hóa đơn quá hạn.
                </p>
              </div>
            </form>
          </section>
        )}
      </div>
    </Modal>
  );
};

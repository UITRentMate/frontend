import React, { useEffect, useRef, useState } from 'react';
import {
  ClipboardCheck,
  PlayCircle,
  Plus,
  Printer,
  Save,
  Send,
  Trash2,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { Modal } from '@/components/ui/Modal';
import type {
  ContractDetailDTO,
  UpdateContractDraftRequest,
} from '@/features/contracts-deposits/types';
import {
  formatContractCode,
  getContractStatusLabelVi,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  validateCancelHoldReason,
  validateDraftUpdate,
  validateRejectReceiptReason,
} from '@/features/contracts-deposits/utils/validation';
import { formatCurrency } from '@/utils';

import type {
  ContractDetailA4ModalLiveProps,
  EditableFeeRow,
} from '../types';
import { ContractDepositReceiptsSection } from './ContractDepositReceiptsSection';

export const ContractDetailA4Modal: React.FC<ContractDetailA4ModalLiveProps> = ({
  isOpen,
  isLoading,
  loadError,
  contract,
  isPending,
  activeAction = null,
  serverError,
  notice,
  onClose,
  onRetryLoad,
  onUpdateDraft,
  onSendDraft,
  onOpenHandover,
  onOpenRenewal,
  onOpenSettlement,
  onOpenUnilateral,
  onActivate,
  onCancelHold,
  onConfirmReceipt,
  onRejectReceipt,
  onSendReminder,
}) => {
  const feeUidRef = useRef(0);
  const makeFeeRow = (feeName = '', monthlyAmount = ''): EditableFeeRow => {
    feeUidRef.current += 1;
    return { uid: `fee-row-${feeUidRef.current}`, feeName, monthlyAmount };
  };

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [serviceFees, setServiceFees] = useState<EditableFeeRow[]>([]);

  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rejectReceiptId, setRejectReceiptId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [localError, setLocalError] = useState('');

  const feeFingerprint = contract
    ? contract.serviceFees.map((f) => `${f.feeName}:${f.monthlyAmount}`).join('|')
    : '';
  const pendingReceiptId =
    contract?.depositReceipts.find((r) => r.status === 'PENDING')?.id ?? null;

  useEffect(() => {
    if (!contract) return;
    setStartDate(contract.startDate);
    setEndDate(contract.endDate);
    setServiceFees(
      contract.serviceFees.map((f) => makeFeeRow(f.feeName, String(f.monthlyAmount))),
    );
    setShowCancelForm(false);
    setCancelReason('');
    setRejectReceiptId(null);
    setRejectReason('');
    setConfirmDiscardOpen(false);
    setLocalError('');
    // Reset only when contract identity, status, or serialized fee values actually change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract?.id, contract?.status, contract?.startDate, contract?.endDate, feeFingerprint]);

  useEffect(() => {
    if (!pendingReceiptId && rejectReceiptId) {
      setRejectReceiptId(null);
      setRejectReason('');
    }
  }, [pendingReceiptId, rejectReceiptId]);

  if (!isOpen) {
    return null;
  }

  const displayError = localError || serverError;
  const isDraft = contract?.status === 'DRAFT';
  const areFeesEqual = (rows: EditableFeeRow[], original: ContractDetailDTO['serviceFees']) => {
    if (rows.length !== original.length) return false;
    return rows.every((row, idx) => {
      const orig = original[idx];
      if (!orig) return false;
      const trimmedAmount = row.monthlyAmount.trim();
      const numericAmount = trimmedAmount === '' ? Number.NaN : Number(trimmedAmount);
      return (
        row.feeName.trim() === orig.feeName.trim() &&
        Number.isFinite(numericAmount) &&
        numericAmount === Number(orig.monthlyAmount)
      );
    });
  };
  const isDirty = Boolean(
    contract &&
      isDraft &&
      (startDate !== contract.startDate ||
        endDate !== contract.endDate ||
        !areFeesEqual(serviceFees, contract.serviceFees)),
  );
  const canCancelHold =
    contract?.status === 'DRAFT' ||
    contract?.status === 'PENDING_TENANT_CONFIRMATION' ||
    contract?.status === 'AWAITING_DEPOSIT';
  const pendingReceipt = contract?.depositReceipts.find((r) => r.status === 'PENDING') ?? null;

  const requestClose = () => {
    if (isPending) return;
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    onClose();
  };

  const handleAddFee = () => {
    setServiceFees((prev) => [...prev, makeFeeRow('', '')]);
  };

  const handleFeeChange = (
    uid: string,
    field: 'feeName' | 'monthlyAmount',
    value: string,
  ) => {
    setServiceFees((prev) =>
      prev.map((fee) => (fee.uid === uid ? { ...fee, [field]: value } : fee)),
    );
  };

  const handleRemoveFee = (uid: string) => {
    setServiceFees((prev) => prev.filter((fee) => fee.uid !== uid));
  };

  const handleSaveDraft = () => {
    if (!contract || isPending) return;
    const normalizedFees = serviceFees.map((fee) => ({
      feeName: fee.feeName.trim(),
      monthlyAmount: fee.monthlyAmount.trim() === '' ? Number.NaN : Number(fee.monthlyAmount),
    }));
    const payload: UpdateContractDraftRequest = {
      startDate,
      endDate,
      serviceFees: normalizedFees,
    };
    const err = validateDraftUpdate(payload);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    onUpdateDraft(contract.id, payload);
  };

  const handleSubmitCancelHold = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contract || isPending) return;
    const err = validateCancelHoldReason(cancelReason);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    onCancelHold(contract.id, cancelReason.trim());
  };

  const handleSubmitRejectReceipt = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contract || !rejectReceiptId || isPending) return;
    const err = validateRejectReceiptReason(rejectReason);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    onRejectReceipt(rejectReceiptId, contract.id, rejectReason.trim());
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={requestClose}
      size="4xl"
      showCloseButton={false}
      ariaLabel="Chi tiết và xử lý hợp đồng thuê phòng"
      bodyClassName="p-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-white px-6 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-600">
              {contract ? formatContractCode(contract.id) : 'Hợp đồng'}
            </span>
            {contract && (
              <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
                {getContractStatusLabelVi(contract.status)}
              </span>
            )}
          </div>
          <h2 className="mt-1 font-heading text-lg font-bold text-text-primary">
            {contract
              ? `Phòng ${contract.room?.roomCode ?? contract.roomId.slice(0, 8)} — ${contract.room?.property?.name ?? 'Khu trọ RentMate'}`
              : 'Chi tiết hợp đồng'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {contract && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3 text-xs font-semibold text-text-primary hover:bg-canvas cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              In / PDF
            </button>
          )}
          <button
            type="button"
            onClick={requestClose}
            disabled={isPending}
            aria-label="Đóng hộp thoại"
            className="rounded-xl p-1.5 text-text-muted hover:bg-canvas hover:text-text-primary cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="max-h-[72vh] overflow-y-auto bg-white p-6 space-y-5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']">
        {isLoading && !contract && (
          <Loading message="Đang tải chi tiết hợp đồng từ máy chủ..." />
        )}

        {loadError && !contract && (
          <div role="alert" className="rounded-xl border border-danger-border bg-danger-soft p-4 text-xs text-danger space-y-3">
            <p>{loadError}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRetryLoad}>
              Thử lại
            </Button>
          </div>
        )}

        {contract && (
          <>
            {loadError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning-border bg-warning-soft px-4 py-2.5 text-xs font-medium text-warning-text"
              >
                <span>Không thể làm mới chi tiết hợp đồng: {loadError}</span>
                <Button type="button" variant="outline" size="sm" onClick={onRetryLoad}>
                  Thử lại
                </Button>
              </div>
            )}
            {notice && (
              <div
                role="status"
                className="rounded-xl border border-success-border bg-success-soft px-4 py-2.5 text-xs font-medium text-secondary-700"
              >
                {notice}
              </div>
            )}

            {displayError && (
              <div
                role="alert"
                className="rounded-xl border border-danger-border bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger"
              >
                {displayError}
              </div>
            )}

            {contract.tenantNote && (
              <div className="rounded-xl border border-warning-border bg-warning-soft px-4 py-3 text-xs text-warning-text">
                <strong>Yêu cầu chỉnh sửa từ người thuê:</strong> {contract.tenantNote}
              </div>
            )}

            {contract.cancellationReason && (
              <div className="rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger">
                <strong>Lý do hủy / đóng giữ chỗ:</strong> {contract.cancellationReason}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-[12px] border border-border-subtle bg-white p-4 space-y-2 text-xs">
                <h3 className="font-heading text-sm font-bold text-text-primary">
                  Thông tin người thuê &amp; đơn giá đóng băng
                </h3>
                <p>
                  Người thuê:{' '}
                  <strong className="text-text-primary">
                    {contract.tenant?.fullName ?? 'Người thuê RentMate'}
                  </strong>
                </p>
                <p>
                  Giá thuê tháng:{' '}
                  <strong className="tabular-nums text-text-primary">
                    {formatCurrency(Number(contract.rentSnapshot))}
                  </strong>
                </p>
                <p>
                  Tiền đặt cọc:{' '}
                  <strong className="tabular-nums text-brand-600">
                    {formatCurrency(Number(contract.depositSnapshot))}
                  </strong>
                </p>
                <p>
                  Đơn giá điện: <strong>{formatCurrency(Number(contract.electricityRate))}/kWh</strong>{' '}
                  • Nước: <strong>{formatCurrency(Number(contract.waterRate))}/m³</strong>
                </p>
                {contract.holdExpiresAt && (
                  <p className="text-text-muted">
                    Hạn giữ chỗ nháp: {new Date(contract.holdExpiresAt).toLocaleString('vi-VN')}
                  </p>
                )}
                {contract.depositDeadlineAt && (
                  <p className="text-warning-text font-medium">
                    Hạn nộp cọc: {new Date(contract.depositDeadlineAt).toLocaleString('vi-VN')}
                  </p>
                )}
              </section>

              <section className="rounded-[12px] border border-border-subtle bg-white p-4 space-y-3 text-xs">
                <h3 className="font-heading text-sm font-bold text-text-primary">
                  Thời hạn hợp đồng &amp; Phí dịch vụ
                </h3>

                {isDraft ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="lc-draft-start"
                          className="mb-1 block text-[11px] font-semibold text-text-muted"
                        >
                          Ngày bắt đầu
                        </label>
                        <input
                          id="lc-draft-start"
                          type="date"
                          value={startDate}
                          onChange={(event) => {
                            setStartDate(event.target.value);
                          }}
                          className="h-9 w-full rounded-lg border border-border-subtle px-2.5 text-xs font-semibold text-text-primary"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="lc-draft-end"
                          className="mb-1 block text-[11px] font-semibold text-text-muted"
                        >
                          Ngày kết thúc
                        </label>
                        <input
                          id="lc-draft-end"
                          type="date"
                          value={endDate}
                          onChange={(event) => {
                            setEndDate(event.target.value);
                          }}
                          className="h-9 w-full rounded-lg border border-border-subtle px-2.5 text-xs font-semibold text-text-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-text-muted">
                          Phí dịch vụ định kỳ
                        </span>
                        <button
                          type="button"
                          onClick={handleAddFee}
                          className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Thêm khoản phí
                        </button>
                      </div>
                      {serviceFees.map((fee, idx) => (
                        <div key={fee.uid} className="flex items-center gap-2">
                          <input
                            type="text"
                            aria-label={`Tên phí dịch vụ ${idx + 1}`}
                            placeholder="Ví dụ: Rác, Internet"
                            value={fee.feeName}
                            onChange={(event) =>
                              handleFeeChange(fee.uid, 'feeName', event.target.value)
                            }
                            className="h-8 flex-1 rounded-lg border border-border-subtle px-2.5 text-xs"
                          />
                          <input
                            type="number"
                            min={0}
                            aria-label={`Số tiền phí dịch vụ ${idx + 1}`}
                            value={fee.monthlyAmount}
                            onChange={(event) =>
                              handleFeeChange(fee.uid, 'monthlyAmount', event.target.value)
                            }
                            className="h-8 w-28 rounded-lg border border-border-subtle px-2.5 text-right text-xs tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveFee(fee.uid)}
                            aria-label={`Xóa khoản phí ${idx + 1}`}
                            className="p-1 text-danger hover:bg-danger-soft rounded cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p>
                      Thời hạn:{' '}
                      <strong className="text-text-primary">
                        {contract.startDate} → {contract.endDate}
                      </strong>
                    </p>
                    {contract.serviceFees.length === 0 ? (
                      <p className="text-text-muted">Không có phụ phí dịch vụ cố định.</p>
                    ) : (
                      <ul className="space-y-1">
                        {contract.serviceFees.map((fee, idx) => (
                          <li key={`view-fee-${idx}`} className="flex justify-between">
                            <span>{fee.feeName}</span>
                            <strong className="tabular-nums">
                              {formatCurrency(Number(fee.monthlyAmount))}/tháng
                            </strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </section>
            </div>

            {contract.handoverRecord && (
              <section className="rounded-[12px] border border-border-subtle bg-white p-4 space-y-3 text-xs">
                <h3 className="font-heading text-sm font-bold text-text-primary">
                  Biên bản bàn giao đầu kỳ (E0 / W0)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={contract.handoverRecord.electricPhotoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="overflow-hidden rounded-xl border border-border-subtle bg-canvas"
                  >
                    <img
                      src={contract.handoverRecord.electricPhotoUrl}
                      alt="Ảnh công tơ điện E0"
                      className="h-36 w-full object-cover"
                    />
                    <div className="px-3 py-2 font-semibold text-text-primary">
                      Điện E0: {contract.handoverRecord.electricityE0} kWh
                    </div>
                  </a>
                  <a
                    href={contract.handoverRecord.waterPhotoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="overflow-hidden rounded-xl border border-border-subtle bg-canvas"
                  >
                    <img
                      src={contract.handoverRecord.waterPhotoUrl}
                      alt="Ảnh đồng hồ nước W0"
                      className="h-36 w-full object-cover"
                    />
                    <div className="px-3 py-2 font-semibold text-text-primary">
                      Nước W0: {contract.handoverRecord.waterW0} m³
                    </div>
                  </a>
                </div>
              </section>
            )}

            <ContractDepositReceiptsSection
              contract={contract}
              isPending={isPending}
              activeAction={activeAction}
              rejectReceiptId={rejectReceiptId}
              rejectReason={rejectReason}
              onSelectRejectReceipt={(receiptId) => {
                setRejectReceiptId(receiptId);
                setRejectReason('');
                setLocalError('');
              }}
              onCancelReject={() => {
                setRejectReceiptId(null);
                setLocalError('');
              }}
              onRejectReasonChange={setRejectReason}
              onSubmitReject={handleSubmitRejectReceipt}
              onConfirmReceipt={onConfirmReceipt}
              onSendReminder={onSendReminder}
            />

            {canCancelHold && showCancelForm && (
              <form
                onSubmit={handleSubmitCancelHold}
                className="rounded-[12px] border border-danger-border bg-danger-soft p-4 space-y-2 text-xs"
                noValidate
              >
                <label
                  htmlFor="lc-cancel-hold-reason"
                  className="block font-semibold text-danger"
                >
                  Lý do hủy giữ chỗ (10–500 ký tự)
                </label>
                <textarea
                  id="lc-cancel-hold-reason"
                  rows={2}
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  className="w-full rounded-lg border border-danger-border bg-white px-3 py-2 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowCancelForm(false);
                      setLocalError('');
                    }}
                  >
                    Quay lại
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={activeAction === 'cancel-hold'}
                    disabled={isPending}
                    className="bg-danger hover:opacity-90"
                  >
                    Xác nhận hủy giữ chỗ
                  </Button>
                </div>
              </form>
            )}

            {(contract.status === 'ACTIVE' ||
              contract.status === 'EXPIRED' ||
              contract.status === 'LIQUIDATING' ||
              contract.status === 'TERMINATED') && (
              <section className="rounded-[12px] border border-border-subtle bg-canvas p-4 space-y-2 text-xs">
                <h3 className="font-heading text-sm font-bold text-text-primary">
                  Nghiệp vụ sau khi kích hoạt
                </h3>
                <div className="flex flex-wrap gap-2">
                  {contract.status === 'ACTIVE' && !contract.pendingMoveout && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => onOpenRenewal(contract)}
                    >
                      Gia hạn hợp đồng
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => onOpenSettlement(contract)}
                  >
                    {contract.status === 'TERMINATED'
                      ? 'Thanh lý / Hoàn cọc'
                      : 'Thanh lý / Tất toán cọc'}
                  </Button>
                  {contract.status !== 'TERMINATED' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => onOpenUnilateral(contract)}
                      className="border-danger-border text-danger hover:bg-danger-soft"
                    >
                      Đơn phương chấm dứt
                    </Button>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-border-subtle bg-white px-6 py-4">
        {confirmDiscardOpen && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning-border bg-warning-soft px-3.5 py-2.5 text-xs text-warning-text"
          >
            <span className="font-medium">
              Bạn có thay đổi bản nháp chưa lưu. Xác nhận đóng và bỏ thay đổi?
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDiscardOpen(false)}
              >
                Tiếp tục sửa
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                  onClose();
                }}
                className="bg-danger hover:opacity-90"
              >
                Đóng &amp; bỏ thay đổi
              </Button>
            </div>
          </div>
        )}
        {contract && isDraft && isDirty && (
          <p className="text-right text-[11px] font-medium text-warning-text">
            Vui lòng lưu bản nháp trước khi gửi cho người thuê xác nhận.
          </p>
        )}
        {contract && canCancelHold && pendingReceipt && (
          <p className="text-left text-[11px] font-medium text-warning-text">
            Cần duyệt hoặc từ chối biên nhận cọc đang chờ trước khi hủy giữ chỗ.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {contract && canCancelHold && !showCancelForm && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPending || Boolean(pendingReceipt)}
                onClick={() => {
                  setShowCancelForm(true);
                  setLocalError('');
                }}
                className="border-danger-border text-danger hover:bg-danger-soft"
              >
                Hủy giữ chỗ
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button type="button" variant="ghost" disabled={isPending} onClick={requestClose}>
              Đóng
            </Button>

            {contract && isDraft && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  isLoading={activeAction === 'update-draft'}
                  disabled={isPending}
                  onClick={handleSaveDraft}
                >
                  <Save className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Lưu bản nháp
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  isLoading={activeAction === 'send-draft'}
                  disabled={isPending || isDirty}
                  onClick={() => onSendDraft(contract.id)}
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Gửi khách xác nhận
                </Button>
              </>
            )}

            {contract &&
              contract.status === 'DEPOSIT_CONFIRMED' &&
              !contract.handoverRecord && (
                <Button
                  type="button"
                  variant="primary"
                  disabled={isPending}
                  onClick={() => onOpenHandover(contract)}
                >
                  <ClipboardCheck className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Lập biên bản bàn giao E0/W0
                </Button>
              )}

            {contract &&
              contract.status === 'DEPOSIT_CONFIRMED' &&
              Boolean(contract.handoverRecord) && (
                <Button
                  type="button"
                  variant="primary"
                  isLoading={activeAction === 'activate'}
                  disabled={isPending}
                  onClick={() => onActivate(contract.id)}
                  className="bg-secondary-500 hover:bg-secondary-600"
                >
                  <PlayCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Kích hoạt hợp đồng
                </Button>
              )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  getLiquidationActionState,
  getLiquidationStatusLabelVi,
  isoDateToDmy,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import { terminationLiquidationApi } from '@/features/termination-liquidation/api/terminationLiquidationApi';
import { terminationLiquidationKeys } from '@/features/termination-liquidation/hooks/terminationLiquidationKeys';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { validateImageUploadFile } from '@/utils/contractValidators';
import { formatCurrency } from '@/utils';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { TERMINATION_REASON_OPTIONS } from '../constants';
import {
  useContractTerminationBundle,
  useCreateTerminationNotice,
} from '../hooks';
import { contractTerminationKeys } from '../hooks/contractTerminationKeys';
import {
  addDaysToDMY,
  formatTerminationDateToDMY,
  getTerminationIneligibleReason,
  isShortNoticeMoveout,
  validatePlannedMoveoutDate,
  validateTerminationNote,
} from '../utils/validation';
import { ContractTerminationBreadcrumbHeader } from './ContractTerminationBreadcrumbHeader';
import { ContractTerminationSuccessView } from './ContractTerminationSuccessView';
import { TerminationContractSummaryCard } from './TerminationContractSummaryCard';
import { TerminationRequestFormCard } from './TerminationRequestFormCard';
import type { TerminationReasonCode } from '../types';

export const ContractTerminationFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const contractId = id?.trim() || '';
  const {
    data: bundle,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useContractTerminationBundle(contractId);
  const data = bundle?.context;
  const liquidation = bundle?.liquidation ?? null;

  const { mutate: createNotice, isPending: isSubmitting } = useCreateTerminationNotice(contractId);

  const submissionLocked = useRef(false);
  const disputeFileInputRef = useRef<HTMLInputElement>(null);
  const [plannedMoveout, setPlannedMoveout] = useState('');
  const [hasTouchedDate, setHasTouchedDate] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<TerminationReasonCode>('');
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInspectingOriginal, setIsInspectingOriginal] = useState(false);

  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputePhoto, setDisputePhoto] = useState<File | null>(null);
  const [disputePreview, setDisputePreview] = useState<string | null>(null);

  useEffect(() => {
    submissionLocked.current = false;
    setShowDisputeForm(false);
    setDisputeReason('');
    setDisputePhoto(null);
    setActionNotice(null);
    setErrorMessage(null);
    setIsInspectingOriginal(false);
  }, [contractId]);

  useEffect(() => {
    if (!disputePhoto) {
      setDisputePreview(null);
      return;
    }
    const url = URL.createObjectURL(disputePhoto);
    setDisputePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [disputePhoto]);

  const invalidateLiquidation = async (invoiceId?: string | null) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: contractTerminationKeys.detail(contractId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, contractId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: contractKeys.all }),
      queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
      queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.debts(userId) }),
      ...(invoiceId
        ? [
            queryClient.invalidateQueries({
              queryKey: metersInvoicesKeys.invoiceDetail(userId, invoiceId),
            }),
            queryClient.invalidateQueries({
              queryKey: invoicePaymentsDebtsKeys.debtDetail(userId, invoiceId),
            }),
          ]
        : []),
      queryClient.invalidateQueries({
        queryKey: terminationLiquidationKeys.liquidation(userId, contractId),
      }),
      queryClient.invalidateQueries({
        queryKey: terminationLiquidationKeys.notices(userId, contractId),
      }),
    ]);
  };

  const confirmMutation = useMutation({
    mutationFn: (liquidationId: string) =>
      terminationLiquidationApi.confirmLiquidation(liquidationId),
    onSuccess: async (updated) => {
      await invalidateLiquidation(updated.invoiceId);
      setErrorMessage(null);
      setActionNotice('Đã xác nhận bảng thanh lý hợp đồng.');
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Không thể xác nhận bảng thanh lý.');
    },
  });

  const disputeMutation = useMutation({
    mutationFn: async (liquidationId: string) => {
      let evidenceUrl: string | undefined;
      if (disputePhoto) {
        const uploaded = await terminationLiquidationApi.uploadEvidence(contractId, disputePhoto);
        evidenceUrl = uploaded.url;
      }
      return terminationLiquidationApi.disputeLiquidation(liquidationId, {
        disputeReason: disputeReason.trim(),
        ...(evidenceUrl ? { disputeEvidenceUrl: evidenceUrl } : {}),
      });
    },
    onSuccess: async (updated) => {
      await invalidateLiquidation(updated.invoiceId);
      setShowDisputeForm(false);
      setDisputeReason('');
      setDisputePhoto(null);
      if (disputeFileInputRef.current) disputeFileInputRef.current.value = '';
      setErrorMessage(null);
      setActionNotice('Đã gửi phản hồi tranh chấp bảng thanh lý tới chủ trọ.');
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Không thể gửi tranh chấp bảng thanh lý.');
    },
  });

  const confirmRefundMutation = useMutation({
    mutationFn: (liquidationId: string) =>
      terminationLiquidationApi.confirmRefund(liquidationId),
    onSuccess: async (updated) => {
      await invalidateLiquidation(updated.invoiceId);
      setErrorMessage(null);
      setActionNotice('Đã xác nhận nhận đủ tiền hoàn cọc. Hợp đồng đã hoàn tất thanh lý.');
    },
    onError: (err: Error) => {
      setErrorMessage(err.message || 'Không thể xác nhận hoàn cọc.');
    },
  });

  const referenceToday = useMemo(() => new Date(), []);
  const todayFormatted = useMemo(
    () => formatTerminationDateToDMY(referenceToday),
    [referenceToday],
  );

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    const targetContractId = data?.id || contractId;
    navigate(
      targetContractId
        ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(targetContractId))
        : ROUTES.CONTRACTS,
    );
  };

  const handlePlannedMoveoutChange = (value: string) => {
    setPlannedMoveout(value);
    const trimmed = value.trim();
    const shouldValidateImmediately =
      trimmed.length > 0 && (!/^[\d/]+$/.test(trimmed) || trimmed.length >= 10);
    if (hasTouchedDate || dateError || shouldValidateImmediately) {
      setDateError(validatePlannedMoveoutDate(value, referenceToday));
    }
  };

  const handlePlannedMoveoutBlur = () => {
    setHasTouchedDate(true);
    setDateError(validatePlannedMoveoutDate(plannedMoveout, referenceToday));
  };

  const handleNoteChange = (value: string) => {
    setNote(value);
    setNoteError(validateTerminationNote(value));
  };

  const handleNoteBlur = () => {
    setNoteError(validateTerminationNote(note));
  };

  const handleSubmit = () => {
    if (!data || isSubmitting || data.activeNotice || submissionLocked.current) return;

    const ineligible = getTerminationIneligibleReason(data);
    if (ineligible) {
      setErrorMessage(ineligible);
      scrollToTop();
      return;
    }

    setHasTouchedDate(true);
    const nextDateErr = validatePlannedMoveoutDate(plannedMoveout, referenceToday);
    const nextNoteErr = validateTerminationNote(note);
    setDateError(nextDateErr);
    setNoteError(nextNoteErr);
    if (nextDateErr || nextNoteErr) return;

    const chosenOption = TERMINATION_REASON_OPTIONS.find(
      (opt) => opt.value === selectedReason && opt.value !== '',
    );

    submissionLocked.current = true;
    setErrorMessage(null);
    setActionNotice(null);
    createNotice(
      {
        contractId: data.id || contractId,
        plannedMoveout: plannedMoveout.trim(),
        reasonCode: selectedReason || undefined,
        reasonLabel: chosenOption?.label,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          submissionLocked.current = false;
          setIsInspectingOriginal(false);
          scrollToTop();
        },
        onError: (err) => {
          submissionLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể gửi thông báo trả phòng lúc này. Vui lòng thử lại.',
          );
          scrollToTop();
        },
      },
    );
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải thông tin trả phòng và thanh lý..." fullScreen />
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
          Không thể tải thông tin hợp đồng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Hợp đồng này không tồn tại, bạn không có quyền thao tác hoặc kết nối máy chủ tạm thời gián
          đoạn.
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

  const resolvedTenantName =
    data.viewerRole === 'PRIMARY_TENANT'
      ? user?.name || data.primaryTenant.name || 'Thành viên RentMate'
      : data.primaryTenant.name || 'Thành viên RentMate';
  const earliestStandardDate = addDaysToDMY(referenceToday, data.minimumNoticeDays);
  const ineligibleReason = getTerminationIneligibleReason(data);
  const isShortNoticeWarning = isShortNoticeMoveout(
    plannedMoveout,
    data.minimumNoticeDays,
    referenceToday,
  );
  const canSubmit =
    !ineligibleReason &&
    validatePlannedMoveoutDate(plannedMoveout, referenceToday) === null &&
    validateTerminationNote(note) === null;

  const liqActions = getLiquidationActionState(data.status, liquidation, data.viewerRole);
  const isLiqBusy =
    confirmMutation.isPending || disputeMutation.isPending || confirmRefundMutation.isPending;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <ContractTerminationBreadcrumbHeader
        contractId={data.id || contractId}
        contractCode={data.contractCode}
      />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới thông tin hợp đồng từ máy chủ. Dữ liệu hiện có vẫn đang được hiển thị.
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

      {liquidation && (
        <section
          aria-labelledby="tenant-liquidation-heading"
          className="rounded-xl border border-brand-200 bg-surface-card p-5 sm:p-6 shadow-soft-xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div>
              <h2
                id="tenant-liquidation-heading"
                className="font-heading text-base sm:text-lg font-bold text-text-primary"
              >
                Bảng quyết toán thanh lý hợp đồng
              </h2>
              <p className="text-xs text-text-muted">
                Ngày trả phòng thực tế:{' '}
                {liquidation.actualMoveout ? isoDateToDmy(liquidation.actualMoveout) : 'Chưa cập nhật'}
                {liquidation.responseDeadline
                  ? ` • Hạn phản hồi: ${new Date(liquidation.responseDeadline).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`
                  : ''}
              </p>
            </div>
            <span className="rounded-pill bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {getLiquidationStatusLabelVi(liquidation.status)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs sm:text-sm">
            <div className="rounded-lg bg-canvas p-3">
              <p className="text-text-muted">Tiền cọc đối trừ</p>
              <p className="font-heading text-base font-bold text-text-primary tabular-nums">
                {formatCurrency(Number(liquidation.depositCredit))}
              </p>
            </div>
            <div className="rounded-lg bg-canvas p-3">
              <p className="text-text-muted">Kết quả tất toán</p>
              {liqActions.refundToTenantAmount > 0 ? (
                <p className="font-heading text-base font-bold text-secondary-700 tabular-nums">
                  Chủ trọ hoàn lại: {formatCurrency(liqActions.refundToTenantAmount)}
                </p>
              ) : liqActions.tenantOwesAmount > 0 ? (
                <p className="font-heading text-base font-bold text-danger tabular-nums">
                  Cần đóng bù: {formatCurrency(liqActions.tenantOwesAmount)}
                </p>
              ) : (
                <p className="font-heading text-base font-bold text-text-primary">
                  Hòa tiền (0 đ)
                </p>
              )}
            </div>
            <div className="rounded-lg bg-canvas p-3">
              <p className="text-text-muted">Chứng từ hoàn cọc</p>
              {liquidation.refundProofUrl ? (
                <a
                  href={liquidation.refundProofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-500 hover:underline"
                >
                  Xem ảnh hoàn tiền cọc
                </a>
              ) : (
                <p className="text-text-muted">Chưa có</p>
              )}
            </div>
          </div>

          {liquidation.invoice && liquidation.invoice.items.length > 0 && (
            <div className="rounded-lg border border-border-subtle overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-canvas text-text-muted uppercase text-[11px]">
                  <tr>
                    <th className="px-3 py-2">Khoản mục</th>
                    <th className="px-3 py-2 text-right">SL</th>
                    <th className="px-3 py-2 text-right">Đơn giá</th>
                    <th className="px-3 py-2 text-right">Thành tiền</th>
                    <th className="px-3 py-2">Bằng chứng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {liquidation.invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2">{item.description}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{item.quantity}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {formatCurrency(Number(item.unitPrice))}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">
                        {formatCurrency(Number(item.amount))}
                      </td>
                      <td className="px-3 py-2">
                        {item.evidenceUrl ? (
                          <a
                            href={item.evidenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-brand-500 hover:underline"
                          >
                            Xem ảnh
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {liquidation.status === 'AWAITING_PAYMENT' && liqActions.tenantOwesAmount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-border bg-warning-soft px-4 py-3 text-xs sm:text-sm">
              <span className="font-medium text-warning-text">
                Bạn cần thanh toán bù{' '}
                <strong>{formatCurrency(liqActions.tenantOwesAmount)}</strong> và nộp biên nhận
                thanh toán hóa đơn để chủ trọ xác nhận tất toán.
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={ROUTES.INVOICE_PAYMENT_BY_ID.replace(
                    ':id',
                    encodeURIComponent(liquidation.invoiceId),
                  )}
                  className="rounded-sm bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
                >
                  Nộp biên nhận thanh toán
                </Link>
                <Link
                  to={ROUTES.INVOICE_DETAIL_BY_ID.replace(
                    ':id',
                    encodeURIComponent(liquidation.invoiceId),
                  )}
                  className="rounded-sm border border-warning-border bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                >
                  Xem hóa đơn
                </Link>
              </div>
            </div>
          )}

          {liquidation.disputeReason && (
            <div className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger">
              <strong>Nội dung tranh chấp gần nhất:</strong> {liquidation.disputeReason}{' '}
              {liquidation.disputeEvidenceUrl && (
                <a
                  href={liquidation.disputeEvidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 underline font-semibold"
                >
                  Xem ảnh bằng chứng
                </a>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {liqActions.canConfirm && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={confirmMutation.isPending}
                disabled={isLiqBusy}
                onClick={() => confirmMutation.mutate(liquidation.id)}
              >
                Xác nhận đồng ý bảng thanh lý
              </Button>
            )}
            {liqActions.canDispute && !showDisputeForm && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLiqBusy}
                onClick={() => setShowDisputeForm(true)}
                className="border-danger-border text-danger hover:bg-danger-soft"
              >
                Khiếu nại / Tranh chấp số liệu
              </Button>
            )}
            {liqActions.canConfirmRefund && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={confirmRefundMutation.isPending}
                disabled={isLiqBusy}
                onClick={() => confirmRefundMutation.mutate(liquidation.id)}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Xác nhận đã nhận đủ tiền hoàn cọc
              </Button>
            )}
          </div>

          {showDisputeForm && liqActions.canDispute && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (disputeReason.trim().length < 10) {
                  setErrorMessage('Lý do tranh chấp phải từ 10 đến 1000 ký tự.');
                  return;
                }
                setErrorMessage(null);
                disputeMutation.mutate(liquidation.id);
              }}
              className="rounded-lg border border-danger-border bg-danger-soft/40 p-4 space-y-3 text-xs"
              noValidate
            >
              <label htmlFor="dispute-reason-input" className="block font-semibold text-danger">
                Lý do tranh chấp (10–1000 ký tự) *
              </label>
              <textarea
                id="dispute-reason-input"
                rows={3}
                value={disputeReason}
                onChange={(event) => setDisputeReason(event.target.value)}
                className="w-full rounded-sm border border-danger-border bg-white px-3 py-2 text-xs text-text-primary"
              />
              <div className="space-y-1.5">
                <p className="font-semibold text-text-primary">Ảnh bằng chứng (tùy chọn)</p>
                <input
                  ref={disputeFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    if (!file) {
                      setDisputePhoto(null);
                      return;
                    }
                    const err = validateImageUploadFile(file, 'Ảnh bằng chứng tranh chấp');
                    if (err) {
                      setErrorMessage(err);
                      event.target.value = '';
                      return;
                    }
                    setDisputePhoto(file);
                  }}
                  className="text-xs"
                />
                {disputePreview && (
                  <img
                    src={disputePreview}
                    alt="Xem trước bằng chứng tranh chấp"
                    className="h-32 rounded-md border border-border-subtle object-cover"
                  />
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disputeMutation.isPending}
                  onClick={() => {
                    setShowDisputeForm(false);
                    setDisputePhoto(null);
                  }}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={disputeMutation.isPending}
                  className="bg-danger hover:bg-danger/90"
                >
                  Gửi tranh chấp
                </Button>
              </div>
            </form>
          )}
        </section>
      )}

      {data.activeNotice && !isInspectingOriginal ? (
        <ContractTerminationSuccessView
          notice={data.activeNotice}
          contract={data}
          onReviewContract={() => setIsInspectingOriginal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5">
            <TerminationContractSummaryCard
              contract={data}
              resolvedTenantName={resolvedTenantName}
            />
          </div>

          <div className="lg:col-span-7">
            {data.activeNotice ? (
              <div
                role="status"
                aria-live="polite"
                className="bg-surface-card border border-brand-200 rounded-lg p-6 shadow-soft-xs flex flex-col gap-4"
              >
                <p className="text-sm text-text-secondary leading-relaxed">
                  Hợp đồng <strong className="text-text-primary">{data.contractCode}</strong> đã có
                  thông báo dự kiến trả phòng vào ngày{' '}
                  <strong className="text-brand-500">{data.activeNotice.plannedMoveout}</strong>.
                </p>
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setIsInspectingOriginal(false)}
                  >
                    Xem thông tin yêu cầu trả phòng
                  </Button>
                </div>
              </div>
            ) : (
              <TerminationRequestFormCard
                contract={data}
                todayFormatted={todayFormatted}
                earliestStandardDate={earliestStandardDate}
                plannedMoveout={plannedMoveout}
                dateError={dateError}
                isShortNoticeWarning={isShortNoticeWarning}
                reasonOptions={TERMINATION_REASON_OPTIONS}
                selectedReason={selectedReason}
                note={note}
                noteError={noteError}
                ineligibleReason={ineligibleReason}
                canSubmit={canSubmit}
                isSubmitting={isSubmitting}
                onPlannedMoveoutChange={handlePlannedMoveoutChange}
                onPlannedMoveoutBlur={handlePlannedMoveoutBlur}
                onReasonChange={setSelectedReason}
                onNoteChange={handleNoteChange}
                onNoteBlur={handleNoteBlur}
                onViewLiquidation={() => {
                  const el = document.getElementById('tenant-liquidation-heading');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                onSubmit={handleSubmit}
                onBack={handleBack}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractTerminationFeature;

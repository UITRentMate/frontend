import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Upload, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { Modal } from '@/components/ui/Modal';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import {
  getLiquidationActionState,
  getLiquidationStatusLabelVi,
  toIctDateIso,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { resolveSuggestedPreviousReading } from '@/features/meters-invoices/utils/pr3bMetersMappers';
import { terminationLiquidationApi } from '@/features/termination-liquidation/api/terminationLiquidationApi';
import { terminationLiquidationKeys } from '@/features/termination-liquidation/hooks/terminationLiquidationKeys';
import type {
  LiquidationDeductionItemType,
  LiquidationDTO,
  LiquidationTargetRoomStatus,
} from '@/features/termination-liquidation/types';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { ApiError } from '@/types/api.types';
import { validateImageUploadFile } from '@/utils/contractValidators';
import { formatCurrency } from '@/utils';

import type {
  DepositSettlementModalLiveProps,
  EditableDeductionRow,
} from '../types';

export const DepositSettlementModal: React.FC<DepositSettlementModalLiveProps> = ({
  contract,
  onClose,
  onSuccessNotice,
}) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();
  const deductionUidRef = useRef(0);
  const prefilledMetersRef = useRef(false);
  const prefilledDisputedIdRef = useRef<string | null>(null);

  const [actualMoveout, setActualMoveout] = useState(toIctDateIso(new Date().toISOString()));
  const [finalElectricity, setFinalElectricity] = useState('');
  const [finalWater, setFinalWater] = useState('');
  const [electricFile, setElectricFile] = useState<File | null>(null);
  const [waterFile, setWaterFile] = useState<File | null>(null);
  const [electricPreview, setElectricPreview] = useState<string | null>(null);
  const [waterPreview, setWaterPreview] = useState<string | null>(null);
  const [targetRoomStatus, setTargetRoomStatus] =
    useState<LiquidationTargetRoomStatus>('VACANT');
  const [deductions, setDeductions] = useState<EditableDeductionRow[]>([]);
  const [refundProofFile, setRefundProofFile] = useState<File | null>(null);
  const [refundPreview, setRefundPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!electricFile) {
      setElectricPreview(null);
      return;
    }
    const url = URL.createObjectURL(electricFile);
    setElectricPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [electricFile]);

  useEffect(() => {
    if (!waterFile) {
      setWaterPreview(null);
      return;
    }
    const url = URL.createObjectURL(waterFile);
    setWaterPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [waterFile]);

  useEffect(() => {
    if (!refundProofFile) {
      setRefundPreview(null);
      return;
    }
    const url = URL.createObjectURL(refundProofFile);
    setRefundPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [refundProofFile]);

  const liqQuery = useQuery<LiquidationDTO | null, Error>({
    queryKey: terminationLiquidationKeys.liquidationModal(userId, contract?.id ?? ''),
    queryFn: async ({ signal }) => {
      try {
        return await terminationLiquidationApi.getLiquidation(contract!.id, signal);
      } catch (err) {
        if ((err as Partial<ApiError> | null)?.statusCode === 404) {
          return null;
        }
        throw err;
      }
    },
    enabled: Boolean(contract?.id),
    refetchOnWindowFocus: false,
    staleTime: 15_000,
  });

  const metersQuery = useQuery({
    queryKey: terminationLiquidationKeys.liquidationLatestMeters(userId, contract?.roomId ?? ''),
    queryFn: ({ signal }) =>
      metersInvoicesApi.listRoomMeterReadings(contract!.roomId, { page: 1, limit: 20 }, signal),
    enabled: Boolean(contract?.roomId),
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!contract || prefilledMetersRef.current) return;
    if (!metersQuery.data || liqQuery.isLoading || liqQuery.isError) return;
    const prevE = resolveSuggestedPreviousReading(
      metersQuery.data.items,
      'ELECTRICITY',
      contract.handoverRecord,
    );
    const prevW = resolveSuggestedPreviousReading(
      metersQuery.data.items,
      'WATER',
      contract.handoverRecord,
    );
    if (prevE !== null) setFinalElectricity(String(prevE));
    if (prevW !== null) setFinalWater(String(prevW));
    prefilledMetersRef.current = true;
  }, [contract, metersQuery.data, liqQuery.isLoading, liqQuery.isError]);

  useEffect(() => {
    const liq = liqQuery.data;
    if (!liq || liq.status !== 'DISPUTED' || prefilledDisputedIdRef.current === liq.id) {
      return;
    }
    prefilledDisputedIdRef.current = liq.id;
    if (liq.actualMoveout) {
      setActualMoveout(liq.actualMoveout);
    }
    setTargetRoomStatus(liq.targetRoomStatus);
    const existingItems = liq.invoice?.items ?? [];
    const hydrated: EditableDeductionRow[] = existingItems
      .filter((item) => item.itemType === 'DAMAGE' || item.itemType === 'PENALTY')
      .map((item) => {
        deductionUidRef.current += 1;
        return {
          uid: `ded-${deductionUidRef.current}`,
          itemType: item.itemType === 'PENALTY' ? 'PENALTY' : 'DAMAGE',
          description: item.description,
          amount: String(item.amount),
          evidenceFile: null,
          existingUrl: item.evidenceUrl ?? '',
        };
      });
    if (hydrated.length > 0) {
      setDeductions(hydrated);
    }
  }, [liqQuery.data]);

  const invalidateAll = async (contractId: string) => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: terminationLiquidationKeys.liquidationModal(userId, contractId),
      }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
      queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, contractId) }),
    ]);
  };

  const submitLiquidationMutation = useMutation({
    mutationFn: async (mode: 'create' | 'update') => {
      if (!contract) throw new Error('Thiếu thông tin hợp đồng.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(actualMoveout.trim())) {
        throw new Error('Ngày trả phòng thực tế không hợp lệ (YYYY-MM-DD).');
      }
      const elecRaw = finalElectricity.trim();
      const waterRaw = finalWater.trim();
      const elecVal = elecRaw === '' ? Number.NaN : Number(elecRaw);
      const waterVal = waterRaw === '' ? Number.NaN : Number(waterRaw);
      if (!Number.isFinite(elecVal) || elecVal < 0 || !Number.isFinite(waterVal) || waterVal < 0) {
        throw new Error('Chỉ số điện và nước cuối kỳ phải là số không âm.');
      }
      if (!electricFile || !waterFile) {
        throw new Error('Vui lòng chọn đầy đủ 2 ảnh công tơ điện và đồng hồ nước cuối kỳ.');
      }

      // Validate all deduction rows BEFORE uploading any image to Cloudinary to avoid orphan files.
      for (let i = 0; i < deductions.length; i += 1) {
        const row = deductions[i];
        const desc = row.description.trim();
        const amount = Number(row.amount);
        if (desc.length < 3 || desc.length > 500) {
          throw new Error(`Khoản khấu trừ #${i + 1}: mô tả phải từ 3 đến 500 ký tự.`);
        }
        if (!Number.isFinite(amount) || amount <= 0) {
          throw new Error(`Khoản khấu trừ #${i + 1}: số tiền phải lớn hơn 0.`);
        }
        if (!row.evidenceFile && !row.existingUrl.trim()) {
          throw new Error(`Khoản khấu trừ #${i + 1}: bắt buộc có ảnh bằng chứng.`);
        }
      }

      const [elecUpload, waterUpload] = await Promise.all([
        terminationLiquidationApi.uploadEvidence(contract.id, electricFile),
        terminationLiquidationApi.uploadEvidence(contract.id, waterFile),
      ]);

      const uploadedDeductions = await Promise.all(
        deductions.map(async (row) => {
          const amount = Number(row.amount);
          let evidenceUrl = row.existingUrl.trim();
          if (row.evidenceFile) {
            const uploaded = await terminationLiquidationApi.uploadEvidence(
              contract.id,
              row.evidenceFile,
            );
            evidenceUrl = uploaded.url;
          }
          return {
            itemType: row.itemType,
            description: row.description.trim(),
            amount,
            evidenceUrl,
          };
        }),
      );

      const payload = {
        actualMoveout,
        finalElectricity: elecVal,
        finalWater: waterVal,
        finalElectricPhotoUrl: elecUpload.url,
        finalWaterPhotoUrl: waterUpload.url,
        targetRoomStatus,
        deductions: uploadedDeductions,
      };

      if (mode === 'update' && liqQuery.data) {
        return terminationLiquidationApi.updateDisputedLiquidation(liqQuery.data.id, payload);
      }
      return terminationLiquidationApi.createLiquidation(contract.id, payload);
    },
    onSuccess: async (_res, mode) => {
      await invalidateAll(contract!.id);
      setLocalError('');
      onSuccessNotice(
        mode === 'update'
          ? 'Đã cập nhật lại bảng thanh lý sau tranh chấp và gửi lại cho người thuê.'
          : 'Đã lập bảng thanh lý hợp đồng (hạn phản hồi 5 ngày).',
      );
    },
    onError: (err: Error) => {
      setLocalError(err.message || 'Không thể lưu bảng thanh lý.');
    },
  });

  const refundProofMutation = useMutation({
    mutationFn: () => {
      if (!liqQuery.data || !refundProofFile) {
        throw new Error('Vui lòng chọn ảnh chứng từ chuyển khoản hoàn tiền cọc.');
      }
      return terminationLiquidationApi.uploadRefundProof(liqQuery.data.id, {
        refundProof: refundProofFile,
      });
    },
    onSuccess: async () => {
      await invalidateAll(contract!.id);
      setRefundProofFile(null);
      setLocalError('');
      onSuccessNotice('Đã tải chứng từ hoàn tiền cọc. Chờ người thuê xác nhận đã nhận tiền.');
    },
    onError: (err: Error) => {
      setLocalError(err.message || 'Không thể tải ảnh chứng từ hoàn tiền.');
    },
  });

  if (!contract) {
    return null;
  }

  const liquidation = liqQuery.data ?? null;
  const actions = getLiquidationActionState(contract.status, liquidation, 'LANDLORD');
  const isBusy = submitLiquidationMutation.isPending || refundProofMutation.isPending;
  const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);

  const handleAddDeduction = () => {
    deductionUidRef.current += 1;
    setDeductions((prev) => [
      ...prev,
      {
        uid: `ded-${deductionUidRef.current}`,
        itemType: 'DAMAGE',
        description: '',
        amount: '',
        evidenceFile: null,
        existingUrl: '',
      },
    ]);
  };

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={() => {
        if (!isBusy) onClose();
      }}
      size="3xl"
      showCloseButton={false}
      ariaLabel={`Thanh lý và quyết toán cọc phòng ${roomCode}`}
      bodyClassName="p-0"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border-subtle bg-white px-6 py-5">
        <div>
          <h2 className="font-heading text-lg font-bold text-text-primary">
            Thanh lý &amp; Quyết toán cọc — Phòng {roomCode} ({formatContractCode(contract.id)})
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Tiền cọc hiện giữ: <strong>{formatCurrency(Number(contract.depositSnapshot))}</strong> •
            Đơn giá điện: <strong>{formatCurrency(Number(contract.electricityRate))}/kWh</strong> •
            Nước: <strong>{formatCurrency(Number(contract.waterRate))}/m³</strong>
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted hover:bg-canvas hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[72vh] overflow-y-auto bg-white p-6 space-y-5 text-xs [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']">
        {localError && (
          <div
            role="alert"
            className="rounded-xl border border-danger-border bg-danger-soft px-4 py-2.5 font-medium text-danger"
          >
            {localError}
          </div>
        )}

        {liqQuery.isLoading && <Loading message="Đang tải thông tin thanh lý..." />}

        {liqQuery.isError && (
          <div
            role="alert"
            className="rounded-xl border border-danger-border bg-danger-soft p-4 text-xs text-danger space-y-2.5"
          >
            <p>
              Không thể tải thông tin thanh lý hiện tại:{' '}
              {liqQuery.error?.message || 'Lỗi kết nối máy chủ.'}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void liqQuery.refetch()}
            >
              Thử lại
            </Button>
          </div>
        )}

        {!liqQuery.isLoading && !liqQuery.isError && liquidation && (
          <section className="rounded-[12px] border border-border-subtle bg-canvas/60 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-heading text-sm font-bold text-text-primary">
                Bảng thanh lý hiện tại
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold border border-border-subtle">
                {getLiquidationStatusLabelVi(liquidation.status)}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <p>
                Cọc đối trừ:{' '}
                <strong className="tabular-nums">
                  {formatCurrency(Number(liquidation.depositCredit))}
                </strong>
              </p>
              <p>
                {actions.refundToTenantAmount > 0 ? (
                  <span className="font-bold text-secondary-700">
                    Hoàn khách: {formatCurrency(actions.refundToTenantAmount)}
                  </span>
                ) : actions.tenantOwesAmount > 0 ? (
                  <span className="font-bold text-danger">
                    Khách đóng bù: {formatCurrency(actions.tenantOwesAmount)}
                  </span>
                ) : (
                  <strong>Hòa tiền (0 đ)</strong>
                )}
              </p>
              <p>
                Hạn phản hồi:{' '}
                <strong>
                  {liquidation.responseDeadline
                    ? new Date(liquidation.responseDeadline).toLocaleString('vi-VN')
                    : '—'}
                </strong>
              </p>
            </div>
            {liquidation.disputeReason && (
              <div className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-danger">
                <strong>Lý do tranh chấp của khách:</strong> {liquidation.disputeReason}
              </div>
            )}
            {liquidation.status === 'AWAITING_PAYMENT' && actions.tenantOwesAmount > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-warning-text">
                <span>
                  Khách cần đóng bù{' '}
                  <strong>{formatCurrency(actions.tenantOwesAmount)}</strong>. Luồng đối soát biên
                  nhận thanh toán hóa đơn sẽ hoàn thiện ở đợt 4.
                </span>
                <Link
                  to={ROUTES.INVOICE_DETAIL_BY_ID.replace(
                    ':id',
                    encodeURIComponent(liquidation.invoiceId),
                  )}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  Xem hóa đơn thanh lý
                </Link>
              </div>
            )}
          </section>
        )}

        {!liqQuery.isLoading && !liqQuery.isError && actions.canUploadRefundProof && (
          <section className="rounded-[12px] border border-success-border bg-success-soft p-4 space-y-3">
            <h3 className="font-heading text-sm font-bold text-secondary-700">
              Tải chứng từ hoàn tiền cọc ({formatCurrency(actions.refundToTenantAmount)})
            </h3>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                if (!file) return;
                const err = validateImageUploadFile(file, 'Ảnh hoàn tiền cọc');
                if (err) {
                  setLocalError(err);
                  event.target.value = '';
                  return;
                }
                setLocalError('');
                setRefundProofFile(file);
              }}
              className="text-xs"
            />
            {refundPreview && (
              <img
                src={refundPreview}
                alt="Xem trước chứng từ hoàn cọc"
                className="h-36 rounded-lg border border-success-border object-cover"
              />
            )}
            <div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={refundProofMutation.isPending}
                disabled={isBusy || !refundProofFile}
                onClick={() => refundProofMutation.mutate()}
                className="bg-secondary-500 hover:bg-secondary-600"
              >
                <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Gửi chứng từ hoàn tiền
              </Button>
            </div>
          </section>
        )}

        {!liqQuery.isLoading &&
          !liqQuery.isError &&
          (actions.canCreateLiquidation || actions.canUpdateDisputed) && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (isBusy) return;
              submitLiquidationMutation.mutate(actions.canUpdateDisputed ? 'update' : 'create');
            }}
            className="space-y-4"
            noValidate
          >
            <h3 className="font-heading text-sm font-bold text-text-primary">
              {actions.canUpdateDisputed
                ? 'Chỉnh sửa lại bảng thanh lý sau tranh chấp'
                : 'Lập bảng thanh lý & chốt chỉ số cuối kỳ'}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="liq-moveout-date"
                  className="mb-1 block font-semibold text-text-muted"
                >
                  Ngày trả phòng thực tế *
                </label>
                <input
                  id="liq-moveout-date"
                  type="date"
                  value={actualMoveout}
                  onChange={(event) => setActualMoveout(event.target.value)}
                  className="h-9 w-full rounded-lg border border-border-subtle px-2.5 text-xs font-semibold"
                />
              </div>
              <div>
                <label
                  htmlFor="liq-target-room-status"
                  className="mb-1 block font-semibold text-text-muted"
                >
                  Trạng thái phòng sau trả
                </label>
                <select
                  id="liq-target-room-status"
                  value={targetRoomStatus}
                  onChange={(event) =>
                    setTargetRoomStatus(event.target.value as LiquidationTargetRoomStatus)
                  }
                  className="h-9 w-full rounded-lg border border-border-subtle bg-white px-2.5 text-xs font-semibold"
                >
                  <option value="VACANT">Trống sẵn sàng cho thuê (VACANT)</option>
                  <option value="MAINTENANCE">Bảo trì sửa chữa (MAINTENANCE)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border-subtle p-3 space-y-2">
                <label
                  htmlFor="liq-final-elec"
                  className="block font-semibold text-text-primary"
                >
                  Chỉ số điện cuối kỳ (kWh) *
                </label>
                <input
                  id="liq-final-elec"
                  type="number"
                  min={0}
                  step="any"
                  value={finalElectricity}
                  onChange={(event) => setFinalElectricity(event.target.value)}
                  className="h-9 w-full rounded-lg border border-border-subtle px-2.5 text-xs font-bold tabular-nums"
                />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Ảnh công tơ điện cuối kỳ"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    if (!file) return;
                    const err = validateImageUploadFile(file, 'Ảnh công tơ điện cuối kỳ');
                    if (err) {
                      setLocalError(err);
                      event.target.value = '';
                      return;
                    }
                    setLocalError('');
                    setElectricFile(file);
                  }}
                  className="text-[11px]"
                />
                {electricPreview && (
                  <img
                    src={electricPreview}
                    alt="Xem trước công tơ điện cuối kỳ"
                    className="h-24 w-full rounded-lg object-cover border border-border-subtle"
                  />
                )}
              </div>

              <div className="rounded-xl border border-border-subtle p-3 space-y-2">
                <label
                  htmlFor="liq-final-water"
                  className="block font-semibold text-text-primary"
                >
                  Chỉ số nước cuối kỳ (m³) *
                </label>
                <input
                  id="liq-final-water"
                  type="number"
                  min={0}
                  step="any"
                  value={finalWater}
                  onChange={(event) => setFinalWater(event.target.value)}
                  className="h-9 w-full rounded-lg border border-border-subtle px-2.5 text-xs font-bold tabular-nums"
                />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Ảnh đồng hồ nước cuối kỳ"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    if (!file) return;
                    const err = validateImageUploadFile(file, 'Ảnh đồng hồ nước cuối kỳ');
                    if (err) {
                      setLocalError(err);
                      event.target.value = '';
                      return;
                    }
                    setLocalError('');
                    setWaterFile(file);
                  }}
                  className="text-[11px]"
                />
                {waterPreview && (
                  <img
                    src={waterPreview}
                    alt="Xem trước đồng hồ nước cuối kỳ"
                    className="h-24 w-full rounded-lg object-cover border border-border-subtle"
                  />
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-text-primary">
                  Khoản khấu trừ hư hại / phạt (bắt buộc kèm ảnh bằng chứng)
                </span>
                <button
                  type="button"
                  onClick={handleAddDeduction}
                  className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Thêm khoản khấu trừ
                </button>
              </div>
              {deductions.map((row, idx) => (
                <div
                  key={row.uid}
                  className="rounded-xl border border-border-subtle bg-canvas/50 p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Loại khấu trừ ${idx + 1}`}
                      value={row.itemType}
                      onChange={(event) =>
                        setDeductions((prev) =>
                          prev.map((item) =>
                            item.uid === row.uid
                              ? {
                                  ...item,
                                  itemType: event.target.value as LiquidationDeductionItemType,
                                }
                              : item,
                          ),
                        )
                      }
                      className="h-8 rounded-lg border border-border-subtle bg-white px-2 text-xs"
                    >
                      <option value="DAMAGE">Hư hại (DAMAGE)</option>
                      <option value="PENALTY">Phạt vi phạm (PENALTY)</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Mô tả chi tiết khoản khấu trừ"
                      value={row.description}
                      onChange={(event) =>
                        setDeductions((prev) =>
                          prev.map((item) =>
                            item.uid === row.uid
                              ? { ...item, description: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className="h-8 flex-1 min-w-[180px] rounded-lg border border-border-subtle bg-white px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Số tiền"
                      value={row.amount}
                      onChange={(event) =>
                        setDeductions((prev) =>
                          prev.map((item) =>
                            item.uid === row.uid ? { ...item, amount: event.target.value } : item,
                          ),
                        )
                      }
                      className="h-8 w-28 rounded-lg border border-border-subtle bg-white px-2.5 text-right text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDeductions((prev) => prev.filter((item) => item.uid !== row.uid))
                      }
                      aria-label={`Xóa khoản khấu trừ ${idx + 1}`}
                      className="p-1 text-danger hover:bg-danger-soft rounded cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={`Ảnh bằng chứng khấu trừ ${idx + 1}`}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      if (!file) return;
                      const err = validateImageUploadFile(file, 'Ảnh bằng chứng khấu trừ');
                      if (err) {
                        setLocalError(err);
                        event.target.value = '';
                        return;
                      }
                      setLocalError('');
                      setDeductions((prev) =>
                        prev.map((item) =>
                          item.uid === row.uid ? { ...item, evidenceFile: file } : item,
                        ),
                      );
                    }}
                    className="text-[11px]"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" disabled={isBusy} onClick={onClose}>
                Đóng
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={submitLiquidationMutation.isPending}
                disabled={isBusy}
              >
                {actions.canUpdateDisputed ? 'Cập nhật & gửi lại' : 'Lập bảng thanh lý'}
              </Button>
            </div>
          </form>
        )}
      </div>

      {(liqQuery.isLoading ||
        liqQuery.isError ||
        (!actions.canCreateLiquidation && !actions.canUpdateDisputed)) && (
        <div className="flex justify-end border-t border-border-subtle bg-white px-6 py-3.5">
          <Button type="button" variant="ghost" disabled={isBusy} onClick={onClose}>
            Đóng
          </Button>
        </div>
      )}
    </Modal>
  );
};

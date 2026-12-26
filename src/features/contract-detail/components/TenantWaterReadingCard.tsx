import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Droplets, Lock, Trash2, Upload } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { getCurrentIctBillingMonth } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import type { MeterReadingDTO } from '@/features/meters-invoices/types';
import { resolveSuggestedPreviousReading } from '@/features/meters-invoices/utils/pr3bMetersMappers';
import { useAuth } from '@/hooks/useAuth';
import { validateImageUploadFile } from '@/utils/contractValidators';

const LOCKED_INVOICE_STATUSES = new Set(['ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE']);

export interface TenantWaterReadingCardProps {
  contract: ContractDetailDTO;
}

export const TenantWaterReadingCard: React.FC<TenantWaterReadingCardProps> = ({ contract }) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [billingMonth, setBillingMonth] = useState(() => getCurrentIctBillingMonth());
  const [currentValue, setCurrentValue] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!photo) {
      setPhotoPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const readingsQuery = useQuery({
    queryKey: ['meters-invoices', userId, 'room-water', contract.roomId],
    queryFn: ({ signal }) =>
      metersInvoicesApi.listRoomMeterReadings(
        contract.roomId,
        { meterType: 'WATER', page: 1, limit: 12 },
        signal,
      ),
    staleTime: 30_000,
  });

  const invoiceLockQuery = useQuery({
    queryKey: ['meters-invoices', userId, 'contract-invoice-lock', contract.id, billingMonth],
    queryFn: ({ signal }) =>
      metersInvoicesApi.listInvoices(
        { contractId: contract.id, billingMonth, invoiceType: 'MONTHLY', page: 1, limit: 5 },
        signal,
      ),
    enabled: /^\d{4}-(0[1-9]|1[0-2])$/.test(billingMonth),
    staleTime: 30_000,
  });

  const readings: MeterReadingDTO[] = useMemo(
    () => readingsQuery.data?.items ?? [],
    [readingsQuery.data?.items],
  );

  const existingForMonth = useMemo(
    () => readings.find((item) => item.billingMonth === billingMonth) ?? null,
    [readings, billingMonth],
  );

  const previousReading = useMemo(
    () =>
      resolveSuggestedPreviousReading(
        readings,
        'WATER',
        contract.handoverRecord
          ? {
              electricityE0: Number(contract.handoverRecord.electricityE0),
              waterW0: Number(contract.handoverRecord.waterW0),
            }
          : null,
        billingMonth,
      ),
    [readings, contract.handoverRecord, billingMonth],
  );

  const lockedInvoice = useMemo(
    () =>
      (invoiceLockQuery.data?.items ?? []).find((inv) =>
        LOCKED_INVOICE_STATUSES.has(inv.status),
      ) ?? null,
    [invoiceLockQuery.data?.items],
  );

  const clearPhoto = () => {
    setPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const submitMutation = useMutation({
    mutationFn: () =>
      metersInvoicesApi.recordMeterReading(contract.id, {
        billingMonth,
        meterType: 'WATER',
        currentValue: currentValue.trim(),
        photo,
      }),
    onSuccess: async (res) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['meters-invoices', userId, 'room-water', contract.roomId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['meters-invoices', userId, 'contract-invoice-lock', contract.id, billingMonth],
        }),
      ]);
      setCurrentValue('');
      clearPhoto();
      setErrorMsg('');
      setNotice(
        `Đã ghi nhận chỉ số nước tháng ${billingMonth}: ${res.meterReading.previousValue} → ${res.meterReading.currentValue} m³ (tiêu thụ ${res.usage} m³).`,
      );
    },
    onError: (err: Error) => {
      setNotice('');
      setErrorMsg(err.message || 'Không thể ghi nhận chỉ số nước.');
    },
  });

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      clearPhoto();
      return;
    }
    const validationErr = validateImageUploadFile(file, 'ảnh đồng hồ nước');
    if (validationErr) {
      setErrorMsg(validationErr);
      clearPhoto();
      return;
    }
    setErrorMsg('');
    setPhoto(file);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitMutation.isPending || lockedInvoice) return;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(billingMonth)) {
      setErrorMsg('Kỳ tháng ghi nhận phải đúng định dạng YYYY-MM.');
      return;
    }
    const raw = currentValue.trim();
    if (!raw || !/^\d+(\.\d{1,3})?$/.test(raw)) {
      setErrorMsg('Vui lòng nhập chỉ số nước hợp lệ (không âm, tối đa 3 chữ số thập phân).');
      return;
    }
    const numericVal = Number(raw);
    if (previousReading !== null && numericVal < previousReading) {
      setErrorMsg(
        `Chỉ số nước mới (${numericVal}) không được nhỏ hơn chỉ số kỳ trước (${previousReading}).`,
      );
      return;
    }
    setErrorMsg('');
    submitMutation.mutate();
  };

  return (
    <section
      aria-labelledby="tenant-water-reading-heading"
      className="rounded-lg border border-sky-200 bg-surface-card p-5 shadow-soft-xs space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <Droplets className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="tenant-water-reading-heading"
              className="text-sm font-semibold text-text-primary"
            >
              Ghi nhận chỉ số nước hàng tháng
            </h2>
            <p className="text-[11px] text-text-muted">
              Người thuê chỉ nhập chỉ số nước (WATER). Nếu bỏ trống, hóa đơn sẽ tạm tính 5m³/tháng.
            </p>
          </div>
        </div>
        {existingForMonth && !lockedInvoice && (
          <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
            Đã nhập tháng {billingMonth}: {existingForMonth.currentValue} m³
          </span>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
        >
          {notice}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-md border border-danger-border bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      {lockedInvoice && (
        <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-900">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Hóa đơn kỳ <strong>{billingMonth}</strong> đã được phát hành ({lockedInvoice.status}) — không thể cập nhật lại chỉ số nước.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="tenant-water-month"
              className="mb-1 block text-xs font-medium text-text-secondary"
            >
              Kỳ tháng (YYYY-MM)
            </label>
            <input
              id="tenant-water-month"
              type="month"
              value={billingMonth}
              onChange={(event) => {
                setBillingMonth(event.target.value);
                setNotice('');
                setErrorMsg('');
              }}
              className="h-9 w-full rounded-sm border border-border-subtle bg-white px-2.5 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-1 block text-xs font-medium text-text-secondary">
              Chỉ số trước (m³)
            </span>
            <div className="flex h-9 items-center rounded-sm border border-border-subtle bg-canvas px-3 text-xs font-bold tabular-nums text-text-secondary">
              {previousReading !== null ? `${previousReading} m³` : 'Chưa có mốc trước'}
            </div>
          </div>

          <div>
            <label
              htmlFor="tenant-water-value"
              className="mb-1 block text-xs font-medium text-text-secondary"
            >
              Chỉ số nước mới (m³)
            </label>
            <input
              id="tenant-water-value"
              type="number"
              min={0}
              step="0.001"
              disabled={Boolean(lockedInvoice) || submitMutation.isPending}
              value={currentValue}
              onChange={(event) => setCurrentValue(event.target.value)}
              placeholder={previousReading !== null ? `>= ${previousReading}` : 'Ví dụ: 25'}
              className="h-9 w-full rounded-sm border border-border-subtle bg-white px-3 text-xs font-semibold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none disabled:bg-canvas"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border-subtle bg-white px-3 text-xs font-medium text-text-primary hover:bg-canvas cursor-pointer">
              <Camera className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
              {photo ? 'Đổi ảnh đồng hồ' : 'Ảnh đồng hồ (tùy chọn)'}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={Boolean(lockedInvoice) || submitMutation.isPending}
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
            {photo && (
              <button
                type="button"
                onClick={clearPhoto}
                className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Gỡ ảnh
              </button>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={Boolean(lockedInvoice) || submitMutation.isPending}
            isLoading={submitMutation.isPending}
            className="bg-sky-600 hover:bg-sky-700"
          >
            <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Gửi chỉ số nước
          </Button>
        </div>

        {photoPreviewUrl && (
          <div className="flex items-center gap-3 rounded-md border border-border-subtle bg-canvas p-2.5">
            <img
              src={photoPreviewUrl}
              alt="Xem trước ảnh đồng hồ nước"
              className="h-16 w-24 rounded object-cover"
            />
            <span className="text-[11px] text-text-muted">
              Lưu ý: khi cập nhật lại chỉ số mà không đính kèm ảnh mới, ảnh cũ sẽ được xóa khỏi bản ghi tháng này.
            </span>
          </div>
        )}
      </form>

      {readings.length > 0 && (
        <div className="border-t border-border-subtle pt-3 space-y-2">
          <h3 className="text-xs font-semibold text-text-secondary">Lịch sử chỉ số nước gần đây</h3>
          <ul className="divide-y divide-border-subtle text-xs">
            {readings.slice(0, 6).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="space-y-0.5">
                  <span className="font-semibold text-text-primary">
                    Tháng {item.billingMonth ?? item.recordedAt.slice(0, 7)}
                  </span>
                  <span className="ml-2 text-text-muted tabular-nums">
                    {item.previousValue} → {item.currentValue} m³ (+{item.usage} m³)
                  </span>
                </div>
                {item.photoUrl ? (
                  <a
                    href={item.photoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-brand-500 hover:underline"
                  >
                    Xem ảnh
                  </a>
                ) : (
                  <span className="text-[11px] text-text-muted">Không đính kèm ảnh</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default TenantWaterReadingCard;

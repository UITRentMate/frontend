import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Lock, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import {
  getCurrentIctBillingMonth,
  toIctDateIso,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type { MeterReadingDTO } from '@/features/meters-invoices/types';
import { resolveSuggestedPreviousReading } from '@/features/meters-invoices/utils/pr3bMetersMappers';
import { getInvoiceStatusLabelVi } from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';
import { validateImageUploadFile } from '@/utils/contractValidators';

import type { TenantWaterReadingCardProps } from '../types';

const LOCKED_INVOICE_STATUSES = new Set(['ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE']);

export const TenantWaterReadingCard: React.FC<TenantWaterReadingCardProps> = ({ contract }) => {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [billingMonth, setBillingMonth] = useState(() => getCurrentIctBillingMonth());
  const [currentValue, setCurrentValue] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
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
    queryKey: metersInvoicesKeys.roomWater(userId, contract.roomId),
    queryFn: ({ signal }) =>
      metersInvoicesApi.listRoomMeterReadings(
        contract.roomId,
        { meterType: 'WATER', page: 1, limit: 12 },
        signal,
      ),
    staleTime: 30_000,
  });

  const invoiceLockQuery = useQuery({
    queryKey: metersInvoicesKeys.contractInvoiceLock(userId, contract.id, billingMonth),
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
          queryKey: metersInvoicesKeys.roomWater(userId, contract.roomId),
        }),
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.contractInvoiceLock(userId, contract.id, billingMonth),
        }),
      ]);
      setCurrentValue('');
      clearPhoto();
      setErrorMsg('');
      toast.success(
        `Đã ghi nhận chỉ số nước tháng ${billingMonth}: ${res.meterReading.previousValue} → ${res.meterReading.currentValue} m³ (tiêu thụ ${res.usage} m³).`,
      );
    },
    onError: (err: Error) => {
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
    if (!raw || !/^\d{1,9}(\.\d{1,3})?$/.test(raw)) {
      setErrorMsg('Vui lòng nhập chỉ số nước hợp lệ (0–999.999.999, tối đa 3 chữ số thập phân).');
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
      className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="tenant-water-reading-heading"
            className="text-base font-bold tracking-tight text-ink"
          >
            Ghi chỉ số nước hàng tháng
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Nếu bỏ trống, hóa đơn tạm tính 5 m³/tháng.
          </p>
        </div>
        {existingForMonth && !lockedInvoice && (
          <span className="text-xs font-medium text-brand tabular-nums">
            Đã nhập tháng {billingMonth}: {existingForMonth.currentValue} m³
          </span>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      {lockedInvoice && (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Lock className="size-3.5 shrink-0 text-soft" aria-hidden="true" />
          <span>
            Hóa đơn kỳ <strong className="font-semibold text-ink">{billingMonth}</strong>{' '}
            {getInvoiceStatusLabelVi(lockedInvoice.status).toLocaleLowerCase('vi')} — không thể sửa chỉ số.
          </span>
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="tenant-water-month"
              className="mb-1 block text-xs font-medium text-text-secondary"
            >
              Kỳ tháng
            </label>
            <input
              id="tenant-water-month"
              type="month"
              value={billingMonth}
              onChange={(event) => {
                setBillingMonth(event.target.value);
                setErrorMsg('');
              }}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-ink focus:border-brand focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-1 block text-xs font-medium text-text-secondary">
              Chỉ số trước (m³)
            </span>
            <div className="flex h-9 items-center rounded-lg border border-zinc-200 bg-[#FAFAFA] px-3 text-xs font-semibold tabular-nums text-muted">
              {previousReading !== null ? `${previousReading} m³` : 'Chưa có'}
            </div>
          </div>

          <div>
            <label
              htmlFor="tenant-water-value"
              className="mb-1 block text-xs font-medium text-text-secondary"
            >
              Chỉ số mới (m³)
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
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold tabular-nums text-ink focus:border-brand focus:outline-none disabled:bg-[#FAFAFA]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-ink hover:bg-zinc-50 cursor-pointer">
              <Camera className="size-3.5 text-muted" aria-hidden="true" />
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
          >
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
              Ảnh mới sẽ thay thế ảnh đồng hồ nước hiện tại của kỳ {billingMonth}.
            </span>
          </div>
        )}
        {existingForMonth?.photoUrl && !photo && !lockedInvoice && (
          <p className="rounded-md border border-warning-border bg-warning-soft px-3 py-2 text-[11px] text-warning-text">
            Lưu ý: khi cập nhật lại chỉ số tháng {billingMonth} mà không đính kèm ảnh mới, ảnh đồng
            hồ nước cũ sẽ bị xóa khỏi bản ghi tháng này.
          </p>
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
                    Tháng {item.billingMonth ?? toIctDateIso(item.recordedAt).slice(0, 7)}
                  </span>
                  <span className="ml-2 text-text-muted tabular-nums">
                    {item.previousValue} → {item.currentValue} m³ (+{item.usage} m³)
                  </span>
                </div>
                {item.photoUrl ? (
                  <a
                    href={item.photoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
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

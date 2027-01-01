import React, { useEffect, useState } from 'react';
import { BellRing, Building2, Calendar, CalendarCheck2, CalendarDays, CreditCard, Eye, EyeOff, FileText, MapPin, UserMinus, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import {
  formatResidenceMissingFieldLabel,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { maskIdCardNumber } from '@/utils/maskPii';

import type { LiveResidentDetailDrawerProps } from '../types';

export const ResidentDetailDrawer: React.FC<LiveResidentDetailDrawerProps> = ({
  resident,
  isPending,
  serverError,
  onClose,
  onOpenCt01,
  onRemindMissing,
  onRemoveCoResident,
}) => {
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [isIdCardRevealed, setIsIdCardRevealed] = useState(false);

  useEffect(() => {
    setConfirmRemove(false);
    setIsIdCardRevealed(false);
  }, [resident?.userId, resident?.contractId]);

  if (!resident) {
    return null;
  }

  const isContractHolder = resident.residentRole === 'CONTRACT_HOLDER';
  const hasIdCard = Boolean(resident.idCardNumber?.trim());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết cư dân ${resident.fullName}`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-brand-900/40 backdrop-blur-xs"
        onClick={() => {
          if (!isPending) onClose();
        }}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-border-subtle bg-white shadow-soft-lg">
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-6 py-4">
          <div className="space-y-0.5">
            <h2 className="font-heading text-lg font-bold text-text-primary">
              {resident.fullName}
            </h2>
            <p className="text-xs text-text-muted">
              Phòng {resident.roomCode} · {isContractHolder ? 'Chủ hợp đồng' : 'Người ở cùng'} ·{' '}
              {resident.phone}
            </p>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label="Đóng ngăn chi tiết"
            className="cursor-pointer rounded-sm p-1.5 text-text-muted hover:bg-canvas hover:text-text-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5 text-xs [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']">
          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="!mb-0">Thông tin khai báo tạm trú</h3>
              <span
                className={`inline-flex items-center gap-1.5 rounded-pill border border-border-subtle px-2.5 py-0.5 text-[11px] font-medium ${
                  resident.isComplete
                    ? 'bg-success-soft text-secondary-700'
                    : 'bg-warning-soft text-warning-text'
                }`}
              >
                {resident.isComplete
                  ? 'Đủ dữ liệu CT01'
                  : `Thiếu ${resident.missingFields.length} trường`}
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                  Ngày sinh
                </dt>
                <dd className="mt-1 font-semibold tabular-nums text-text-primary">
                  {resident.dateOfBirth || 'Chưa cập nhật'}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <CalendarCheck2 className="size-3.5 shrink-0" aria-hidden="true" />
                  Ngày vào ở
                </dt>
                <dd className="mt-1 font-semibold tabular-nums text-text-primary">
                  {resident.moveInDate}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <CreditCard className="size-3.5 shrink-0" aria-hidden="true" />
                  Số CCCD
                </dt>
                <dd className="mt-1 flex items-center justify-between gap-2 font-mono font-bold tabular-nums text-text-primary">
                  <span>
                    {hasIdCard
                      ? isIdCardRevealed
                        ? resident.idCardNumber
                        : maskIdCardNumber(resident.idCardNumber)
                      : 'Chưa cập nhật'}
                  </span>
                  {hasIdCard && (
                    <button
                      type="button"
                      onClick={() => setIsIdCardRevealed((prev) => !prev)}
                      aria-label={isIdCardRevealed ? 'Ẩn số CCCD' : 'Hiện số CCCD'}
                      aria-pressed={isIdCardRevealed}
                      className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-muted hover:bg-white hover:text-text-primary"
                    >
                      {isIdCardRevealed ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                  Ngày cấp CCCD
                </dt>
                <dd className="mt-1 font-semibold tabular-nums text-text-primary">
                  {resident.idCardIssuedDate || 'Chưa cập nhật'}
                </dd>
              </div>
              <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5 sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                  <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
                  Nơi cấp CCCD
                </dt>
                <dd className="mt-1 font-semibold text-text-primary">
                  {resident.idCardIssuedPlace || 'Chưa cập nhật'}
                </dd>
              </div>
            </dl>
          </section>

          <section>
            <h3>Địa chỉ thường trú</h3>
            <div className="flex items-start gap-2 rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <p className="font-semibold leading-relaxed text-text-primary">
                {resident.address || 'Chưa cập nhật'}
              </p>
            </div>
          </section>

          {!resident.isComplete && (
            <section>
              <h3>Cần bổ sung hồ sơ</h3>
              <div className="space-y-2.5 rounded-sm border border-warning-border bg-warning-soft px-3.5 py-3">
                <p className="text-warning-text">
                  {resident.missingFields.map(formatResidenceMissingFieldLabel).join(', ')}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => onRemindMissing(resident.userId)}
                  className="border-warning-border! bg-white text-warning-text hover:bg-warning-soft"
                >
                  <BellRing className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Gửi nhắc bổ sung CCCD
                </Button>
              </div>
            </section>
          )}

          {!isContractHolder && confirmRemove && (
            <section>
              <h3>Xác nhận gỡ cư dân</h3>
              <div className="space-y-2.5 rounded-sm border border-danger-border bg-danger-soft p-3.5">
                <p className="font-medium text-danger">
                  Gỡ {resident.fullName} khỏi phòng {resident.roomCode}?
                </p>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => setConfirmRemove(false)}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={isPending}
                    onClick={() => onRemoveCoResident(resident.contractId, resident.userId)}
                    className="bg-danger text-white hover:opacity-90"
                  >
                    Xác nhận gỡ
                  </Button>
                </div>
              </div>
            </section>
          )}

          {serverError && (
            <p role="alert" className="text-xs font-medium text-danger">
              {serverError}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-white px-6 py-3.5">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenCt01(resident)}
            >
              <FileText className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Xem CT01
            </Button>
            {!isContractHolder && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => setConfirmRemove(true)}
                className="border-danger-border! text-danger hover:bg-danger-soft"
              >
                <UserMinus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Gỡ
              </Button>
            )}
          </div>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </aside>
    </div>
  );
};

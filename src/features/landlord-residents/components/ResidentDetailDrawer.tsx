import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, FileText, MapPin, UserMinus, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import {
  formatResidenceMissingFieldLabel,
} from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import type { ResidenceReportItemDTO } from '@/features/residence-reports/types';

export interface LiveResidentDetailDrawerProps {
  resident: ResidenceReportItemDTO | null;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onOpenCt01: (resident: ResidenceReportItemDTO) => void;
  onRemindMissing: (residentUserId: string) => void;
  onRemoveCoResident: (contractId: string, residentUserId: string) => void;
}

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

  useEffect(() => {
    setConfirmRemove(false);
  }, [resident?.userId, resident?.contractId]);

  if (!resident) {
    return null;
  }

  const isContractHolder = resident.residentRole === 'CONTRACT_HOLDER';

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

      <aside className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-slate-200 bg-slate-50 shadow-soft-lg">
        <div className="border-b border-slate-200 bg-white px-6 py-5 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">
              Phòng {resident.roomCode}
            </span>
            <h2 className="font-heading text-lg font-bold text-text-primary">
              {resident.fullName}
            </h2>
            <p className="text-xs text-text-muted">
              {isContractHolder ? 'Chủ hợp đồng' : 'Người ở cùng'} • {resident.phone}
            </p>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label="Đóng ngăn chi tiết"
            className="rounded-xl p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-xs">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-soft-sm">
            <div className="flex items-center justify-between">
              <span className="font-heading text-[11px] font-bold uppercase tracking-wider text-text-muted">
                Thông tin khai báo tạm trú
              </span>
              {resident.isComplete ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Đủ dữ liệu CT01
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  Thiếu {resident.missingFields.length} trường
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-text-muted">Ngày sinh</div>
                <div className="mt-0.5 font-semibold text-text-primary">
                  {resident.dateOfBirth || 'Chưa cập nhật'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-text-muted">Ngày vào ở</div>
                <div className="mt-0.5 font-semibold text-text-primary">
                  {resident.moveInDate}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-text-muted">Số CCCD</div>
                <div className="mt-0.5 font-mono font-bold text-text-primary">
                  {resident.idCardNumber || 'Chưa cập nhật'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-text-muted">Ngày cấp CCCD</div>
                <div className="mt-0.5 font-semibold text-text-primary">
                  {resident.idCardIssuedDate || 'Chưa cập nhật'}
                </div>
              </div>
            </div>

            <div>
              <div className="text-[11px] text-text-muted">Nơi cấp CCCD</div>
              <div className="mt-0.5 font-semibold text-text-primary">
                {resident.idCardIssuedPlace || 'Chưa cập nhật'}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2.5">
              <div className="text-[11px] text-text-muted">Địa chỉ thường trú</div>
              <div className="mt-0.5 flex items-start gap-1.5 font-semibold text-text-primary">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                <span>{resident.address || 'Chưa cập nhật'}</span>
              </div>
            </div>

            {!resident.isComplete && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2">
                <p className="font-semibold text-amber-900">
                  Cần bổ sung:{' '}
                  {resident.missingFields.map(formatResidenceMissingFieldLabel).join(', ')}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => onRemindMissing(resident.userId)}
                  className="border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
                >
                  <BellRing className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Gửi nhắc bổ sung CCCD
                </Button>
              </div>
            )}
          </section>

          {!isContractHolder && confirmRemove && (
            <section className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2.5">
              <p className="font-semibold text-rose-800">
                Xác nhận gỡ {resident.fullName} khỏi phòng {resident.roomCode}?
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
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
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Xác nhận gỡ
                </Button>
              </div>
            </section>
          )}

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-medium text-rose-700"
            >
              {serverError}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-6 py-4">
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
                className="border-rose-200 text-rose-600 hover:bg-rose-50"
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

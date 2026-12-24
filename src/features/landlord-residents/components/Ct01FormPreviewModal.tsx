import React from 'react';
import { CheckCircle2, FileText, Printer, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import type { Ct01FormPreviewModalProps } from '../types';
import { formatIsoToDisplayDate } from '../utils/helpers';

export const Ct01FormPreviewModal: React.FC<Ct01FormPreviewModalProps> = ({
  resident,
  room,
  propertyName,
  isPending,
  onClose,
  onMarkSubmitted,
}) => {
  if (!resident) {
    return null;
  }

  return (
    <Modal
      isOpen={Boolean(resident)}
      onClose={onClose}
      size="xl"
      showCloseButton={false}
      ariaLabel={`Mẫu CT01 - ${resident.fullName}`}
      bodyClassName="p-0"
    >
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-text-primary">
              Tờ Khai Thay Đổi Thông Tin Cư Trú (Mẫu CT01)
            </h2>
            <p className="text-xs text-text-muted">
              Hồ sơ khai báo tạm trú nộp Công an khu vực • {resident.roomCode}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto px-6 py-5 text-xs">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft-sm space-y-4">
          <div className="text-center space-y-1">
            <div className="font-bold uppercase text-slate-900">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="italic underline underline-offset-4 text-slate-700">
              Độc lập – Tự do – Hạnh phúc
            </div>
            <h3 className="pt-2 font-heading text-sm font-extrabold uppercase text-slate-900">
              TỜ KHAI THAY ĐỔI THÔNG TIN CƯ TRÚ (MẪU CT01)
            </h3>
            <p className="text-[11px] text-text-muted">
              Kính gửi: Công an Phường / Xã quản lý địa bàn {propertyName}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-2">
            <div>
              <span className="text-text-muted">Họ và tên công dân:</span>
              <div className="font-heading font-bold text-text-primary">{resident.fullName}</div>
            </div>
            <div>
              <span className="text-text-muted">Ngày sinh / Giới tính:</span>
              <div className="font-semibold text-text-primary">
                {resident.birthDateDisplay} ({resident.gender})
              </div>
            </div>
            <div>
              <span className="text-text-muted">Số định danh cá nhân / CCCD:</span>
              <div className="font-mono font-bold text-text-primary">
                {resident.cccdFull || resident.cccdMasked || 'Chưa cập nhật'}
              </div>
            </div>
            <div>
              <span className="text-text-muted">Cơ quan cấp:</span>
              <div className="font-semibold text-text-primary">
                {resident.cccdIssuingAuthority}
              </div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-text-muted">Nơi thường trú:</span>
              <div className="font-semibold text-text-primary">{resident.permanentAddress}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-text-muted">Nơi đề nghị đăng ký tạm trú:</span>
              <div className="font-semibold text-brand-500">
                Phòng {resident.roomCode} ({resident.floorLabel}), {propertyName} — Từ ngày{' '}
                {formatIsoToDisplayDate(resident.moveInDateIso)}
                {room ? ` (Chủ hợp đồng: ${room.holderName})` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-text-primary hover:bg-slate-50 cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          In tờ khai CT01
        </button>

        <div className="flex items-center gap-2.5">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Đóng
          </Button>
          {resident.residenceStatus !== 'registered' && (
            <Button
              type="button"
              variant="primary"
              isLoading={isPending}
              onClick={() => {
                onMarkSubmitted(resident.id);
                onClose();
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white whitespace-nowrap"
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Đánh dấu đã nộp Công an
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

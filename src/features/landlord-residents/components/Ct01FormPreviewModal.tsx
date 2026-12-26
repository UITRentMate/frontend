import React from 'react';
import { FileText, Printer, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mapResidenceRowToCt01Preview } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import type { ResidenceReportItemDTO } from '@/features/residence-reports/types';

export interface LiveCt01FormPreviewModalProps {
  resident: ResidenceReportItemDTO | null;
  propertyName: string;
  propertyAddress: string;
  onClose: () => void;
}

export const Ct01FormPreviewModal: React.FC<LiveCt01FormPreviewModalProps> = ({
  resident,
  propertyName,
  propertyAddress,
  onClose,
}) => {
  if (!resident) {
    return null;
  }

  const ct01 = mapResidenceRowToCt01Preview(resident);

  return (
    <Modal
      isOpen={Boolean(resident)}
      onClose={onClose}
      size="xl"
      showCloseButton={false}
      ariaLabel={`Mẫu CT01 - ${ct01.fullName}`}
      bodyClassName="p-0"
    >
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading text-base font-bold text-text-primary">
              Bản xem trước tờ khai CT01
            </h2>
            <p className="text-xs text-text-muted">
              Phòng {ct01.roomCode} • Dữ liệu tổng hợp trực tiếp từ hồ sơ người thuê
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
        {!ct01.isComplete && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 font-medium text-amber-900">
            Hồ sơ còn thiếu: <strong>{ct01.missingLabels.join(', ')}</strong>. Vui lòng nhắc cư dân cập nhật trên trang hồ sơ cá nhân trước khi nộp.
          </div>
        )}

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
              Khu trọ: {propertyName} ({propertyAddress})
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-2">
            <div>
              <span className="text-text-muted">Họ và tên công dân:</span>
              <div className="font-heading font-bold text-text-primary">{ct01.fullName}</div>
            </div>
            <div>
              <span className="text-text-muted">Vai trò cư trú:</span>
              <div className="font-semibold text-text-primary">{ct01.roleLabel}</div>
            </div>
            <div>
              <span className="text-text-muted">Ngày sinh:</span>
              <div className="font-semibold text-text-primary">{ct01.dateOfBirth}</div>
            </div>
            <div>
              <span className="text-text-muted">Số điện thoại:</span>
              <div className="font-semibold text-text-primary">{ct01.phone}</div>
            </div>
            <div>
              <span className="text-text-muted">Số CCCD:</span>
              <div className="font-mono font-bold text-text-primary">{ct01.idCardNumber}</div>
            </div>
            <div>
              <span className="text-text-muted">Ngày cấp CCCD:</span>
              <div className="font-semibold text-text-primary">{ct01.idCardIssuedDate}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-text-muted">Nơi cấp CCCD:</span>
              <div className="font-semibold text-text-primary">{ct01.idCardIssuedPlace}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-text-muted">Nơi thường trú:</span>
              <div className="font-semibold text-text-primary">{ct01.address}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="text-text-muted">Nơi đề nghị đăng ký tạm trú:</span>
              <div className="font-semibold text-brand-500">
                Phòng {ct01.roomCode}, {propertyName} ({propertyAddress}) — Từ ngày {ct01.moveInDate}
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

        <Button type="button" variant="primary" size="sm" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </Modal>
  );
};

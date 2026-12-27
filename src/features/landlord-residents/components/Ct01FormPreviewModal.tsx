import React from 'react';
import { Building2, Calendar, CalendarDays, CreditCard, Home, MapPin, Phone, Printer, ShieldCheck, User } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mapResidenceRowToCt01Preview } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';

import type { LiveCt01FormPreviewModalProps } from '../types';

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
      title="Bản Xem Trước Tờ Khai CT01"
      description={`Phòng ${ct01.roomCode} · ${propertyName}`}
      size="xl"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="gap-1.5"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            In tờ khai CT01
          </Button>
          <Button type="button" variant="primary" onClick={onClose}>
            Đóng
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-xs [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']">
        {!ct01.isComplete && (
          <p className="rounded-sm border border-warning-border bg-warning-soft px-3.5 py-2.5 font-medium text-warning-text">
            Hồ sơ còn thiếu: <strong>{ct01.missingLabels.join(', ')}</strong>. Nhắc cư dân cập nhật
            trên trang hồ sơ cá nhân trước khi nộp.
          </p>
        )}

        <section>
          <h3>Quốc hiệu &amp; Tiêu đề biểu mẫu</h3>
          <div className="rounded-sm border border-border-subtle bg-canvas/40 px-4 py-3 text-center space-y-1">
            <div className="font-bold uppercase text-text-primary">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="italic underline underline-offset-4 text-text-secondary">
              Độc lập – Tự do – Hạnh phúc
            </div>
            <p className="pt-1.5 font-heading text-sm font-bold uppercase text-text-primary">
              TỜ KHAI THAY ĐỔI THÔNG TIN CƯ TRÚ (MẪU CT01)
            </p>
          </div>
        </section>

        <section>
          <h3>Thông tin công dân</h3>
          <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <User className="size-3.5 shrink-0" aria-hidden="true" />
                Họ và tên
              </dt>
              <dd className="mt-1 font-heading font-bold text-text-primary">{ct01.fullName}</dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                Vai trò cư trú
              </dt>
              <dd className="mt-1 font-semibold text-text-primary">{ct01.roleLabel}</dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                Ngày sinh
              </dt>
              <dd className="mt-1 font-semibold tabular-nums text-text-primary">{ct01.dateOfBirth}</dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                Số điện thoại
              </dt>
              <dd className="mt-1 font-semibold tabular-nums text-text-primary">{ct01.phone}</dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <CreditCard className="size-3.5 shrink-0" aria-hidden="true" />
                Số CCCD
              </dt>
              <dd className="mt-1 font-mono font-bold text-text-primary">{ct01.idCardNumber}</dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                Ngày cấp CCCD
              </dt>
              <dd className="mt-1 font-semibold tabular-nums text-text-primary">{ct01.idCardIssuedDate}</dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5 sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
                Nơi cấp CCCD
              </dt>
              <dd className="mt-1 font-semibold text-text-primary">{ct01.idCardIssuedPlace}</dd>
            </div>
          </dl>
        </section>

        <section>
          <h3>Địa chỉ thường trú &amp; tạm trú</h3>
          <dl className="grid grid-cols-1 gap-2.5">
            <div className="rounded-xl border border-border-subtle bg-canvas/70 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-text-muted">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                Nơi thường trú
              </dt>
              <dd className="mt-1 font-semibold text-text-primary">{ct01.address}</dd>
            </div>
            <div className="rounded-xl border border-brand-200 bg-brand-50/50 px-3.5 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] text-brand-600">
                <Home className="size-3.5 shrink-0" aria-hidden="true" />
                Nơi đề nghị đăng ký tạm trú
              </dt>
              <dd className="mt-1 font-semibold text-brand-600">
                Phòng {ct01.roomCode}, {propertyName} ({propertyAddress}) — Từ ngày {ct01.moveInDate}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </Modal>
  );
};

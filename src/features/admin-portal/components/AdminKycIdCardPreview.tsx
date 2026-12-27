import { Fingerprint, ShieldCheck } from 'lucide-react';

import { UserAvatar } from '@/components/ui';

import type { AdminKycIdCardPreviewProps } from '../types';
import { maskNationalId } from '../utils/helpers';

export function AdminKycIdCardPreview({
  document,
  applicantName,
  zoomPercent,
  rotationDeg,
  showWatermark,
  maskSensitiveId,
}: AdminKycIdCardPreviewProps) {
  const scale = zoomPercent / 100;
  const displayedNumber = maskSensitiveId ? maskNationalId(document.number) : document.number;

  return (
    <div className="flex justify-center overflow-auto rounded-2xl bg-canvas/70 p-4 sm:p-6">
      <div
        className="flex w-full max-w-[540px] flex-col gap-4 transition-transform duration-200"
        style={{
          transform: `scale(${scale}) rotate(${rotationDeg}deg)`,
          transformOrigin: 'center center',
        }}
      >
        {/* Front Side */}
        <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          {showWatermark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <span className="-rotate-18 whitespace-nowrap text-lg font-bold uppercase tracking-[0.22em] text-brand-500/10 select-none">
                RENTMATE • CHỈ DÙNG ĐỐI SOÁT
              </span>
            </div>
          )}

          <div className="relative flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="text-center flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                Cộng hòa Xã hội Chủ nghĩa Việt Nam
              </p>
              <p className="text-[10px] text-text-muted">Độc lập – Tự do – Hạnh phúc</p>
              <p className="mt-1 font-heading text-sm font-bold tracking-wide text-brand-600">
                CĂN CƯỚC CÔNG DÂN
              </p>
            </div>
            <span
              className="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-md border border-warning-border bg-warning-soft text-[10px] font-bold text-warning-text"
              title="Chip điện tử"
            >
              CHIP
            </span>
          </div>

          <div className="relative mt-4 grid grid-cols-[100px_1fr] gap-4 sm:grid-cols-[116px_1fr]">
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border-subtle bg-canvas/80 p-3">
              <UserAvatar name={applicantName} sizeClassName="h-16 w-16 text-lg" />
              <span className="rounded bg-brand-900 px-2 py-0.5 text-[10px] font-semibold text-white">
                Mặt trước
              </span>
            </div>

            <dl className="flex flex-col gap-2 text-xs">
              <div>
                <dt className="text-[10px] font-semibold uppercase text-text-muted">Số / No.</dt>
                <dd className="font-mono text-sm font-bold tracking-wider text-brand-700">
                  {displayedNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase text-text-muted">
                  Họ và tên / Full name
                </dt>
                <dd className="font-heading text-sm font-bold text-text-primary">
                  {document.fullName}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-text-muted">Ngày sinh</dt>
                  <dd className="font-semibold text-text-primary">{document.dateOfBirth}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-text-muted">Giới tính</dt>
                  <dd className="font-semibold text-text-primary">{document.gender}</dd>
                </div>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase text-text-muted">Quê quán</dt>
                <dd className="font-medium text-text-secondary">{document.originPlace}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase text-text-muted">
                  Nơi thường trú
                </dt>
                <dd className="font-medium text-text-secondary">{document.residencePlace}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Back Side */}
        <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
          {showWatermark && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <span className="-rotate-18 whitespace-nowrap text-lg font-bold uppercase tracking-[0.22em] text-brand-500/10 select-none">
                RENTMATE • CHỈ DÙNG ĐỐI SOÁT
              </span>
            </div>
          )}

          <div className="relative flex items-start justify-between gap-4">
            <dl className="flex flex-1 flex-col gap-2 text-xs">
              <div>
                <dt className="text-[10px] font-semibold uppercase text-text-muted">
                  Đặc điểm nhận dạng
                </dt>
                <dd className="font-medium text-text-primary">{document.identifyingFeature}</dd>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-text-muted">Ngày cấp</dt>
                  <dd className="font-semibold text-text-primary">{document.issueDate}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase text-text-muted">
                    Có giá trị đến
                  </dt>
                  <dd className="font-semibold text-text-primary">{document.expiryDate}</dd>
                </div>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase text-text-muted">Nơi cấp</dt>
                <dd className="font-medium text-text-secondary">{document.issuedBy}</dd>
              </div>
            </dl>

            <div className="flex flex-col items-center gap-1 rounded-xl border border-danger-border/60 bg-danger-soft/50 px-3 py-2 text-danger">
              <Fingerprint className="h-9 w-9 opacity-80" />
              <span className="text-[10px] font-semibold">Vân tay</span>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-brand-900 px-4 py-3 font-mono text-[11px] leading-relaxed tracking-widest text-white/90">
            <p className="truncate">{document.mrzLine1}</p>
            <p className="truncate">{document.mrzLine2}</p>
            <p className="truncate">{document.mrzLine3}</p>
          </div>
        </div>

        <p className="inline-flex items-center gap-1.5 self-start rounded-full border border-border-subtle bg-white px-3 py-1 text-[11px] font-medium text-text-secondary">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
          Chế độ bảo vệ ảnh — chỉ phục vụ thẩm định nội bộ
        </p>
      </div>
    </div>
  );
}

import { Award } from 'lucide-react';

import type { AdminKycLicensePreviewProps } from '../types';
import { formatVndCurrency, maskNationalId } from '../utils/helpers';

export function AdminKycLicensePreview({
  document,
  zoomPercent,
  rotationDeg,
  showWatermark,
  maskSensitiveId,
}: AdminKycLicensePreviewProps) {
  const scale = zoomPercent / 100;

  return (
    <div className="flex justify-center overflow-auto rounded-2xl bg-canvas/70 p-4 sm:p-6">
      <div
        className="relative w-full max-w-[540px] overflow-hidden rounded-2xl border border-border-subtle bg-white p-6 shadow-soft-sm transition-transform duration-200"
        style={{
          transform: `scale(${scale}) rotate(${rotationDeg}deg)`,
          transformOrigin: 'center center',
        }}
      >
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

        <div className="relative flex flex-col gap-4 text-xs">
          <div className="border-b border-slate-100 pb-4 text-center">
            <span className="mx-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-danger-soft text-danger">
              <Award className="h-4 w-4" />
            </span>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
              Cộng hòa Xã hội Chủ nghĩa Việt Nam
            </p>
            <p className="text-[10px] text-text-muted">Độc lập – Tự do – Hạnh phúc</p>
            <p className="mt-1.5 text-[11px] font-semibold uppercase text-text-secondary">
              {document.issuingAuthority}
            </p>
            <h3 className="mt-2 font-heading text-base font-bold leading-snug text-rose-700">
              {document.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-text-secondary">
              <span>
                Số: <strong className="font-mono text-text-primary">{document.licenseNumber}</strong>
              </span>
              <span>
                Đăng ký lần đầu:{' '}
                <strong className="text-text-primary">{document.registeredDate}</strong>
              </span>
            </div>
            <p className="mt-1 text-[11px] text-text-secondary">
              Mã số thuế:{' '}
              <strong className="font-mono text-brand-700">{document.taxCode}</strong>
            </p>
          </div>

          <dl className="flex flex-col gap-2.5">
            <div className="grid grid-cols-[140px_1fr] gap-3 rounded-xl bg-slate-50/70 p-3">
              <dt className="font-medium text-text-muted">
                {document.documentKind === 'hkd' ? '1. Tên hộ kinh doanh:' : '1. Nội dung ủy quyền:'}
              </dt>
              <dd className="font-bold text-text-primary">{document.businessName}</dd>
            </div>

            <div className="grid grid-cols-[140px_1fr] gap-3 rounded-xl bg-slate-50/70 p-3">
              <dt className="font-medium text-text-muted">2. Địa điểm kinh doanh:</dt>
              <dd className="space-y-1 text-text-secondary">
                <p className="font-semibold text-text-primary">{document.businessAddress}</p>
                <p>SĐT: {document.businessPhone}</p>
                <p>Email: {document.businessEmail}</p>
              </dd>
            </div>

            <div className="grid grid-cols-[140px_1fr] gap-3 rounded-xl bg-slate-50/70 p-3">
              <dt className="font-medium text-text-muted">3. Ngành, nghề:</dt>
              <dd className="space-y-1">
                <p className="font-semibold text-text-primary">{document.industryText}</p>
                <p className="text-[11px] text-text-muted">{document.industryCodes}</p>
              </dd>
            </div>

            <div className="grid grid-cols-[140px_1fr] gap-3 rounded-xl bg-slate-50/70 p-3">
              <dt className="font-medium text-text-muted">4. Vốn kinh doanh:</dt>
              <dd>
                <p className="font-bold text-text-primary">
                  {formatVndCurrency(document.capitalVnd)}
                </p>
                <p className="text-[11px] italic text-text-muted">({document.capitalWords})</p>
              </dd>
            </div>

            <div className="grid grid-cols-[140px_1fr] gap-3 rounded-xl bg-slate-50/70 p-3">
              <dt className="font-medium text-text-muted">5. Người đại diện:</dt>
              <dd className="space-y-1 text-text-secondary">
                <p className="font-bold text-text-primary">{document.representativeName}</p>
                <p>Năm sinh: {document.representativeBirthYear}</p>
                <p>
                  Số CCCD:{' '}
                  <strong className="font-mono text-text-primary">
                    {maskSensitiveId
                      ? maskNationalId(document.representativeIdNumber)
                      : document.representativeIdNumber}
                  </strong>
                </p>
                <p>
                  Ngày cấp: {document.representativeIssueDate} ({document.representativeIssuedBy})
                </p>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

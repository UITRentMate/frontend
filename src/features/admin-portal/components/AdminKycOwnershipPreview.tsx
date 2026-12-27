import { AlertTriangle, CheckCircle2, Map } from 'lucide-react';

import type { AdminKycOwnershipPreviewProps } from '../types';
import { maskNationalId } from '../utils/helpers';

export function AdminKycOwnershipPreview({
  document,
  activePage,
  roomCount,
  zoomPercent,
  rotationDeg,
  showWatermark,
  maskSensitiveId,
  onChangePage,
}: AdminKycOwnershipPreviewProps) {
  if (document.isMissing) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-danger-border bg-danger-soft/40 p-8 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-danger shadow-soft-xs">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-heading text-base font-bold text-text-primary">
          Thiếu Sổ hồng / Giấy tờ quyền sở hữu
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-text-secondary">
          {document.missingNote ??
            'Ứng viên chưa tải lên tài liệu chứng minh quyền sở hữu hoặc hợp đồng ủy quyền hợp lệ.'}
        </p>
      </div>
    );
  }

  const scale = zoomPercent / 100;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-center overflow-auto rounded-2xl bg-canvas/70 p-4 sm:p-6">
        <div
          className="relative w-full max-w-[540px] overflow-hidden rounded-2xl border border-rose-200 bg-white p-6 shadow-soft-sm transition-transform duration-200"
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
              <span className="-rotate-18 whitespace-nowrap text-lg font-bold uppercase tracking-[0.22em] text-rose-500/10 select-none">
                RENTMATE • CHỈ DÙNG ĐỐI SOÁT
              </span>
            </div>
          )}

          {activePage === 1 ? (
            <div className="relative flex flex-col gap-4 text-xs">
              <div className="border-b border-rose-100 pb-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                  Cộng hòa Xã hội Chủ nghĩa Việt Nam
                </p>
                <p className="text-[10px] text-text-muted">Độc lập – Tự do – Hạnh phúc</p>
                <h3 className="mt-2 font-heading text-base font-bold text-rose-700">
                  GIẤY CHỨNG NHẬN
                </h3>
                <p className="text-[11px] font-semibold text-rose-600">
                  QUYỀN SỬ DỤNG ĐẤT, QUYỀN SỞ HỮU NHÀ Ở VÀ TÀI SẢN GẮN LIỀN VỚI ĐẤT
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-text-secondary">
                  <span>
                    Số phát hành:{' '}
                    <strong className="font-mono text-rose-700">{document.serialNumber}</strong>
                  </span>
                  <span>
                    Số vào sổ cấp GCN:{' '}
                    <strong className="font-mono text-text-primary">
                      {document.bookEntryNumber}
                    </strong>
                  </span>
                </div>
              </div>

              <section className="rounded-xl bg-slate-50/70 p-3.5">
                <h4 className="font-heading text-xs font-bold uppercase text-text-primary">
                  I. Người sử dụng đất, chủ sở hữu nhà ở
                </h4>
                <p className="mt-2 text-sm font-bold text-text-primary">{document.ownerName}</p>
                <div className="mt-1 grid grid-cols-1 gap-1 text-text-secondary sm:grid-cols-2">
                  <span>Năm sinh: {document.ownerBirthYear}</span>
                  <span>
                    Số CCCD:{' '}
                    {maskSensitiveId ? maskNationalId(document.ownerIdNumber) : document.ownerIdNumber}
                  </span>
                </div>
                <p className="mt-1 text-text-secondary">Địa chỉ ĐKTT: {document.ownerAddress}</p>
              </section>

              <section className="flex flex-col gap-2.5 rounded-xl bg-slate-50/70 p-3.5">
                <h4 className="font-heading text-xs font-bold uppercase text-text-primary">
                  II. Thửa đất, nhà ở và tài sản khác
                </h4>

                <div className="grid grid-cols-2 gap-2 text-text-secondary">
                  <span>
                    a) Thửa đất số: <strong className="text-text-primary">{document.plotNumber}</strong>
                  </span>
                  <span>
                    b) Tờ bản đồ số:{' '}
                    <strong className="text-text-primary">{document.mapSheetNumber}</strong>
                  </span>
                </div>
                <p className="text-text-secondary">
                  c) Địa chỉ: <strong className="text-text-primary">{document.address}</strong>
                </p>
                <div className="grid grid-cols-1 gap-1.5 text-text-secondary sm:grid-cols-2">
                  <span>
                    d) Diện tích: <strong className="text-text-primary">{document.areaM2} m²</strong>
                  </span>
                  <span>
                    e) Hình thức: <strong className="text-text-primary">{document.usageForm}</strong>
                  </span>
                </div>
                <p className="text-text-secondary">
                  f) Mục đích sử dụng:{' '}
                  <strong className="text-text-primary">{document.landPurpose}</strong>
                </p>
                <p className="text-text-secondary">g) Thời hạn sử dụng: {document.usageTerm}</p>

                <div className="mt-1 border-t border-slate-200 pt-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-text-primary">2. Nhà ở (Công trình hiện hữu)</span>
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                      {roomCount} phòng khép kín
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-text-secondary">
                    <span>Loại nhà: {document.houseType}</span>
                    <span>Số tầng: {document.floorsLabel}</span>
                    <span>Diện tích XD: {document.constructionAreaM2} m²</span>
                    <span>Diện tích sàn: {document.floorAreaM2} m²</span>
                    <span>Kết cấu: {document.structure}</span>
                    <span>Cấp CT: {document.grade}</span>
                  </div>
                </div>
              </section>

              <div className="flex items-end justify-between gap-3 pt-1">
                <div>
                  <p className="text-[11px] text-text-muted">Ngày cấp: {document.issuedDate}</p>
                  <p className="font-semibold text-text-primary">{document.issuedPlace}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-secondary-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Ký số hợp lệ
                  </span>
                </div>
                <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-dashed border-rose-400 text-center text-[9px] font-bold uppercase leading-tight text-rose-600">
                  <span>Sở TN</span>
                  <span>&amp; MT</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative flex flex-col gap-4 text-xs">
              <div className="flex items-center justify-between border-b border-rose-100 pb-3">
                <div>
                  <h3 className="font-heading text-sm font-bold text-text-primary">
                    Trang 2: Sơ đồ thửa đất &amp; Ghi chú
                  </h3>
                  <p className="text-[11px] text-text-muted">
                    Tờ bản đồ số {document.mapSheetNumber} • Thửa {document.plotNumber}
                  </p>
                </div>
                <Map className="h-5 w-5 text-brand-500" />
              </div>

              <svg
                viewBox="0 0 420 220"
                className="w-full rounded-xl border border-border-subtle bg-canvas/50"
                role="img"
                aria-label="Sơ đồ thửa đất minh họa"
              >
                {/* Road */}
                <rect x="20" y="170" width="380" height="32" rx="6" fill="#E2E8F0" />
                <text x="210" y="191" textAnchor="middle" fontSize="11" fill="#475569" fontWeight="600">
                  Đường nhựa hiện hữu (lộ giới 8m)
                </text>

                {/* Plot polygon */}
                <rect
                  x="95"
                  y="36"
                  width="230"
                  height="120"
                  rx="4"
                  fill="#EEF0FF"
                  stroke="#1B2CC1"
                  strokeWidth="2.5"
                />
                {/* Building footprint */}
                <rect
                  x="120"
                  y="54"
                  width="180"
                  height="86"
                  rx="4"
                  fill="#ECFDF5"
                  stroke="#10B981"
                  strokeWidth="1.5"
                  strokeDasharray="5 3"
                />
                <text x="210" y="92" textAnchor="middle" fontSize="12" fill="#091540" fontWeight="700">
                  Thửa {document.plotNumber} ({document.areaM2} m²)
                </text>
                <text x="210" y="112" textAnchor="middle" fontSize="10" fill="#047857" fontWeight="600">
                  Công trình xây dựng {document.constructionAreaM2} m²
                </text>

                {/* Dimensions */}
                <text x="210" y="28" textAnchor="middle" fontSize="10" fill="#1B2CC1" fontWeight="700">
                  12.50 m
                </text>
                <text x="80" y="100" textAnchor="end" fontSize="10" fill="#1B2CC1" fontWeight="700">
                  20.84 m
                </text>
                <text x="336" y="100" textAnchor="start" fontSize="10" fill="#1B2CC1" fontWeight="700">
                  20.84 m
                </text>

                {/* North arrow */}
                <g transform="translate(370, 44)">
                  <line x1="0" y1="18" x2="0" y2="-10" stroke="#091540" strokeWidth="2" />
                  <polygon points="0,-16 -5,-6 5,-6" fill="#091540" />
                  <text x="0" y="30" textAnchor="middle" fontSize="10" fill="#091540" fontWeight="700">
                    Bắc
                  </text>
                </g>
              </svg>

              <div className="rounded-xl bg-slate-50/70 p-3.5 text-text-secondary">
                <p className="font-semibold text-text-primary">Ghi chú biến động:</p>
                <p className="mt-1 leading-relaxed">
                  Không ghi nhận thế chấp, tranh chấp hoặc lệnh kê biên tại thời điểm đối soát.
                  Địa chỉ hiện trạng khớp 100% với khai báo đăng ký nhà trọ trên RentMate.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Page Switcher (Image #4) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChangePage(1)}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            activePage === 1
              ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
              : 'border-border-subtle bg-white text-text-secondary hover:border-brand-300'
          }`}
        >
          Trang 1: Pháp lý &amp; Chủ sở hữu
        </button>
        <button
          type="button"
          onClick={() => onChangePage(2)}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            activePage === 2
              ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
              : 'border-border-subtle bg-white text-text-secondary hover:border-brand-300'
          }`}
        >
          Trang 2: Sơ đồ thửa đất
        </button>
      </div>
    </div>
  );
}

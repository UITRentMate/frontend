import React from 'react';
import { CheckCircle2, Hourglass } from 'lucide-react';

import type { ContractA4LivePreviewProps } from '../types';
import {
  formatIsoToDisplayDate,
  formatVnd,
  numberToVietnameseWords,
} from '../utils/helpers';

export const ContractA4LivePreview: React.FC<ContractA4LivePreviewProps> = ({
  showHistory,
  displayCode,
  contract,
  form,
  propertyName,
  landlordName,
  landlordCccdMasked,
}) => {
  return (
    <div className="p-5 lg:col-span-7 lg:max-h-[72vh] lg:overflow-y-auto">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-secondary-700">
          <span className="h-2 w-2 rounded-full bg-secondary-500" aria-hidden="true" />
          {showHistory ? 'Nhật ký thay đổi & Ký số hợp đồng' : 'Xem trước A4 thời gian thực'}
        </span>
        <span className="text-[11px] text-text-muted">Trang 1 / 1 • Khổ A4 tiêu chuẩn</span>
      </div>

      {showHistory ? (
        <div className="rounded-[12px] border border-border-subtle bg-white p-5 shadow-soft-sm space-y-3">
          <h3 className="font-heading text-sm font-bold text-text-primary">
            Lịch sử thay đổi phiên bản ({displayCode})
          </h3>
          {(contract?.changeLogs ?? []).length === 0 ? (
            <p className="text-xs text-text-muted">
              Bản thảo mới đang được soạn thảo. Lịch sử sẽ được ghi lại ngay khi bạn lưu bản nháp
              hoặc ký số.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {contract?.changeLogs.map((log) => (
                <li
                  key={log.id}
                  className="rounded-xl border border-border-subtle bg-canvas/60 p-3 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold text-text-primary">
                    <span>{log.actor}</span>
                    <span className="text-[11px] text-text-muted">{log.timestamp}</span>
                  </div>
                  <p className="mt-1 text-text-secondary">{log.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <article className="rounded-[12px] border border-border-subtle bg-white p-6 sm:p-8 shadow-soft-md text-text-secondary space-y-5">
          {/* Vietnamese Legal Header */}
          <div className="text-center space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-primary">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="text-xs font-semibold italic underline underline-offset-4 text-text-secondary">
              Độc lập – Tự do – Hạnh phúc
            </div>
            <h3 className="pt-3 font-heading text-lg font-extrabold uppercase tracking-tight text-text-primary">
              HỢP ĐỒNG THUÊ PHÒNG TRỌ ĐIỆN TỬ
            </h3>
            <div className="text-[11px] font-semibold text-brand-500">Số: {displayCode}</div>
            <div className="text-[11px] italic text-text-muted">
              Hệ thống chứng thực số: Nền tảng Quản lý RentMate Landlord
            </div>
          </div>

          {/* Parties A & B */}
          <div className="space-y-2 rounded-xl border border-border-subtle bg-canvas/60 p-4 text-xs">
            <div className="space-y-1">
              <div className="font-bold uppercase text-text-primary">BÊN CHO THUÊ (BÊN A):</div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                <span>
                  <strong>Đại diện:</strong> Ông/Bà {landlordName}
                </span>
                <span>
                  <strong>CCCD số:</strong> {landlordCccdMasked}
                </span>
              </div>
              <div>
                <strong>Cơ sở:</strong> {propertyName}
              </div>
            </div>

            <div className="my-2 border-t border-border-subtle" />

            <div className="space-y-1">
              <div className="font-bold uppercase text-text-primary">BÊN THUÊ (BÊN B):</div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                <span>
                  <strong>Họ và tên:</strong> {form.tenantName}
                </span>
                <span>
                  <strong>CCCD số:</strong> {form.tenantCccd}
                </span>
                <span>
                  <strong>Điện thoại:</strong> {form.tenantPhone}
                </span>
                <span>
                  <strong>Email:</strong> {form.tenantEmail}
                </span>
              </div>
            </div>
          </div>

          {/* Clauses 1..4 */}
          <div className="space-y-3 text-xs leading-relaxed text-text-secondary">
            <div>
              <h4 className="font-heading font-bold uppercase text-text-primary">
                ĐIỀU 1: ĐỐI TƯỢNG VÀ THỜI HẠN THUÊ
              </h4>
              <p className="mt-1">
                Bên A đồng ý cho Bên B thuê phòng số <strong>{form.roomCode}</strong> thuộc{' '}
                {propertyName}. Thời hạn hợp đồng là <strong>{form.durationMonths} tháng</strong> kể
                từ ngày <strong>{formatIsoToDisplayDate(form.startDateIso)}</strong> đến hết ngày{' '}
                <strong>{formatIsoToDisplayDate(form.endDateIso)}</strong>.
              </p>
            </div>

            <div>
              <h4 className="font-heading font-bold uppercase text-text-primary">
                ĐIỀU 2: GIÁ THUÊ VÀ ĐIỀU KHOẢN ĐÓNG BĂNG CHI PHÍ
              </h4>
              <p className="mt-1">
                Giá thuê phòng được bảo lưu cố định là{' '}
                <strong className="whitespace-nowrap">
                  {formatVnd(form.monthlyRentVnd)}/tháng
                </strong>{' '}
                ({numberToVietnameseWords(form.monthlyRentVnd)}). Tiền cọc giữ chỗ &amp; bảo đảm
                tài sản là{' '}
                <strong className="whitespace-nowrap">{formatVnd(form.depositVnd)}</strong>. Đơn giá
                điện sinh hoạt{' '}
                <strong>{form.electricityRateVnd.toLocaleString('vi-VN')} đ/kWh</strong>, đơn giá
                nước <strong>{form.waterRateVnd.toLocaleString('vi-VN')} đ/m³</strong> không thay
                đổi suốt hiệu lực bản hợp đồng này.
              </p>
            </div>

            <div>
              <h4 className="font-heading font-bold uppercase text-text-primary">
                ĐIỀU 3: BÀN GIAO CƠ SỞ VẬT CHẤT &amp; CHỈ SỐ BAN ĐẦU
              </h4>
              <p className="mt-1">
                Tại thời điểm bàn giao phòng, hai bên thống nhất ghi nhận các chỉ số tiện ích thực
                tế: Chỉ số điện công tơ{' '}
                <strong>{form.initialElectricReading.toLocaleString('vi-VN')} kWh</strong>; Chỉ số
                đồng hồ nước <strong>{form.initialWaterReading} m³</strong>. Dữ liệu hình ảnh chụp
                tại chỗ được lưu trữ toàn vẹn trên RentMate làm căn cứ quyết toán.
              </p>
            </div>

            <div>
              <h4 className="font-heading font-bold uppercase text-text-primary">
                ĐIỀU 4: NỘI QUY VÀ THỎA THUẬN BỔ SUNG
              </h4>
              <p className="mt-1">
                {form.includePropertyRules
                  ? `Áp dụng đầy đủ Nội quy ${propertyName}, thanh toán tiền phòng đúng ${form.paymentDueDayLabel.toLowerCase()}. `
                  : ''}
                {form.extraAgreement}
              </p>
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <div className="rounded-xl border border-brand-200 bg-brand-50 p-3.5 text-center space-y-2">
              <div className="text-[11px] font-bold uppercase text-text-primary">
                ĐẠI DIỆN BÊN A (CHỦ TRỌ)
              </div>
              <div className="text-[10px] text-text-muted">(Đã ký số RentMate CA)</div>
              <div className="font-heading text-base font-bold italic text-brand-500">
                {landlordName}
              </div>
              <div className="inline-flex items-center gap-1 rounded-full border border-success-border bg-success-soft px-2.5 py-0.5 text-[10px] font-semibold text-secondary-700">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {contract?.signedByLandlordLabel || 'RentMate Digital Verified'}
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-warning-border bg-warning-soft p-3.5 text-center space-y-2">
              <div className="text-[11px] font-bold uppercase text-text-primary">
                ĐẠI DIỆN BÊN B (NGƯỜI THUÊ)
              </div>
              <div className="text-[10px] text-text-muted">(Chờ ký điện tử &amp; cọc)</div>
              <div className="flex justify-center text-warning">
                <Hourglass className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="text-[11px] font-semibold text-warning-text">
                Chờ {form.tenantName} xác nhận ký số &amp; nộp cọc
              </div>
              <div className="text-[10px] text-text-muted">
                Tự động kích hoạt hợp đồng sau thanh toán
              </div>
            </div>
          </div>

          <div className="border-t border-border-subtle pt-2 text-center text-[10px] text-text-muted">
            Bản hợp đồng điện tử xác thực theo Nghị định 52/2013/NĐ-CP và Luật Giao dịch Điện tử
            Việt Nam.
          </div>
        </article>
      )}
    </div>
  );
};

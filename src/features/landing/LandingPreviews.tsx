import { Link } from 'react-router-dom';

import { Icon } from '@/components/ui/Icon';
import { ROUTES } from '@/routes/paths';

import { billItems, habits, meterRows, profileRows } from './data';

const panel = 'rounded-2xl border border-line p-5 shadow-xs sm:p-[29px]';
const mono = 'font-mono-bold';

/** Các khung xem trước minh họa tĩnh trong Landing Page. */
export function ProfilePreview() {
  return (
    <article className={`${panel} grid gap-5 bg-white`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-[13px]">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line-strong bg-wash font-bold text-brand">
            MH
          </span>
          <div>
            <h3 className="text-[15px] font-bold">Minh Hoàng</h3>
            <p className="mt-0.5 text-xs text-muted">21 tuổi • Sinh viên năm 3 ĐH Bách Khoa TP.HCM</p>
          </div>
        </div>
        <span className="rounded-md border border-line bg-wash px-2 py-0.5 text-[11px] font-medium text-soft">
          Giao diện minh họa
        </span>
      </div>
      <dl className="divide-y divide-line rounded-xl border border-line bg-wash px-[17px] py-[5px] text-[13px]">
        {profileRows.map(([k, v], i) => (
          <div key={k} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2">
            <dt className="text-muted">{k}</dt>
            <dd className={i === 0 ? 'font-semibold text-brand' : 'font-medium'}>{v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="mb-2 text-[11px] font-semibold tracking-[.55px] text-muted">
          THÓI QUEN SINH HOẠT CÔNG KHAI:
        </p>
        <ul className="flex max-w-[365px] flex-wrap gap-1.5">
          {habits.map(([icon, text]) => (
            <li
              key={text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-wash px-[11px] py-1 text-xs font-medium"
            >
              <Icon file={icon} />
              {text}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="flex items-center gap-1.5 text-xs text-soft">
          <Icon file="db9e9.svg" />
          Đã xác minh căn cước &amp; thẻ SV
        </p>
        <Link
          to={ROUTES.ROOMMATES}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-line-strong bg-white px-3.5 text-[13px] font-semibold text-brand hover:bg-wash"
        >
          Khám phá ở ghép <Icon file="48699.svg" />
        </Link>
      </div>
    </article>
  );
}

export function TenantPreview() {
  return (
    <article className={`${panel} grid gap-5 bg-white`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-[13px]">
        <div>
          <h3 className="text-[15px] font-bold">Sổ sinh hoạt phòng 204</h3>
          <p className="mt-1.5 text-xs text-muted">
            Căn hộ dịch vụ Hòa Hưng • Hợp đồng đến 31/08/2025
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-line bg-wash px-2 py-0.5 text-[11px] font-medium text-soft">
            Giao diện minh họa
          </span>
          <span
            className={`${mono} rounded-lg border border-line-strong bg-wash px-[11px] py-[5px] text-[13px] text-brand`}
          >
            P.204
          </span>
        </div>
      </div>
      <div className="rounded-xl border border-line bg-wash p-[17px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-muted">Kỳ thanh toán Tháng 02/2025</p>
            <p className={`${mono} text-xl`}>6.240.000 ₫</p>
          </div>
          <span className="rounded-lg bg-[#ecfdf5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
            Đã thanh toán
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-1 gap-2 border-t border-line pt-3 text-xs min-[420px]:grid-cols-2">
          {billItems.map(([l, v], i) => (
            <div key={l}>
              <dt className="text-muted">{l}</dt>
              <dd className={`${mono} ${i === 3 ? 'text-brand' : ''}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/70 bg-white p-[15px]">
        <div className="flex items-center gap-2.5">
          <Icon file="36f81.svg" />
          <div>
            <p className="text-[13px] font-semibold">Yêu cầu bảo trì vòi lavabo</p>
            <p className="text-xs text-muted">Kỹ thuật viên đã tiếp nhận • Lịch kiểm tra 14:00</p>
          </div>
        </div>
        <span className="rounded-lg bg-[#fef3c7] px-2.5 py-1 text-[11px] font-semibold text-[#d97706]">
          Đang xử lý
        </span>
      </div>
    </article>
  );
}

export function LandlordPreview() {
  return (
    <article className="grid gap-5 rounded-2xl border border-line bg-wash p-5 shadow-xs sm:p-[25px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-[13px]">
        <div>
          <h3 className="text-[15px] font-bold">Khu nhà trọ Hòa Hưng</h3>
          <p className="mt-1.5 text-xs text-muted">Phường 14, Quận 10 • 8 phòng vận hành</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-line bg-white px-2 py-0.5 text-[11px] font-medium text-soft">
            Giao diện minh họa
          </span>
          <span className="rounded-lg border border-line bg-[#ecfdf5] px-3 py-1 text-xs font-semibold text-[#047857]">
            8/8 Đang thuê
          </span>
        </div>
      </div>
      <div className="rounded-xl border border-line bg-white p-[15px]">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p className="text-xs font-medium text-muted">Tổng thu dự kiến tháng:</p>
          <p className={`${mono} text-lg text-brand`}>42.800.000 ₫</p>
        </div>
        <div
          className="my-2.5 h-1.5 rounded-full bg-line"
          role="progressbar"
          aria-label="Tiền thuê đã thu"
          aria-valuenow={75}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full w-3/4 rounded-full bg-brand" />
        </div>
        <div className="flex flex-wrap justify-between gap-1 text-xs">
          <p className="text-muted">Đã thu 6/8 phòng</p>
          <p className="font-mono-medium">32.100.000 ₫ (75%)</p>
        </div>
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold tracking-[.6px]">CHỐT SỐ ĐIỆN NƯỚC ĐẦU THÁNG</p>
        <ul className="divide-y divide-line">
          {meterRows.map(([name, value]) => (
            <li
              key={name}
              className="flex flex-wrap justify-between gap-x-3 gap-y-0.5 py-2 text-[13px] font-medium"
            >
              <span>{name}</span>
              <span
                className={`${mono} text-xs ${value.startsWith('Chờ') ? 'text-[#d97706]' : 'text-[#047857]'}`}
              >
                {value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

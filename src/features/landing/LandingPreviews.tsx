import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, FileText, Wrench } from 'lucide-react';

import { Icon } from '@/components/ui/Icon';
import { EASE_SNAP, gsap, MOTION_NORMAL_QUERY, useGSAP } from '@/lib/gsap';
import { ROUTES } from '@/routes/paths';

import { billItems, habits, meterRows, profileRows } from './data';
import type { TenantPreviewProps } from './types';

const windowFrame = 'overflow-hidden rounded-lg border border-zinc-200 bg-white';
const windowBar =
  'flex h-9 items-center justify-between gap-2 border-b border-zinc-200 bg-[#FAFAFA] px-4 text-xs';
const actionLink =
  'inline-flex items-center gap-1 font-medium text-brand hover:underline';

export function ProfilePreview() {
  return (
    <div className={windowFrame}>
      <div className={windowBar}>
        <span className="truncate font-medium text-ink">Hồ sơ ở ghép · Minh Hoàng</span>
        <Link to={ROUTES.ROOMMATES} className={actionLink}>
          Khám phá <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="divide-y divide-zinc-200">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-md border border-zinc-200 bg-[#FAFAFA] text-sm font-bold text-brand">
              MH
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-ink">Minh Hoàng</h3>
              <p className="truncate text-xs text-muted">
                21 tuổi · ĐH Bách Khoa TP.HCM
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#047857]">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            Đã xác minh
          </span>
        </div>

        <dl className="divide-y divide-zinc-200 text-[13px]">
          {profileRows.map(([k, v], i) => (
            <div
              key={k}
              className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-5 py-2.5"
            >
              <dt className="text-muted">{k}</dt>
              <dd className={i === 0 ? 'font-semibold text-brand tabular-nums' : 'font-medium text-ink'}>
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <div className="px-5 py-4">
          <p className="mb-2.5 text-xs font-medium text-muted">Thói quen sinh hoạt</p>
          <ul className="flex flex-wrap gap-1.5">
            {habits.map(([icon, text]) => (
              <li
                key={text}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-ink"
              >
                <Icon file={icon} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const TENANT_METER_LEDGER = [
  ['Điện (1.420 → 1.530)', '110 kWh', '3.500 đ', '385.000 đ'],
  ['Nước (84 → 87)', '3 m³', '18.000 đ', '54.000 đ'],
] as const;

const TENANT_INCIDENTS = [
  {
    title: 'Vòi lavabo rò rỉ nhẹ',
    meta: 'Cập nhật 14:00 · Đã cử kỹ thuật',
    status: 'Đang xử lý',
    tone: 'text-[#b45309]',
  },
  {
    title: 'Đèn ban công chập chờn',
    meta: 'Hoàn tất 18/12 · Thay bóng LED',
    status: 'Đã xong',
    tone: 'text-[#047857]',
  },
] as const;

const TENANT_CONTRACT_ROWS = [
  ['Mã hợp đồng', 'HD-2026-204'],
  ['Thời hạn thuê', '01/09/2026 – 31/08/2027'],
  ['Tiền cọc đang giữ', '5.800.000 đ'],
  ['Chu kỳ thanh toán', 'Ngày 01 – 05 hàng tháng'],
  ['Chủ trọ phụ trách', 'Nguyễn Văn Minh'],
] as const;

export function TenantPreview({ activeTab }: TenantPreviewProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const prevTabRef = useRef(activeTab);

  useGSAP(
    () => {
      if (prevTabRef.current === activeTab) {
        return;
      }
      prevTabRef.current = activeTab;
      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        gsap.fromTo(
          '[data-gsap-tab-body]',
          { autoAlpha: 0, y: 8 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.26,
            ease: EASE_SNAP,
            clearProps: 'transform,opacity,visibility',
          },
        );
      });
    },
    { scope: panelRef, dependencies: [activeTab], revertOnUpdate: true },
  );

  return (
    <div
      ref={panelRef}
      id="tenant-preview-panel"
      role="tabpanel"
      aria-labelledby={`tenant-tab-${activeTab}`}
      className={windowFrame}
    >
      <div className={windowBar}>
        <span className="truncate font-medium text-ink">
          Sổ sinh hoạt · Phòng 204 — Hòa Hưng
        </span>
        <span className="shrink-0 font-mono-medium text-xs text-muted tabular-nums">P.204</span>
      </div>

      <div key={activeTab} data-gsap-tab-body>
      {activeTab === 'invoices' && (
        <div className="divide-y divide-zinc-200">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFA] px-5 py-4">
            <div>
              <p className="text-xs text-muted">Kỳ thanh toán Tháng 12/2026</p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight text-ink tabular-nums">
                6.239.000 đ
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
              Đã thanh toán
            </span>
          </div>

          <dl className="divide-y divide-zinc-200 text-[13px]">
            {billItems.map(([label, value], i) => (
              <div
                key={label}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-5 py-3"
              >
                <dt className="text-muted">{label}</dt>
                <dd
                  className={`font-medium tabular-nums ${
                    i === 3 ? 'text-brand' : 'text-ink'
                  }`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center justify-between gap-3 bg-[#FAFAFA] px-5 py-3 text-xs">
            <span className="text-muted">Chứng từ chuyển khoản đã đối soát</span>
            <Link to={ROUTES.INVOICES} className={actionLink}>
              Mở hóa đơn <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {activeTab === 'meters' && (
        <div className="divide-y divide-zinc-200">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFA] px-5 py-4">
            <div>
              <p className="text-xs text-muted">Chỉ số chốt ngày 25/12/2026</p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight text-ink tabular-nums">
                439.000 đ
              </p>
            </div>
            <span className="text-xs font-medium text-muted">Có ảnh đồng hồ đối chiếu</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-[13px]">
              <thead className="border-b border-zinc-200 text-xs text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Khoản mục</th>
                  <th className="px-3 py-2.5 font-medium">Tiêu thụ</th>
                  <th className="px-3 py-2.5 font-medium">Đơn giá</th>
                  <th className="px-5 py-2.5 text-right font-medium">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {TENANT_METER_LEDGER.map(([item, usage, unitPrice, total]) => (
                  <tr key={item}>
                    <td className="px-5 py-3 font-medium text-ink">{item}</td>
                    <td className="px-3 py-3 text-ink tabular-nums">{usage}</td>
                    <td className="px-3 py-3 text-muted tabular-nums">{unitPrice}</td>
                    <td className="px-5 py-3 text-right font-semibold text-ink tabular-nums">
                      {total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-3 bg-[#FAFAFA] px-5 py-3 text-xs">
            <span className="text-muted">Tính tự động theo đơn giá niêm yết</span>
            <Link to={ROUTES.INVOICES} className={actionLink}>
              Xem chi tiết kỳ <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {activeTab === 'incidents' && (
        <div className="divide-y divide-zinc-200">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFA] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <Wrench className="size-4 text-brand" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">Phiếu bảo trì đang theo dõi</p>
            </div>
            <span className="text-xs font-medium text-muted tabular-nums">2 phiếu</span>
          </div>

          <ul className="divide-y divide-zinc-200">
            {TENANT_INCIDENTS.map((item) => (
              <li key={item.title} className="flex items-start justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{item.meta}</p>
                </div>
                <span className={`shrink-0 text-xs font-semibold ${item.tone}`}>
                  {item.status}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-3 bg-[#FAFAFA] px-5 py-3 text-xs">
            <span className="text-muted">Đính kèm ảnh trước và sau khi sửa</span>
            <Link to={ROUTES.INCIDENTS} className={actionLink}>
              Báo sự cố mới <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {activeTab === 'contract' && (
        <div className="divide-y divide-zinc-200">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFA] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <FileText className="size-4 text-brand" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">Hợp đồng điện tử</p>
            </div>
            <span className="text-xs font-semibold text-[#047857]">Đang hiệu lực</span>
          </div>

          <dl className="divide-y divide-zinc-200 text-[13px]">
            {TENANT_CONTRACT_ROWS.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-5 py-3"
              >
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium text-ink tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center justify-between gap-3 bg-[#FAFAFA] px-5 py-3 text-xs">
            <span className="text-muted">Lưu trữ biên nhận cọc và biên bản bàn giao</span>
            <Link to={ROUTES.CONTRACTS} className={actionLink}>
              Mở hợp đồng <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export function LandlordPreview() {
  return (
    <div className={windowFrame}>
      <div className={windowBar}>
        <span className="truncate font-medium text-ink">Khu nhà trọ Hòa Hưng · Quận 10</span>
        <span className="shrink-0 font-semibold text-[#047857] tabular-nums">8/8 đang thuê</span>
      </div>

      <div className="divide-y divide-zinc-200">
        <div className="bg-[#FAFAFA] px-5 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs text-muted">Tổng thu dự kiến tháng</p>
            <p className="text-lg font-bold tracking-tight text-brand tabular-nums">
              42.800.000 đ
            </p>
          </div>
          <div
            className="my-2.5 h-1.5 overflow-hidden rounded-full bg-zinc-200"
            role="progressbar"
            aria-label="Tiền thuê đã thu"
            aria-valuenow={75}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div data-gsap-progress className="h-full w-3/4 origin-left bg-brand" />
          </div>
          <div className="flex flex-wrap justify-between gap-1 text-xs">
            <p className="text-muted tabular-nums">Đã thu 6/8 phòng</p>
            <p className="font-medium text-ink tabular-nums">32.100.000 đ (75%)</p>
          </div>
        </div>

        <div>
          <p className="border-b border-zinc-200 px-5 py-2.5 text-xs font-medium text-muted">
            Chốt số điện nước đầu tháng
          </p>
          <ul className="divide-y divide-zinc-200">
            {meterRows.map(([name, value]) => (
              <li
                key={name}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-5 py-3 text-[13px]"
              >
                <span className="font-medium text-ink">{name}</span>
                <span
                  className={`text-xs font-medium tabular-nums ${
                    value.startsWith('Chờ') ? 'text-[#b45309]' : 'text-[#047857]'
                  }`}
                >
                  {value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

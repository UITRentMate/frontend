import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import type { HomeLogoProps } from '../types';

export function HomeLogo({ footer = false }: HomeLogoProps) {
  return (
    <Link
      to={ROUTES.HOME}
      className={`inline-flex w-fit items-center gap-3 ${footer ? '' : 'p-1'}`}
      aria-label="RentMate – Trang chủ"
    >
      <img
        src="/favicon.png"
        alt=""
        aria-hidden="true"
        className={`shrink-0 rounded-xl border border-line-strong/80 bg-white object-cover ${
          footer ? 'size-9' : 'size-10'
        }`}
      />
      <span>
        <span className="block text-xl leading-5 font-bold tracking-[-.5px]">RentMate</span>
        {!footer && (
          <span className="mt-1 block w-[98px] text-[11px] leading-3 font-medium text-muted">
            Kênh Thuê Phòng &amp; Ở Ghép
          </span>
        )}
      </span>
    </Link>
  );
}

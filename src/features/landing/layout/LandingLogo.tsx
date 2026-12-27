import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import type { LandingLogoProps } from '../types';

export function LandingLogo({ subtitle = false }: LandingLogoProps) {
  return (
    <Link
      to={ROUTES.HOME}
      className="inline-flex min-h-11 items-center gap-2.5"
      aria-label="RentMate – Trang chủ"
    >
      <img
        src="/favicon.png"
        alt=""
        aria-hidden="true"
        className="size-9 shrink-0 rounded-lg border border-line-strong/70 bg-white object-cover"
      />
      <span>
        <strong className={`block text-lg tracking-[-.45px] ${subtitle ? 'leading-none' : ''}`}>
          RentMate
        </strong>
        {subtitle && (
          <span className="block text-[11px] font-medium leading-[13.75px] text-soft">
            PropTech Platform
          </span>
        )}
      </span>
    </Link>
  );
}

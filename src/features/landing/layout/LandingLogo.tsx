import { Link } from 'react-router-dom';

import { Icon } from '@/components/ui/Icon';
import { ROUTES } from '@/routes/paths';

import type { LandingLogoProps } from '../types';

export function LandingLogo({ subtitle = false }: LandingLogoProps) {
  return (
    <Link
      to={ROUTES.HOME}
      className="inline-flex min-h-11 items-center gap-2.5"
      aria-label="RentMate – Trang chủ"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand">
        <Icon file="87a5a.svg" />
      </span>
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

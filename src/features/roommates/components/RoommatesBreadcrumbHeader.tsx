import React from 'react';
import { Link } from 'react-router-dom';
import { UserCircle2, Users } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import type { RoommatesBreadcrumbHeaderProps } from '../types';

function resolveProfileBadgeMeta(myProfile: RoommatesBreadcrumbHeaderProps['myProfile']) {
  if (!myProfile.hasProfile) {
    return {
      label: 'Chưa có hồ sơ',
      pillClassName: 'bg-warning-soft border border-warning-border text-warning-text',
      dotClassName: 'bg-warning',
    };
  }
  if (!myProfile.isMatchingEnabled) {
    return {
      label: 'Chưa bật tìm bạn',
      pillClassName: 'bg-surface-muted border border-border-subtle text-text-secondary',
      dotClassName: 'bg-text-disabled',
    };
  }
  return {
    label: 'Đang bật tìm bạn',
    pillClassName: 'bg-success-soft border border-success-border text-secondary-700',
    dotClassName: 'bg-success',
  };
}

/**
 * Header section with breadcrumb, optional dev scenario slot, page title, and my-profile button.
 */
export const RoommatesBreadcrumbHeader: React.FC<RoommatesBreadcrumbHeaderProps> = ({
  myProfile,
  scenarioBar,
  onOpenMyProfile,
}) => {
  const badgeMeta = resolveProfileBadgeMeta(myProfile);
  const renderedScenarioBar = scenarioBar as React.ReactNode;

  return (
    <header className="w-full flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs">
            <li className="inline-flex items-center gap-1.5">
              <Link
                to={ROUTES.ROOMMATES}
                className="text-text-muted hover:text-brand-500 transition-colors rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                Ghép người ở ghép
              </Link>
              <span aria-hidden="true" className="text-text-disabled">
                &gt;
              </span>
            </li>
            <li>
              <span aria-current="page" className="font-semibold text-text-primary">
                Tìm bạn ở ghép
              </span>
            </li>
          </ol>
        </nav>
        {renderedScenarioBar}
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl sm:text-[30px] sm:leading-9 font-bold text-text-primary tracking-tight">
            Tìm bạn ở ghép
          </h1>
          <p className="text-sm text-text-secondary">
            Khám phá người phù hợp với bạn theo lối sống, thói quen sinh hoạt và tiêu chí an toàn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to={ROUTES.ROOMMATE_GROUPS}
            className="inline-flex min-h-9 items-center gap-2 rounded-md border border-border-subtle bg-surface-card px-3 py-2 text-xs font-semibold text-brand-600 shadow-soft-xs transition-colors hover:border-brand-200 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:text-sm">
            <Users aria-hidden="true" className="size-4 shrink-0" /> Quản lý nhóm
          </Link>
          <button
            type="button"
            onClick={onOpenMyProfile}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-surface-card border border-border-subtle shadow-soft-xs hover:border-brand-200 hover:bg-canvas/60 transition-colors cursor-pointer w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <UserCircle2 className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-text-primary">
              Hồ sơ ghép trọ của tôi
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-xs font-semibold ${badgeMeta.pillClassName}`}
            >
              <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-pill ${badgeMeta.dotClassName}`} />
              <span>{badgeMeta.label}</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default RoommatesBreadcrumbHeader;

import { Link } from 'react-router-dom';

import { Icon } from '@/components/ui/Icon';
import { ROUTES } from '@/routes/paths';

import { LANDING_POLICIES, useLandingPolicy } from './LandingPolicyProvider';
import { LandingLogo } from './LandingLogo';
import type { LandingPolicyTitle } from '../types';

export function LandingFooter() {
  const { openPolicy } = useLandingPolicy();
  return (
    <footer className="border-t border-line bg-white">
      <div className="shell grid gap-7 py-10 md:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="md:col-span-6">
          <LandingLogo />
          <p className="mt-2 max-w-[440px] text-sm leading-[22.75px] text-muted">
            Nền tảng công nghệ quản lý và thuê phòng trọ minh bạch, tiện lợi dành cho sinh viên,
            chuyên viên trẻ và chủ nhà trọ tại Việt Nam.
          </p>
          <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
            <Icon file="9b2fe.svg" />
            Bảo vệ quyền lợi pháp lý hợp đồng &amp; định mức sinh hoạt
          </p>
        </div>

        <div className="text-sm md:col-span-3">
          <h3 className="mb-2 font-bold">Giải pháp</h3>
          <Link
            to={ROUTES.ROOMS}
            className="flex min-h-11 items-center text-muted hover:underline lg:min-h-[29px]"
          >
            Tìm phòng
          </Link>
          <Link
            to={ROUTES.ROOMMATES}
            className="flex min-h-11 items-center text-muted hover:underline lg:min-h-[29px]"
          >
            Ghép người ở ghép
          </Link>
          <Link
            to={ROUTES.LANDLORD_DASHBOARD}
            className="flex min-h-11 items-center text-muted hover:underline lg:min-h-[29px]"
          >
            Dành cho chủ trọ
          </Link>
        </div>

        <div className="text-sm md:col-span-3">
          <h3 className="mb-2 font-bold">Pháp lý &amp; Quy định</h3>
          {(Object.keys(LANDING_POLICIES) as LandingPolicyTitle[]).map((title) => (
            <button
              type="button"
              key={title}
              onClick={() => openPolicy(title)}
              className="flex min-h-11 items-center text-left text-muted hover:underline lg:min-h-[29px]"
            >
              {title}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-wrap justify-between gap-2 pt-4 pb-24 text-[13px] text-soft">
          <p>© 2025 RentMate PropTech Platform. Toàn bộ bản quyền được bảo lưu.</p>
          <p>Hệ sinh thái thuê trọ chuẩn mực &amp; số hóa tại Việt Nam</p>
        </div>
      </div>
    </footer>
  );
}

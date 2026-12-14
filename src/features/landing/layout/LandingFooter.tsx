import { Link } from 'react-router-dom';
import { Icon } from '../../../components/ui/Icon';
import { LANDING_POLICIES, useLandingDemo } from './LandingDemo';
import { LANDING_NAV } from './LandingHeader';
import { LandingLogo } from './LandingLogo';

export function LandingFooter() {
  const { open } = useLandingDemo();
  return (
    <footer className="border-t border-line">
      <div className="shell grid gap-7 py-10 md:grid-cols-12 lg:gap-10 lg:py-14">
        <div className="md:col-span-6">
          <LandingLogo />
          <p className="mt-2 max-w-[440px] text-sm leading-[22.75px] text-muted">Nền tảng công nghệ quản lý và thuê phòng trọ minh bạch, tiện lợi dành cho sinh viên, chuyên viên trẻ và chủ nhà trọ tại Việt Nam.</p>
          <p className="mt-3 flex items-center gap-2 text-[13px] text-muted"><Icon file="9b2fe.svg" />Bảo vệ quyền lợi pháp lý hợp đồng &amp; định mức sinh hoạt</p>
        </div>
        <div className="text-sm md:col-span-3">
          <h3 className="mb-2 font-bold">Giải pháp</h3>
          {LANDING_NAV.map(([label, to]) => <Link key={to} to={to} className="flex min-h-11 items-center text-muted hover:underline lg:min-h-[29px]">{label}</Link>)}
        </div>
        <div className="text-sm md:col-span-3">
          <h3 className="mb-2 font-bold">Pháp lý &amp; Quy định</h3>
          {(Object.keys(LANDING_POLICIES) as (keyof typeof LANDING_POLICIES)[]).map((title) => (
            <button type="button" key={title} onClick={() => open({ kind: 'policy', title })} className="flex min-h-11 items-center text-left text-muted hover:underline lg:min-h-[29px]">{title}</button>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="shell flex flex-wrap justify-between gap-2 py-4 text-[13px] text-soft">
          <p>© 2025 RentMate PropTech Platform. Toàn bộ bản quyền được bảo lưu.</p>
          <p>Hệ sinh thái thuê trọ chuẩn mực &amp; số hóa tại Việt Nam</p>
        </div>
      </div>
    </footer>
  );
}

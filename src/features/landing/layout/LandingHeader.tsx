import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LandingLogo } from './LandingLogo';
import { useLandingDemo } from './LandingDemo';

export const LANDING_NAV = [['Tìm phòng', '/#phong-tro'], ['Ghép người ở ghép', '/#o-ghep'], ['Dành cho chủ trọ', '/#chu-tro']] as const;
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded px-3 text-center text-sm font-medium';

export function LandingHeader() {
  const { open } = useLandingDemo();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="shell flex min-h-16 items-center justify-between gap-x-3 gap-y-1 py-1">
        <div className="flex items-center gap-8">
          <LandingLogo subtitle />
          <nav className="hidden items-center gap-8 md:flex" aria-label="Điều hướng chính">
            {LANDING_NAV.map(([label, to]) => <Link key={to} to={to} className="inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-brand">{label}</Link>)}
          </nav>
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          <button type="button" onClick={() => open({ kind: 'login' })} className={`${btn} hidden hover:bg-wash sm:inline-flex`}>Đăng nhập</button>
          <button type="button" onClick={() => open({ kind: 'signup' })} className={`${btn} bg-brand px-3 text-white hover:bg-[#142197] sm:px-5`}>Đăng ký</button>
          <button type="button" className={`${btn} border border-line md:hidden`} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)}>Menu</button>
        </div>
      </div>
      <nav hidden={!menu} id="mobile-nav" aria-label="Điều hướng di động" className="shell border-t border-line md:hidden">
        {LANDING_NAV.map(([label, to]) => <Link key={to} to={to} onClick={() => setMenu(false)} className="flex min-h-11 items-center text-sm text-muted">{label}</Link>)}
        <button type="button" className="min-h-11 text-sm text-brand sm:hidden" onClick={() => { setMenu(false); open({ kind: 'login' }); }}>Đăng nhập</button>
      </nav>
    </header>
  );
}

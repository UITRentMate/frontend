import { Outlet } from 'react-router-dom';

import Navbar from '@/layouts/Navbar';

import { LandingFooter } from './LandingFooter';
import { LandingPolicyProvider } from './LandingPolicyProvider';

/** Layout của Landing Page dùng chung Navbar thống nhất toàn hệ thống. */
export function LandingLayout() {
  return (
    <LandingPolicyProvider>
      <div className="flex min-h-dvh flex-col bg-white">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <LandingFooter />
      </div>
    </LandingPolicyProvider>
  );
}

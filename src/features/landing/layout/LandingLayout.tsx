import { Outlet } from 'react-router-dom';
import { LandingDemoProvider } from './LandingDemo';
import { LandingFooter } from './LandingFooter';
import { LandingHeader } from './LandingHeader';

/** Layout của Landing Page (header/footer theo Figma Landing, khác Homepage). */
export function LandingLayout() {
  return (
    <LandingDemoProvider>
      <div className="flex min-h-dvh flex-col bg-white">
        <LandingHeader />
        <main className="flex-1"><Outlet /></main>
        <LandingFooter />
      </div>
    </LandingDemoProvider>
  );
}

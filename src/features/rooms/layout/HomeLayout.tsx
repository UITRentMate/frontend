import { Outlet } from 'react-router-dom';
import { HomeFooter } from './HomeFooter';
import { HomeHeader } from './HomeHeader';

/** Layout của Homepage và trang chi tiết phòng (header/footer theo Figma Homepage). */
export function HomeLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <HomeHeader />
      <main className="flex-1"><Outlet /></main>
      <HomeFooter />
    </div>
  );
}

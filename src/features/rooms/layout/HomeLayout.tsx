import { Outlet } from 'react-router-dom';

import { AiChatbotWidget } from '@/features/ai-assistant/components/AiChatbotWidget';
import Navbar from '@/layouts/Navbar';

import { HomeFooter } from './HomeFooter';

/** Layout của trang Tìm phòng & Chi tiết phòng dùng chung Navbar thống nhất toàn hệ thống. */
export function HomeLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <HomeFooter />
      <AiChatbotWidget />
    </div>
  );
}

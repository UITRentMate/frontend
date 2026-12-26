import React from 'react';
import { Outlet } from 'react-router-dom';
import { AiChatbotWidget } from '@/features/ai-assistant/components/AiChatbotWidget';
import Navbar from './Navbar';
import Footer from './Footer';
import { RealtimeNotificationHost } from '@/features/in-app-notifications/components/RealtimeNotificationHost';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-text-primary">
      <Navbar />
      <RealtimeNotificationHost />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
      <Footer />
      <AiChatbotWidget />
    </div>
  );
};

export default MainLayout;

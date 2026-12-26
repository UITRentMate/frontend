import { useRef } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Building2,
  History,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  Scale,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

import { UserAvatar } from '@/components/ui';
import { AiChatbotWidget } from '@/features/ai-assistant/components/AiChatbotWidget';
import { useAdminPortalOverview } from '@/features/admin-portal/hooks/useAdminPortalOverview';
import { getKycTabCounts } from '@/features/admin-portal/utils/helpers';
import { RealtimeNotificationHost } from '@/features/in-app-notifications/components/RealtimeNotificationHost';
import { NotificationBell } from './NotificationBell';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { AdminLayoutProps, AdminSidebarContentProps } from '@/types';

function AdminSidebarContent({
  pendingKycCount,
  userName,
  userEmail,
  onNavigate,
  onLogout,
}: AdminSidebarContentProps) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            onClick={onNavigate}
            className="flex items-center gap-2.5 text-text-primary"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-soft-xs">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="font-heading text-base font-bold tracking-tight text-text-primary">
                RentMate
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Quản trị
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <div className="px-3 pt-5">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Điều phối hệ thống
          </p>
          <nav className="flex flex-col gap-1" aria-label="Điều hướng quản trị">
            <NavLink
              to={ROUTES.ADMIN_DASHBOARD}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`
              }
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              <span>Tổng quan</span>
            </NavLink>

            <NavLink
              to={ROUTES.ADMIN_USERS}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`
              }
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>Quản lý tài khoản</span>
            </NavLink>

            <NavLink
              to={ROUTES.ADMIN_LANDLORD_KYC}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Duyệt Chủ trọ</span>
              </span>
              {pendingKycCount > 0 && (
                <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-bold text-warning-text border border-warning-border">
                  {pendingKycCount}
                </span>
              )}
            </NavLink>

            <NavLink
              to={ROUTES.ADMIN_LISTINGS}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`
              }
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>Quản lý tin đăng</span>
            </NavLink>

            <NavLink
              to={ROUTES.ADMIN_COMPLAINTS}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`
              }
            >
              <Scale className="h-4 w-4 shrink-0" />
              <span>Khiếu nại & tranh chấp</span>
            </NavLink>

            <NavLink
              to={ROUTES.ADMIN_AUDIT_LOGS}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`
              }
            >
              <History className="h-4 w-4 shrink-0" />
              <span>Nhật ký hệ thống</span>
            </NavLink>
          </nav>
        </div>
      </div>

      {/* Bottom Profile */}
      <div className="border-t border-border-subtle p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-canvas/70 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <UserAvatar name={userName} sizeClassName="h-8 w-8 text-xs" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-text-primary">{userName}</p>
              <p className="truncate text-[11px] text-text-muted">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Đăng xuất"
            aria-label="Đăng xuất khỏi cổng quản trị"
            className="shrink-0 rounded-lg p-1.5 text-text-muted transition-colors hover:bg-white hover:text-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout({ children, className = '' }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const { overview } = useAdminPortalOverview();
  const menuRef = useRef<HTMLDialogElement>(null);

  const pendingKycCount = overview
    ? getKycTabCounts(overview.kycApplications).pending
    : 0;
  const userName = user?.name || 'Quản trị viên';
  const userEmail = user?.email || 'admin@rentmate.edu.vn';

  const closeMenu = () => menuRef.current?.close();

  return (
    <div className={`min-h-screen bg-canvas text-text-primary lg:flex ${className}`}>
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-border-subtle bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        <AdminSidebarContent
          pendingKycCount={pendingKycCount}
          userName={userName}
          userEmail={userEmail}
          onLogout={logout}
        />
      </aside>

      {/* Mobile Drawer */}
      <dialog
        ref={menuRef}
        aria-label="Điều hướng quản trị"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMenu();
          }
        }}
        className="m-0 h-full max-h-none w-72 max-w-[85vw] bg-white p-0 shadow-xl backdrop:bg-brand-900/40"
      >
        <div className="relative h-full">
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Đóng menu điều hướng"
            className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-text-muted hover:bg-canvas hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
          <AdminSidebarContent
            pendingKycCount={pendingKycCount}
            userName={userName}
            userEmail={userEmail}
            onNavigate={closeMenu}
            onLogout={logout}
          />
        </div>
      </dialog>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-border-subtle bg-white px-4 py-3 lg:hidden">
          <Link to={ROUTES.ADMIN_DASHBOARD} className="flex items-center gap-2 font-heading font-bold text-text-primary">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
              <Building2 className="h-4 w-4" />
            </span>
            <span>RentMate Quản trị</span>
          </Link>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <button
              type="button"
              onClick={() => menuRef.current?.showModal()}
              aria-label="Mở menu điều hướng"
              className="rounded-lg border border-border-subtle p-2 text-text-secondary hover:bg-canvas"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="hidden items-center justify-end border-b border-border-subtle bg-white px-6 py-2.5 lg:flex">
          <NotificationBell />
        </div>
        <RealtimeNotificationHost />

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6 lg:p-7">
          {children ?? <Outlet />}
        </main>
      </div>
      <AiChatbotWidget />
    </div>
  );
}

export default AdminLayout;

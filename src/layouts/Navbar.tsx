import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, MessageSquare, ShieldCheck, Users, X } from 'lucide-react';

import { ROUTES } from '@/routes/paths';
import { useAuth } from '@/hooks/useAuth';
import { useUnreadMessagesCount } from '@/hooks/useUnreadMessagesCount';
import { useUnreadNotificationsCount } from '@/hooks/useUnreadNotificationsCount';
import { formatUnreadBadge } from '@/utils/messageValidation';

import Button from '@/components/ui/Button';
import UserAvatar from '@/components/ui/UserAvatar';

import { NotificationBell } from './NotificationBell';
import UserMenuDropdown from './UserMenuDropdown';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: unreadMessagesCount = 0 } = useUnreadMessagesCount();
  const { data: unreadNotificationsCount = 0 } = useUnreadNotificationsCount();
  const unreadBadgeLabel = formatUnreadBadge(unreadMessagesCount);
  const unreadNotificationsBadge = formatUnreadBadge(unreadNotificationsCount);
  const messagesAriaLabel =
    unreadMessagesCount > 0 ? `Tin nhắn (${unreadMessagesCount} chưa đọc)` : 'Tin nhắn';
  const notificationsAriaLabel =
    unreadNotificationsCount > 0
      ? `Thông báo (${unreadNotificationsCount} chưa đọc)`
      : 'Thông báo';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  const isActive = (path: string) => {
    if (path === ROUTES.HOME) return location.pathname === ROUTES.HOME;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        mobileToggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const navLinkClass = (path: string) =>
    `px-2.5 lg:px-3 py-1.5 rounded-sm text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
      isActive(path)
        ? 'text-brand-500 bg-brand-50 font-semibold'
        : 'text-text-primary hover:text-brand-500 hover:bg-surface-muted/50'
    }`;

  const mobileNavLinkClass = (path: string) =>
    `block px-3 py-2 rounded-sm text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
      isActive(path)
        ? 'text-brand-500 bg-brand-50 font-semibold'
        : 'text-text-primary hover:text-brand-500 hover:bg-surface-muted/50'
    }`;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-border-subtle shadow-soft-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <Link to={ROUTES.HOME} className="flex items-center gap-2 group">
          <div className="size-8 shrink-0 sm:size-9 rounded-md bg-brand-500 flex items-center justify-center text-white font-bold text-lg shadow-soft-sm group-hover:bg-brand-600 transition-colors">
            R
          </div>
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-heading font-extrabold tracking-tight text-brand-500 leading-none">
              Rent<span className="text-secondary-500">Mate</span>
            </span>
            <span className="text-[10px] text-text-muted font-medium tracking-wide">
              Campus Community
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1">
          <Link to={ROUTES.HOME} className={navLinkClass(ROUTES.HOME)}>
            Trang chủ
          </Link>
          <Link to={ROUTES.ROOMS} className={navLinkClass(ROUTES.ROOMS)}>
            Phòng trọ &amp; KTX
          </Link>
          {isAuthenticated && user && (
            <Link
              to={ROUTES.ROOMMATES}
              aria-current={isActive(ROUTES.ROOMMATES) ? 'page' : undefined}
              className={`${navLinkClass(ROUTES.ROOMMATES)} inline-flex items-center gap-1.5`}
            >
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ghép người ở ghép</span>
            </Link>
          )}
          {isAuthenticated && user?.role === 'admin' && (
            <Link
              to={ROUTES.ADMIN_DASHBOARD}
              className={`px-2.5 lg:px-3 py-1.5 rounded-sm text-sm font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                isActive(ROUTES.ADMIN_DASHBOARD)
                  ? 'text-brand-600 bg-brand-50 font-semibold'
                  : 'text-brand-500 hover:bg-brand-50/70'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quản trị hệ thống</span>
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {isAuthenticated && user ? (
            <>
              <NotificationBell />
              <Link
                to={ROUTES.MESSAGES}
                aria-label={messagesAriaLabel}
                title={messagesAriaLabel}
                aria-current={isActive(ROUTES.MESSAGES) ? 'page' : undefined}
                className={`relative inline-flex items-center justify-center w-9 h-9 rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                  isActive(ROUTES.MESSAGES)
                    ? 'border-brand-200 bg-brand-50 text-brand-600'
                    : 'border-border-subtle bg-surface-card text-text-primary hover:bg-canvas hover:text-brand-500'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                {unreadBadgeLabel && (
                  <span
                    className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-pill bg-danger text-white text-[10px] font-bold leading-none inline-flex items-center justify-center ring-2 ring-surface-card"
                    aria-hidden="true"
                  >
                    {unreadBadgeLabel}
                  </span>
                )}
              </Link>

              <div className="hidden md:block">
                <UserMenuDropdown
                  user={user}
                  currentPath={location.pathname}
                  onLogout={logout}
                />
              </div>

              <Link
                to={ROUTES.PROFILE}
                aria-label="Hồ sơ cá nhân"
                className="md:hidden rounded-full border border-brand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <UserAvatar
                  name={user.name}
                  avatarUrl={user.avatarUrl}
                  sizeClassName="w-8 h-8 text-xs"
                />
              </Link>
            </>
          ) : (
            <>
              <Link to={ROUTES.ROOMS}>
                <Button variant="eco" size="sm" className="hidden sm:inline-flex">
                  + Đăng tin KTX / Phòng
                </Button>
              </Link>
              <Link to={ROUTES.LOGIN}>
                <Button variant="outline" size="sm">
                  Đăng nhập
                </Button>
              </Link>
            </>
          )}

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-border-subtle bg-surface-card text-text-primary hover:bg-canvas transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            {isMobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Điều hướng di động"
          className="md:hidden border-t border-border-subtle bg-surface-card px-4 py-3 space-y-1 shadow-soft-sm"
        >
          <Link to={ROUTES.HOME} onClick={closeMobileMenu} className={mobileNavLinkClass(ROUTES.HOME)}>
            Trang chủ
          </Link>
          <Link to={ROUTES.ROOMS} onClick={closeMobileMenu} className={mobileNavLinkClass(ROUTES.ROOMS)}>
            Phòng trọ &amp; KTX
          </Link>
          {isAuthenticated && user && (
            <>
              <Link
                to={ROUTES.ROOMMATES}
                onClick={closeMobileMenu}
                aria-current={isActive(ROUTES.ROOMMATES) ? 'page' : undefined}
                className={`${mobileNavLinkClass(ROUTES.ROOMMATES)} flex items-center gap-2`}
              >
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ghép người ở ghép</span>
              </Link>
              <div className="my-1.5 border-t border-border-subtle" />
              <Link
                to={ROUTES.PROFILE}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.PROFILE)}
              >
                Hồ sơ cá nhân
              </Link>
              <Link
                to={ROUTES.CONTRACTS}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.CONTRACTS)}
              >
                Hợp đồng
              </Link>
              <Link
                to={ROUTES.INVOICES}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.INVOICES)}
              >
                Hóa đơn
              </Link>
              <Link
                to={ROUTES.INCIDENTS}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.INCIDENTS)}
              >
                Sự cố
              </Link>
              <Link
                to={ROUTES.COMPLAINTS}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.COMPLAINTS)}
              >
                Khiếu nại
              </Link>
              <Link
                to={ROUTES.MESSAGES}
                onClick={closeMobileMenu}
                aria-label={messagesAriaLabel}
                aria-current={isActive(ROUTES.MESSAGES) ? 'page' : undefined}
                className={`${mobileNavLinkClass(ROUTES.MESSAGES)} flex items-center justify-between gap-2`}
              >
                <span>Tin nhắn</span>
                {unreadBadgeLabel && (
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-pill bg-danger text-white text-xs font-semibold"
                  >
                    {unreadBadgeLabel}
                  </span>
                )}
              </Link>
              <Link
                to={ROUTES.NOTIFICATIONS}
                onClick={closeMobileMenu}
                aria-label={notificationsAriaLabel}
                aria-current={isActive(ROUTES.NOTIFICATIONS) ? 'page' : undefined}
                className={`${mobileNavLinkClass(ROUTES.NOTIFICATIONS)} flex items-center justify-between gap-2`}
              >
                <span>Thông báo</span>
                {unreadNotificationsBadge && (
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-pill bg-danger text-white text-xs font-semibold"
                  >
                    {unreadNotificationsBadge}
                  </span>
                )}
              </Link>
              {user?.role === 'landlord' && (
                <Link
                  to={ROUTES.LANDLORD_DASHBOARD}
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass(ROUTES.LANDLORD_DASHBOARD)}
                >
                  Cổng Chủ trọ
                </Link>
              )}
              {user?.role === 'admin' && (
                <Link
                  to={ROUTES.ADMIN_DASHBOARD}
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass(ROUTES.ADMIN_DASHBOARD)}
                >
                  Quản trị hệ thống
                </Link>
              )}
              <div className="my-1.5 border-t border-border-subtle" />
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  logout();
                }}
                className="w-full text-left px-3 py-2 rounded-sm text-sm font-medium text-danger hover:bg-danger-soft transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
              >
                Đăng xuất
              </button>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;

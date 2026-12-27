import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Menu, MessageSquare, User, X } from 'lucide-react';

import { useSavedRooms } from '@/features/rooms/saved/SavedRoomsProvider';
import { SavedRoomsDialog } from '@/features/rooms/layout/SavedRoomsDialog';
import UserAvatar from '@/components/ui/UserAvatar';
import { useAuth } from '@/hooks/useAuth';
import { useUnreadMessagesCount } from '@/hooks/useUnreadMessagesCount';
import { useUnreadNotificationsCount } from '@/hooks/useUnreadNotificationsCount';
import { ROUTES } from '@/routes/paths';
import { formatUnreadBadge } from '@/utils/messageValidation';

import { NotificationBell } from './NotificationBell';
import UserMenuDropdown from './UserMenuDropdown';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { saved } = useSavedRooms();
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
  const [showSaved, setShowSaved] = useState(false);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);

  const isHomeActive = location.pathname === ROUTES.HOME && location.hash !== '#chu-tro';
  const isRoomsActive =
    location.pathname === ROUTES.ROOMS || location.pathname.startsWith(`${ROUTES.ROOMS}/`);
  const isRoommatesActive =
    location.pathname === ROUTES.ROOMMATES ||
    location.pathname.startsWith(`${ROUTES.ROOMMATES}/`);
  const isMyRequestsActive =
    location.pathname === ROUTES.MY_REQUESTS ||
    location.pathname.startsWith(`${ROUTES.VIEWING_APPOINTMENTS}`) ||
    location.pathname.startsWith(`${ROUTES.RENTAL_REQUESTS}`);
  const isLandlordActive =
    location.pathname.startsWith('/landlord') || location.hash === '#chu-tro';

  const isActivePath = (path: string) => {
    if (path === ROUTES.HOME) return location.pathname === ROUTES.HOME;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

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

  const desktopNavClass = (active: boolean) =>
    active
      ? 'relative inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-chip px-3 text-sm font-semibold text-brand after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-brand lg:px-3.5 lg:after:inset-x-3.5'
      : 'inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-chip hover:text-brand lg:px-3.5';

  const mobileNavLinkClass = (path: string) =>
    `block px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
      isActivePath(path)
        ? 'text-brand bg-chip font-semibold'
        : 'text-ink hover:text-brand hover:bg-wash'
    }`;

  const landlordTarget =
    isAuthenticated && user?.role === 'landlord' ? ROUTES.LANDLORD_DASHBOARD : '/#chu-tro';

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line-strong/60 bg-white/95 shadow-xs backdrop-blur-md">
      <div className="shell flex min-h-[72px] items-center justify-between gap-3 py-1.5">
        {/* Logo */}
        <Link
          to={ROUTES.HOME}
          className="inline-flex shrink-0 items-center gap-3 p-1"
          aria-label="RentMate – Trang chủ"
        >
          <img
            src="/favicon.png"
            alt=""
            aria-hidden="true"
            className="size-10 shrink-0 rounded-xl border border-line-strong/80 bg-white object-cover"
          />
          <span>
            <span className="block text-xl leading-5 font-bold tracking-[-.5px] text-ink">
              RentMate
            </span>
            <span className="mt-1 block w-[98px] text-[11px] leading-3 font-medium text-muted">
              Kênh Thuê Phòng &amp; Ở Ghép
            </span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex lg:gap-1.5">
          <Link
            to={ROUTES.HOME}
            aria-current={isHomeActive ? 'page' : undefined}
            className={desktopNavClass(isHomeActive)}
          >
            Trang chủ
          </Link>
          <Link
            to={ROUTES.ROOMS}
            aria-current={isRoomsActive ? 'page' : undefined}
            className={desktopNavClass(isRoomsActive)}
          >
            Tìm phòng
          </Link>
          {(!isAuthenticated || user?.role === 'tenant') && (
            <Link
              to={ROUTES.ROOMMATES}
              aria-current={isRoommatesActive ? 'page' : undefined}
              className={desktopNavClass(isRoommatesActive)}
            >
              Ghép người ở ghép
            </Link>
          )}
          {isAuthenticated && user?.role === 'tenant' && (
            <Link
              to={ROUTES.MY_REQUESTS}
              aria-current={isMyRequestsActive ? 'page' : undefined}
              className={desktopNavClass(isMyRequestsActive)}
            >
              Hoạt động thuê
            </Link>
          )}
          <Link
            to={landlordTarget}
            aria-current={isLandlordActive ? 'page' : undefined}
            className={desktopNavClass(isLandlordActive)}
          >
            Dành cho chủ trọ
          </Link>
          {isAuthenticated && user?.role === 'admin' && (
            <Link
              to={ROUTES.ADMIN_DASHBOARD}
              aria-current={isActivePath(ROUTES.ADMIN_DASHBOARD) ? 'page' : undefined}
              className={desktopNavClass(isActivePath(ROUTES.ADMIN_DASHBOARD))}
            >
              Quản trị
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isAuthenticated && user ? (
            <>
              <button
                type="button"
                aria-label={`Phòng đã lưu (${saved.length})`}
                onClick={() => setShowSaved(true)}
                className="relative grid size-9 cursor-pointer place-items-center rounded-lg border border-line-strong bg-chip text-brand transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <Bookmark
                  className={`size-4 ${saved.length > 0 ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                {saved.length > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold tabular-nums text-white">
                    {saved.length}
                  </span>
                )}
              </button>

              <NotificationBell />

              <Link
                to={ROUTES.MESSAGES}
                aria-label={messagesAriaLabel}
                title={messagesAriaLabel}
                aria-current={isActivePath(ROUTES.MESSAGES) ? 'page' : undefined}
                className={`relative inline-flex size-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                  isActivePath(ROUTES.MESSAGES)
                    ? 'border-line-strong bg-chip text-brand'
                    : 'border-border-subtle bg-surface-card text-text-primary hover:bg-wash hover:text-brand'
                }`}
              >
                <MessageSquare className="size-4 shrink-0" aria-hidden="true" />
                {unreadBadgeLabel && (
                  <span
                    className="absolute -top-1.5 -right-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-pill bg-danger px-1 text-[10px] leading-none font-semibold tabular-nums text-white ring-2 ring-surface-card"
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
                className="rounded-full border border-brand-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 md:hidden"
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
              <Link
                to={ROUTES.LOGIN}
                className="hidden min-h-10 items-center px-2.5 text-sm font-semibold text-ink transition hover:text-brand sm:inline-flex"
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.REGISTER}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#14229c] sm:px-5"
              >
                Đăng ký
              </Link>
              <button
                type="button"
                aria-label={
                  saved.length > 0 ? `Phòng đã lưu (${saved.length})` : 'Tài khoản & phòng đã lưu'
                }
                onClick={() => setShowSaved(true)}
                className="relative grid size-10 place-items-center rounded-full border border-line-strong bg-chip text-ink transition hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <User className="size-4" aria-hidden="true" />
                {saved.length > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold tabular-nums text-white">
                    {saved.length}
                  </span>
                )}
              </button>
            </>
          )}

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-surface-card text-text-primary transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Điều hướng di động"
          className="space-y-1 border-t border-border-subtle bg-surface-card px-4 py-3 shadow-soft-sm md:hidden"
        >
          <Link to={ROUTES.HOME} onClick={closeMobileMenu} className={mobileNavLinkClass(ROUTES.HOME)}>
            Trang chủ
          </Link>
          <Link to={ROUTES.ROOMS} onClick={closeMobileMenu} className={mobileNavLinkClass(ROUTES.ROOMS)}>
            Tìm phòng
          </Link>
          {(!isAuthenticated || user?.role === 'tenant') && (
            <Link
              to={ROUTES.ROOMMATES}
              onClick={closeMobileMenu}
              className={mobileNavLinkClass(ROUTES.ROOMMATES)}
            >
              Ghép người ở ghép
            </Link>
          )}
          <Link
            to={landlordTarget}
            onClick={closeMobileMenu}
            className={mobileNavLinkClass(landlordTarget)}
          >
            Dành cho chủ trọ
          </Link>

          {!isAuthenticated && (
            <>
              <div className="my-1.5 border-t border-border-subtle" />
              <Link
                to={ROUTES.LOGIN}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.LOGIN)}
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.REGISTER}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.REGISTER)}
              >
                Đăng ký tài khoản
              </Link>
            </>
          )}

          {isAuthenticated && user && (
            <>
              <div className="my-1.5 border-t border-border-subtle" />
              <Link
                to={ROUTES.PROFILE}
                onClick={closeMobileMenu}
                className={mobileNavLinkClass(ROUTES.PROFILE)}
              >
                Hồ sơ cá nhân
              </Link>
              {user.role === 'tenant' && (
                <Link
                  to={ROUTES.MY_REQUESTS}
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass(ROUTES.MY_REQUESTS)}
                >
                  Hoạt động thuê trọ
                </Link>
              )}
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
                aria-current={isActivePath(ROUTES.MESSAGES) ? 'page' : undefined}
                className={`${mobileNavLinkClass(ROUTES.MESSAGES)} flex items-center justify-between gap-2`}
              >
                <span>Tin nhắn</span>
                {unreadBadgeLabel && (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-danger px-1.5 text-xs font-semibold text-white"
                  >
                    {unreadBadgeLabel}
                  </span>
                )}
              </Link>
              <Link
                to={ROUTES.NOTIFICATIONS}
                onClick={closeMobileMenu}
                aria-label={notificationsAriaLabel}
                aria-current={isActivePath(ROUTES.NOTIFICATIONS) ? 'page' : undefined}
                className={`${mobileNavLinkClass(ROUTES.NOTIFICATIONS)} flex items-center justify-between gap-2`}
              >
                <span>Thông báo</span>
                {unreadNotificationsBadge && (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-danger px-1.5 text-xs font-semibold text-white"
                  >
                    {unreadNotificationsBadge}
                  </span>
                )}
              </Link>
              {user.role === 'landlord' && (
                <Link
                  to={ROUTES.LANDLORD_DASHBOARD}
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass(ROUTES.LANDLORD_DASHBOARD)}
                >
                  Cổng Chủ trọ
                </Link>
              )}
              {user.role === 'admin' && (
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
                className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
              >
                Đăng xuất
              </button>
            </>
          )}
        </nav>
      )}

      {showSaved && <SavedRoomsDialog onClose={() => setShowSaved(false)} />}
    </header>
  );
};

export default Navbar;

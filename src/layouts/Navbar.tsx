import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

import { ROUTES } from '@/routes/paths';
import { useAuth } from '@/hooks/useAuth';
import { isSafeAvatarUrl } from '@/utils';

import Button from '@/components/ui/Button';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navLinkClass = (path: string) =>
    `px-3 py-1.5 rounded-sm text-sm font-medium transition-colors ${
      isActive(path)
        ? 'text-brand-500 bg-brand-50 font-semibold'
        : 'text-text-primary hover:text-brand-500 hover:bg-surface-muted/50'
    }`;

  const mobileNavLinkClass = (path: string) =>
    `block px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
      isActive(path)
        ? 'text-brand-500 bg-brand-50 font-semibold'
        : 'text-text-primary hover:text-brand-500 hover:bg-surface-muted/50'
    }`;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-border-subtle shadow-soft-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to={ROUTES.HOME} className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-md bg-brand-500 flex items-center justify-center text-white font-bold text-lg shadow-soft-sm group-hover:bg-brand-600 transition-colors">
            R
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-heading font-extrabold tracking-tight text-brand-500 leading-none">
              Rent<span className="text-secondary-500">Mate</span>
            </span>
            <span className="text-[10px] text-text-muted font-medium tracking-wide">Campus Community</span>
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
          {isAuthenticated && (
            <>
              <Link to={ROUTES.CONTRACTS} className={navLinkClass(ROUTES.CONTRACTS)}>
                Hợp đồng
              </Link>
              <Link to={ROUTES.INVOICES} className={navLinkClass(ROUTES.INVOICES)}>
                Hóa đơn
              </Link>
              <Link to={ROUTES.INCIDENTS} className={navLinkClass(ROUTES.INCIDENTS)}>
                Sự cố
              </Link>
            </>
          )}
          {isAuthenticated && user?.role === 'admin' && (
            <Link
              to={ROUTES.ADMIN_DASHBOARD}
              className={`px-3 py-1.5 rounded-sm text-sm font-medium transition-colors ${
                isActive(ROUTES.ADMIN_DASHBOARD)
                  ? 'text-purple-700 bg-purple-50 font-semibold'
                  : 'text-purple-600 hover:bg-purple-50/60'
              }`}
            >
              🛡️ Quản trị
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 sm:gap-2.5">
              {user.role === 'landlord' && (
                <Link
                  to={ROUTES.LANDLORD_DASHBOARD}
                  className="hidden sm:inline-flex rounded-sm px-2 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  Cổng Chủ trọ
                </Link>
              )}
              <Link
                to={ROUTES.PROFILE}
                title="Cài đặt tài khoản"
                className={`flex items-center gap-2 px-2.5 py-1 rounded-full border transition-colors ${
                  isActive(ROUTES.PROFILE)
                    ? 'bg-brand-50 border-brand-200'
                    : 'bg-canvas border-border-subtle hover:border-brand-300 hover:bg-brand-50/40'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-brand-500 text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0">
                  {isSafeAvatarUrl(user.avatarUrl) ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name || 'Avatar'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (user.name ?? '').trim().charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div className="flex-col text-left hidden sm:flex">
                  <span className="text-xs font-semibold text-text-primary truncate max-w-[120px]">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-text-muted capitalize">
                    {user.role}
                  </span>
                </div>
              </Link>

              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-xs text-text-muted hover:text-danger"
              >
                Đăng xuất
              </Button>
            </div>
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
          {isAuthenticated && (
            <>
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
                  🛡️ Quản trị
                </Link>
              )}
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;

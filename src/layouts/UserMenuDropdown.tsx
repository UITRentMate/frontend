import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarClock,
  ChevronDown,
  FileText,
  LogOut,
  MessageSquare,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
  Wrench,
} from 'lucide-react';

import { ROUTES } from '@/routes/paths';
import UserAvatar from '@/components/ui/UserAvatar';
import type { UserMenuDropdownProps, UserRole } from '@/types';

const ROLE_LABELS: Record<UserRole, string> = {
  tenant: 'Người thuê',
  landlord: 'Chủ trọ',
  admin: 'Quản trị viên',
};

export const UserMenuDropdown: React.FC<UserMenuDropdownProps> = ({
  user,
  currentPath,
  onLogout,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusLastOnOpenRef = useRef(false);

  const isRouteActive = (path: string) => {
    if (path === ROUTES.HOME) return currentPath === ROUTES.HOME;
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  useEffect(() => {
    setIsOpen(false);
  }, [currentPath]);

  const getMenuItems = (): HTMLElement[] => {
    if (!menuRef.current) return [];
    return Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  };

  useEffect(() => {
    if (!isOpen) return;

    const items = getMenuItems();
    if (items.length > 0) {
      const targetIndex = focusLastOnOpenRef.current ? items.length - 1 : 0;
      items[targetIndex]?.focus();
    }
    focusLastOnOpenRef.current = false;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [isOpen]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusLastOnOpenRef.current = event.key === 'ArrowUp';
      setIsOpen(true);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = getMenuItems();
    if (items.length === 0) return;

    const currentIndex = items.findIndex((el) => el === document.activeElement);

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
        items[nextIndex]?.focus();
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prevIndex =
          currentIndex === -1 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
        items[prevIndex]?.focus();
        break;
      }
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case 'Tab':
        setIsOpen(false);
        break;
      default:
        break;
    }
  };

  const roleLabel = Object.hasOwn(ROLE_LABELS, user.role) ? ROLE_LABELS[user.role] : user.role;

  const isTriggerActive =
    isOpen ||
    isRouteActive(ROUTES.PROFILE) ||
    isRouteActive(ROUTES.MY_REQUESTS) ||
    isRouteActive(ROUTES.VIEWING_APPOINTMENTS) ||
    isRouteActive(ROUTES.RENTAL_REQUESTS) ||
    isRouteActive(ROUTES.CONTRACTS) ||
    isRouteActive(ROUTES.INVOICES) ||
    isRouteActive(ROUTES.INCIDENTS) ||
    isRouteActive(ROUTES.COMPLAINTS) ||
    isRouteActive(ROUTES.MESSAGES) ||
    isRouteActive(ROUTES.LANDLORD_DASHBOARD) ||
    isRouteActive(ROUTES.ADMIN_DASHBOARD);

  const menuItemClass = (path: string) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
      isRouteActive(path)
        ? 'bg-brand-50 text-brand-600 font-semibold'
        : 'text-text-primary hover:bg-canvas hover:text-brand-500 font-medium'
    }`;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id="navbar-user-menu-trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="navbar-user-menu"
        aria-label="Mở menu tài khoản cá nhân"
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`flex items-center gap-2 px-2.5 py-1 rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
          isTriggerActive
            ? 'bg-brand-50 border-brand-200'
            : 'bg-canvas border-border-subtle hover:border-brand-300 hover:bg-brand-50/40'
        }`}
      >
        <UserAvatar name={user.name} avatarUrl={user.avatarUrl} sizeClassName="w-7 h-7 text-xs" />
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xs font-semibold text-text-primary truncate max-w-[130px] leading-tight">
            {user.name}
          </span>
          <span className="text-[10px] text-text-muted leading-tight">{roleLabel}</span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          id="navbar-user-menu"
          role="menu"
          aria-labelledby="navbar-user-menu-trigger"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 mt-2 w-64 rounded-lg bg-surface-card border border-border-subtle shadow-soft-lg py-2 z-50 animate-fadeIn"
        >
          <div className="px-3.5 py-2 border-b border-border-subtle">
            <p className="text-xs font-bold text-text-primary truncate">{user.name}</p>
            <p className="text-[11px] text-text-muted truncate">{user.email}</p>
          </div>

          <div role="group" aria-label="Tài khoản" className="p-1.5 space-y-0.5">
            <Link
              to={ROUTES.PROFILE}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={menuItemClass(ROUTES.PROFILE)}
            >
              <UserIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hồ sơ cá nhân</span>
            </Link>
          </div>

          <div role="separator" className="my-1 border-t border-border-subtle" />

          <div className="px-3.5 pt-1 pb-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
              Quản lý thuê phòng
            </span>
          </div>

          <div role="group" aria-label="Quản lý thuê phòng" className="p-1.5 space-y-0.5">
            {user.role === 'tenant' && (
              <Link
                to={ROUTES.MY_REQUESTS}
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className={menuItemClass(ROUTES.MY_REQUESTS)}
              >
                <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hoạt động thuê trọ</span>
              </Link>
            )}
            <Link
              to={ROUTES.CONTRACTS}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={menuItemClass(ROUTES.CONTRACTS)}
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hợp đồng</span>
            </Link>
            <Link
              to={ROUTES.INVOICES}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={menuItemClass(ROUTES.INVOICES)}
            >
              <Receipt className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hóa đơn</span>
            </Link>
            <Link
              to={ROUTES.INCIDENTS}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={menuItemClass(ROUTES.INCIDENTS)}
            >
              <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sự cố</span>
            </Link>
            <Link
              to={ROUTES.COMPLAINTS}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={menuItemClass(ROUTES.COMPLAINTS)}
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Khiếu nại</span>
            </Link>
            <Link
              to={ROUTES.MESSAGES}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className={menuItemClass(ROUTES.MESSAGES)}
            >
              <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tin nhắn</span>
            </Link>
          </div>

          {(user.role === 'landlord' || user.role === 'admin') && (
            <>
              <div role="separator" className="my-1 border-t border-border-subtle" />
              <div role="group" aria-label="Cổng quản lý" className="p-1.5 space-y-0.5">
                {user.role === 'landlord' && (
                  <Link
                    to={ROUTES.LANDLORD_DASHBOARD}
                    role="menuitem"
                    onClick={() => setIsOpen(false)}
                    className={menuItemClass(ROUTES.LANDLORD_DASHBOARD)}
                  >
                    <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Cổng Chủ trọ</span>
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link
                    to={ROUTES.ADMIN_DASHBOARD}
                    role="menuitem"
                    onClick={() => setIsOpen(false)}
                    className={menuItemClass(ROUTES.ADMIN_DASHBOARD)}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Quản trị hệ thống</span>
                  </Link>
                )}
              </div>
            </>
          )}

          <div role="separator" className="my-1 border-t border-border-subtle" />

          <div role="group" className="p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm font-medium text-danger hover:bg-danger-soft transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenuDropdown;

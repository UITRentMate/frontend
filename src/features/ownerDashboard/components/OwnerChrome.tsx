import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import * as icons from '@/assets/owner-dashboard';
import { dispatchOpenAiChatbot } from '@/features/ai-assistant/utils/uiHelpers';
import { useLandlordAppointmentsOverview } from '@/features/landlord-appointments/hooks/useLandlordAppointmentsOverview';
import { countOpenLandlordFunnelItems } from '@/features/landlord-appointments/utils/helpers';
import { useAuth } from '@/hooks/useAuth';
import { NotificationBell } from '@/layouts/NotificationBell';
import { ROUTES } from '@/routes/paths';

import { useOwnerDashboard } from '../hooks/useOwnerDashboard';
import type { OwnerChromeProps } from '../types';

const navigationGroups = [
  {
    label: 'Bất động sản',
    links: [
      { label: 'Khu trọ & Phòng trọ', icon: icons.properties, to: ROUTES.LANDLORD_PROPERTIES },
    ],
  },
  {
    label: 'Khách thuê & Hợp đồng',
    links: [
      {
        label: 'Lịch hẹn & Yêu cầu',
        icon: icons.appointments,
        to: ROUTES.LANDLORD_APPOINTMENTS,
        badge: true,
      },
      { label: 'Hợp đồng thuê', icon: icons.contracts, to: ROUTES.LANDLORD_CONTRACTS },
      { label: 'Cư dân & Tạm trú', icon: icons.residents, to: ROUTES.LANDLORD_RESIDENTS },
    ],
  },
  {
    label: 'Tài chính & Vận hành',
    links: [
      {
        label: 'Điện nước & Hóa đơn',
        icon: icons.invoices,
        to: ROUTES.LANDLORD_UTILITIES_INVOICES,
      },
      { label: 'Sổ công nợ', icon: icons.debt, to: ROUTES.LANDLORD_DEBT_LEDGER },
      {
        label: 'Báo cáo sự cố',
        icon: icons.incidents,
        to: ROUTES.LANDLORD_INCIDENTS,
        alert: true,
      },
    ],
  },
];

function closeTopbarMenus() {
  document
    .querySelectorAll<HTMLDetailsElement>('.owner-topbar details[open]')
    .forEach((element) => {
      element.open = false;
    });
}

export function OwnerSidebar({ onNavigate }: OwnerChromeProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const activePropertyId =
    location.pathname === ROUTES.LANDLORD_DASHBOARD ? searchParams.get('propertyId') : null;
  const { data } = useOwnerDashboard(activePropertyId);
  const { query: appointmentsQuery } = useLandlordAppointmentsOverview();
  const appointmentCount = appointmentsQuery.data
    ? countOpenLandlordFunnelItems(appointmentsQuery.data)
    : (data?.priorityTasks.pendingViewingAppointmentsCount ?? 0) +
      (data?.priorityTasks.pendingRentalRequestsCount ?? 0);

  return (
    <>
      <div className="owner-brand">
        <Link to={ROUTES.HOME}>
          <span className="owner-logo">
            <img src={icons.logo} alt="" />
          </span>
          RentMate
        </Link>
        <span className="owner-brand-badge">Cổng Chủ trọ</span>
      </div>
      <button
        type="button"
        className="owner-assistant"
        onClick={() => {
          onNavigate?.();
          dispatchOpenAiChatbot();
        }}
      >
        <img src={icons.assistant} alt="" />
        <span>Trợ lý AI RentMate</span>
        <i className="owner-status-dot" />
      </button>
      <nav className="owner-nav" aria-label="Điều hướng chủ trọ">
        <NavLink to={ROUTES.LANDLORD_DASHBOARD} end className="owner-nav-link" onClick={onNavigate}>
          <img src={icons.dashboard} alt="" />
          <span>Tổng quan</span>
        </NavLink>
        {navigationGroups.map((group) => (
          <div key={group.label} className="owner-nav-group">
            <h2>{group.label}</h2>
            {group.links.map((item) => (
              <NavLink key={item.label} to={item.to} className="owner-nav-link" onClick={onNavigate}>
                <img src={item.icon} alt="" />
                <span>{item.label}</span>
                {'badge' in item && <span className="owner-nav-badge">{appointmentCount}</span>}
                {'alert' in item && <i className="owner-status-dot bg-danger" />}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="owner-user">
        <span className="owner-user-avatar">
          <img src={icons.avatar} alt="" />
        </span>
        <div className="owner-user-copy">
          <p>
            <span title={user?.name}>{user?.name ?? 'Chủ trọ'}</span>
            <img src={icons.verified} alt="" />
          </p>
          <small>Cổng quản lý Chủ trọ</small>
        </div>
        <button type="button" onClick={logout} aria-label="Đăng xuất">
          <img src={icons.logout} alt="" />
        </button>
      </div>
    </>
  );
}

export function OwnerTopbar({ onMenuToggle }: OwnerChromeProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isOnDashboard = location.pathname === ROUTES.LANDLORD_DASHBOARD;
  const activePropertyId = isOnDashboard ? searchParams.get('propertyId') : null;

  const { data } = useOwnerDashboard(activePropertyId);
  const { query: appointmentsQuery } = useLandlordAppointmentsOverview();
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const receiptCount = data?.pendingReceipts.totalCount ?? 0;
  const activeAppointmentsCount = appointmentsQuery.data
    ? appointmentsQuery.data.appointments.filter(
        (item) => item.status === 'pending' || item.status === 'confirmed',
      ).length
    : (data?.todayAppointments.filter((item) => item.status !== 'COMPLETED').length ?? 0);

  const selectedProperty = activePropertyId
    ? data?.properties.find((item) => item.id === activePropertyId)
    : undefined;

  const normalizedSearch = search.trim().toLocaleLowerCase('vi');
  const matchingRooms = normalizedSearch
    ? (data?.propertyPreview?.rooms.filter((room) =>
        room.roomCode.toLocaleLowerCase('vi').includes(normalizedSearch),
      ) ?? [])
    : [];

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setSearch('');
        closeTopbarMenus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const handleSelectProperty = (propertyId: string | null) => {
    closeTopbarMenus();
    if (isOnDashboard) {
      const next = new URLSearchParams(searchParams);
      next.delete('room');
      if (propertyId) {
        next.set('propertyId', propertyId);
      } else {
        next.delete('propertyId');
      }
      setSearchParams(next, { replace: true });
      return;
    }
    navigate(
      propertyId
        ? `${ROUTES.LANDLORD_DASHBOARD}?propertyId=${encodeURIComponent(propertyId)}`
        : ROUTES.LANDLORD_DASHBOARD,
    );
  };

  const buildRoomLink = (roomCode: string) => {
    const params = new URLSearchParams();
    if (activePropertyId) params.set('propertyId', activePropertyId);
    params.set('room', roomCode);
    return `${ROUTES.LANDLORD_DASHBOARD}?${params.toString()}`;
  };

  return (
    <header className="owner-topbar">
      <button
        type="button"
        onClick={onMenuToggle}
        className="owner-mobile-toggle"
        aria-label="Mở điều hướng"
      >
        <span aria-hidden="true">☰</span>
      </button>
      <div className="owner-greeting">
        <strong>Xin chào, {user?.name ?? 'Chủ trọ'}!</strong>
        <p>
          {receiptCount} biên nhận chờ duyệt · {activeAppointmentsCount} lịch hẹn mở
        </p>
      </div>
      <details className="owner-property-menu">
        <summary className="owner-topbar-action">
          <img src={icons.propertiesFilter} alt="" />
          <span className="truncate">{selectedProperty?.name ?? 'Tất cả khu trọ'}</span>
          <img src={icons.chevronDown} alt="" />
        </summary>
        <div className="owner-dropdown" aria-label="Chọn khu trọ">
          <button
            type="button"
            className={!activePropertyId ? 'bg-brand-50 font-semibold text-brand-600' : ''}
            onClick={() => handleSelectProperty(null)}
          >
            Tất cả khu trọ
          </button>
          {(data?.properties ?? []).map((property) => (
            <button
              key={property.id}
              type="button"
              className={
                activePropertyId === property.id ? 'bg-brand-50 font-semibold text-brand-600' : ''
              }
              onClick={() => handleSelectProperty(property.id)}
            >
              {property.name} ({property.totalRooms} phòng)
            </button>
          ))}
          <Link to={ROUTES.LANDLORD_PROPERTIES} onClick={closeTopbarMenus}>
            Quản lý khu trọ &amp; phòng →
          </Link>
        </div>
      </details>
      <div className="owner-search">
        <img src={icons.search} alt="" />
        <input
          ref={searchRef}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm phòng xem trước…"
          aria-label="Tìm trong tối đa 12 phòng xem trước của khu trọ đang xem"
        />
        <kbd>Ctrl K</kbd>
        {normalizedSearch && (
          <div className="owner-dropdown" aria-label="Kết quả tìm kiếm phòng xem trước">
            {matchingRooms.length > 0 ? (
              matchingRooms.map((room) => (
                <Link key={room.id} onClick={() => setSearch('')} to={buildRoomLink(room.roomCode)}>
                  {room.roomCode}
                </Link>
              ))
            ) : (
              <p>Không tìm thấy trong danh sách phòng xem trước.</p>
            )}
          </div>
        )}
      </div>
      <details>
        <summary className="owner-topbar-action owner-task-trigger" aria-label="Thao tác nhanh">
          <img src={icons.aiTask} alt="" />
          <span>Thao tác</span>
        </summary>
        <div className="owner-dropdown">
          <Link to={ROUTES.LANDLORD_APPOINTMENTS} onClick={closeTopbarMenus}>
            Lịch hẹn &amp; Yêu cầu
          </Link>
          <Link to={ROUTES.LANDLORD_UTILITIES_INVOICES} onClick={closeTopbarMenus}>
            Ghi chỉ số điện nước &amp; Hóa đơn
          </Link>
          <Link to={ROUTES.LANDLORD_DEBT_LEDGER} onClick={closeTopbarMenus}>
            Sổ công nợ
          </Link>
        </div>
      </details>
      <NotificationBell />
      <Link to={ROUTES.PROFILE} className="owner-profile" aria-label="Hồ sơ của tôi">
        <img src={icons.profile} alt="" />
      </Link>
    </header>
  );
}

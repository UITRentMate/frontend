import { landlordAppointmentAssets } from '@/assets/landlord-appointments';

import type { AppointmentsSegmentedToolbarProps, AppointmentSource } from '../types';
import { padTwoDigits } from '../utils/helpers';

export function AppointmentsSegmentedToolbar({
  activeTab,
  requestsBadgeCount,
  appointmentsBadgeCount,
  searchQuery,
  roomFilter,
  rooms,
  roomOptions,
  propertyName,
  showAdvancedFilters,
  verifiedOnly,
  verifiedFilterAvailable = true,
  sourceFilter,
  showClosedHistory,
  onTabChange,
  onSearchChange,
  onRoomFilterChange,
  onToggleAdvancedFilters,
  onVerifiedOnlyChange,
  onSourceFilterChange,
  onToggleClosedHistory,
  onResetFilters,
}: AppointmentsSegmentedToolbarProps) {
  const isRequestsActive = activeTab === 'requests';
  const hasActiveAdvanced = verifiedOnly || sourceFilter !== 'all';

  return (
    <section className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-surface-card p-4 shadow-soft-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Phân hệ quản lý lịch hẹn và yêu cầu thuê"
          className="inline-flex flex-wrap items-stretch rounded-[12px] bg-canvas p-1 sm:flex-nowrap"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isRequestsActive}
            onClick={() => onTabChange('requests')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-[8px] px-4 py-2.5
              text-[14px]/[20px] transition focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-brand-500 ${
                isRequestsActive
                  ? 'bg-brand-500 font-semibold text-white shadow-soft-xs'
                  : 'font-semibold text-text-muted hover:text-text-primary'
              }`}
          >
            <img
              src={
                isRequestsActive
                  ? landlordAppointmentAssets.tabRequestsActiveIcon
                  : landlordAppointmentAssets.tabRequestsInactiveIcon
              }
              alt=""
              className="h-[15px] w-[12px] shrink-0"
            />
            <span>Yêu cầu thuê &amp; Giữ chỗ cọc</span>
            <span
              className={`rounded-pill px-1.5 py-0.5 text-[11px]/[14px] font-semibold tracking-[0.44px] ${
                isRequestsActive
                  ? 'bg-white/20 text-white'
                  : 'bg-surface-muted text-text-muted'
              }`}
            >
              {padTwoDigits(requestsBadgeCount)}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={!isRequestsActive}
            onClick={() => onTabChange('appointments')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-[8px] px-4 py-2.5
              text-[14px]/[20px] transition focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-brand-500 ${
                !isRequestsActive
                  ? 'bg-brand-500 font-semibold text-white shadow-soft-xs'
                  : 'font-semibold text-text-muted hover:text-text-primary'
              }`}
          >
            <img
              src={
                !isRequestsActive
                  ? landlordAppointmentAssets.tabAppointmentsActiveIcon
                  : landlordAppointmentAssets.tabAppointmentsInactiveIcon
              }
              alt=""
              className="h-[15px] w-[13.5px] shrink-0"
            />
            <span>Lịch hẹn xem phòng</span>
            <span
              className={`rounded-pill px-1.5 py-0.5 text-[11px]/[14px] font-semibold tracking-[0.44px] ${
                !isRequestsActive
                  ? 'bg-white/20 text-white'
                  : 'bg-surface-muted text-text-muted'
              }`}
            >
              {padTwoDigits(appointmentsBadgeCount)}
            </span>
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2 lg:max-w-[590px]">
          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <div className="relative min-w-[220px] flex-1">
              <img
                src={landlordAppointmentAssets.searchIcon}
                alt=""
                className="pointer-events-none absolute top-1/2 left-3.5 h-[13.5px] w-[13.5px] -translate-y-1/2"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Tìm tên khách, SĐT, số phòng..."
                aria-label="Tìm tên khách, số điện thoại hoặc số phòng"
                className="h-[36px] w-full rounded-[8px] border border-brand-200 bg-canvas pr-3 pl-9 text-[13px]
                  text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="relative min-w-[210px] sm:min-w-[245px]">
              <select
                value={roomFilter}
                onChange={(event) => onRoomFilterChange(event.target.value)}
                aria-label="Lọc theo phòng trong cơ sở"
                className="h-[36px] w-full appearance-none rounded-[8px] border border-brand-200 bg-brand-50/40
                  pr-8 pl-3 text-[13px] font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
              >
                <option value="all">Tất cả phòng ({propertyName})</option>
                {roomOptions && roomOptions.length > 0
                  ? roomOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        Phòng {opt.label}
                      </option>
                    ))
                  : rooms.map((room) => (
                      <option key={room} value={room}>
                        Phòng {room} ({propertyName})
                      </option>
                    ))}
              </select>
              <img
                src={landlordAppointmentAssets.chevronDownIcon}
                alt=""
                className="pointer-events-none absolute top-1/2 right-3 h-[4px] w-[8px] -translate-y-1/2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showAdvancedFilters}
              onClick={onToggleAdvancedFilters}
              className={`inline-flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[8px] border
                px-3 text-[12px]/[16px] font-semibold tracking-[0.18px] transition
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                  showAdvancedFilters || hasActiveAdvanced
                    ? 'border-brand-500 bg-brand-50 text-brand-500'
                    : 'border-brand-200 bg-brand-50/40 text-text-primary hover:bg-brand-50'
                }`}
            >
              <img
                src={landlordAppointmentAssets.filterIcon}
                alt=""
                className="h-[12px] w-[12px] shrink-0"
              />
              <span>Bộ lọc nâng cao</span>
            </button>

            <button
              type="button"
              aria-pressed={showClosedHistory}
              onClick={onToggleClosedHistory}
              className={`inline-flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[8px] border
                px-3 text-[12px]/[16px] font-semibold tracking-[0.18px] transition
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${
                  showClosedHistory
                    ? 'border-brand-500 bg-brand-50 text-brand-500'
                    : 'border-brand-200 bg-brand-50/40 text-text-muted hover:text-text-primary'
                }`}
            >
              <img
                src={landlordAppointmentAssets.archiveIcon}
                alt=""
                className="h-[13.5px] w-[13.5px] shrink-0"
              />
              <span>Lịch sử đã đóng</span>
            </button>
          </div>
        </div>
      </div>

      {showAdvancedFilters && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border-subtle
            bg-canvas px-3.5 py-2.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-4">
            <label
              className={`inline-flex items-center gap-2 font-medium ${
                verifiedFilterAvailable
                  ? 'cursor-pointer text-text-primary'
                  : 'cursor-not-allowed text-text-disabled'
              }`}
            >
              <input
                type="checkbox"
                checked={verifiedFilterAvailable ? verifiedOnly : false}
                disabled={!verifiedFilterAvailable}
                onChange={(event) => onVerifiedOnlyChange(event.target.checked)}
                className="size-4 accent-brand-500"
              />
              <span>
                Chỉ hiện khách đã xác thực CCCD
                {!verifiedFilterAvailable && ' (chưa hỗ trợ lọc theo trạng thái xác minh)'}
              </span>
            </label>

            {activeTab === 'appointments' && (
              <label className="inline-flex items-center gap-2 font-medium text-text-primary">
                <span className="text-text-muted">Nguồn lịch hẹn:</span>
                <select
                  value={sourceFilter}
                  onChange={(event) => onSourceFilterChange(event.target.value as AppointmentSource)}
                  className="rounded-[6px] border border-brand-200 bg-surface-card px-2.5 py-1 text-xs font-semibold text-text-primary"
                >
                  <option value="all">Tất cả nguồn</option>
                  <option value="app">RentMate App</option>
                  <option value="external">Ngoài hệ thống</option>
                </select>
              </label>
            )}
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="cursor-pointer rounded-[6px] px-1.5 py-0.5 font-semibold text-brand-500
              hover:underline focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-brand-500"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      )}
    </section>
  );
}

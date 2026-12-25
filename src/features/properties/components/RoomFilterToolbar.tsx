import { managementAssets } from '@/assets/property-management';

import { Button, Input } from '@/components/ui';

import { MANAGED_ROOM_STATUSES, ROOM_STATUS_CLASSES } from '@/features/rooms/managementConstants';

import type { RoomFilterToolbarProps } from '../types';

export function RoomFilterToolbar({
  property,
  rooms,
  search,
  floor,
  status,
  onSearchChange,
  onFloorChange,
  onStatusChange,
  onClearFilters,
  onOpenAddRoom,
  viewMode = 'grid',
  onViewModeChange,
  onExportCsv,
  onUnsupported,
}: RoomFilterToolbarProps) {
  return (
    <section
      className="p-4 border border-border-subtle rounded-[12px] bg-surface-card shadow-soft-sm"
      aria-label="Tìm kiếm và lọc phòng"
    >
      <div
        className="flex items-center gap-2 [&>div:first-child]:min-w-[160px] [&>div:first-child]:flex-1 [&>button]:shrink-0
          [&>button]:text-xs [&>button]:whitespace-nowrap [&_input]:bg-canvas max-[1250px]:flex-wrap
          max-[640px]:[&>div:first-child]:basis-full"
      >
        <Input
          id="room-search"
          aria-label="Tìm tên, mã phòng hoặc tên khách"
          placeholder="Tìm tên/mã phòng, tên khách..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          leftIcon={<img src={managementAssets.page.searchIcon} alt="" />}
        />
        <div
          className="flex shrink-0 rounded-sm border border-border-subtle bg-canvas p-1 [&_button]:flex [&_button]:items-center
            [&_button]:gap-[5px] [&_button]:rounded-xs [&_button]:px-[7px] [&_button]:py-[5px] [&_button]:text-[11px]
            [&_button]:text-text-muted [&_button[aria-pressed=true]]:bg-surface-card
            [&_button[aria-pressed=true]]:text-brand-500 [&_button[aria-pressed=true]]:shadow-soft-xs"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'grid'}
            onClick={() => onViewModeChange?.('grid')}
          >
            <img src={managementAssets.page.gridViewIcon} alt="" />
            Lưới
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => (onViewModeChange ? onViewModeChange('list') : onUnsupported())}
          >
            <img src={managementAssets.page.listViewIcon} alt="" />
            Danh sách
          </button>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={rooms.length === 0}
          onClick={() => (onExportCsv ? onExportCsv() : onUnsupported())}
        >
          <img src={managementAssets.page.exportExcelIcon} alt="" />
          Xuất Excel
        </Button>
        <Button type="button" disabled={!property} onClick={onOpenAddRoom}>
          <img src={managementAssets.page.addRoomIcon} alt="" />
          Thêm phòng mới
        </Button>
      </div>

      <div
        className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-3.5 [&>label]:flex
          [&>label]:items-center [&>label]:gap-2 [&>label]:text-[11px] [&>label]:text-text-muted
          [&_select]:rounded-sm [&_select]:bg-brand-500 [&_select]:px-2.5 [&_select]:py-[7px] [&_select]:text-white
          [&>div]:flex [&>div]:flex-wrap [&>div]:gap-1.5"
      >
        <label>
          Khu vực:{' '}
          <select
            aria-label="Lọc tầng"
            value={floor}
            onChange={(e) => onFloorChange(e.target.value)}
          >
            <option value="all">Tất cả các tầng</option>
            {property?.floors.map((floorValue) => (
              <option key={floorValue} value={floorValue}>
                {floorValue === 0 ? 'Tầng trệt' : `Tầng ${floorValue}`} (
                {rooms.filter((room) => room.floor === floorValue).length})
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Lọc trạng thái phòng">
          <button
            type="button"
            className="inline-block whitespace-nowrap rounded-pill border px-[9px] py-1 font-sans text-[10px]/[15px]
              font-semibold aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-current
              border-brand-200 bg-brand-50 text-brand-500"
            aria-pressed={status === 'all'}
            onClick={() => onStatusChange('all')}
          >
            Tất cả ({rooms.length})
          </button>
          {MANAGED_ROOM_STATUSES.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              className={`inline-block whitespace-nowrap rounded-pill border px-[9px] py-1 font-sans text-[10px]/[15px] font-semibold aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-current ${ROOM_STATUS_CLASSES[value]}`}
              aria-pressed={status === value}
              onClick={() => onStatusChange(value)}
            >
              ● {label} ({rooms.filter((room) => room.status === value).length})
            </button>
          ))}
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onClearFilters}>
          Xóa bộ lọc
        </Button>
      </div>
    </section>
  );
}

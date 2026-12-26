import { useNavigate } from 'react-router-dom';

import { Button, EmptyState, Loading, Modal } from '@/components/ui';
import { AddRoomModal } from '@/features/rooms/components/AddRoomModal';
import { RoomImagesModal } from '@/features/rooms/components/RoomImagesModal';
import { RoomManagementCard } from '@/features/rooms/components/RoomManagementCard';
import { RoomPricingModal } from '@/features/rooms/components/RoomPricingModal';
import { MANAGED_ROOM_STATUSES, ROOM_STATUS_CLASSES } from '@/features/rooms/managementConstants';
import { ROUTES } from '@/routes/paths';
import { rentFormatter } from '@/utils/formatCurrency';

import { usePropertyManagement } from '../hooks/usePropertyManagement';
import { AddPropertyModal } from './AddPropertyModal';
import { PropertyMetricsGrid } from './PropertyMetricsGrid';
import { PropertySelectorHeader } from './PropertySelectorHeader';
import { PropertySettingsModal } from './PropertySettingsModal';
import { RoomFilterToolbar } from './RoomFilterToolbar';

export function PropertyManagement() {
  const navigate = useNavigate();
  const management = usePropertyManagement();
  const {
    query,
    roomsQuery,
    activeRoomDetailQuery,
    property,
    properties,
    rooms,
    visibleRooms,
    pricingRoom,
    imagesRoom,
    modal,
    notice,
    actionError,
    lastUploadResult,
    isPending,
    isCardMutating,
    viewMode,
  } = management;
  const vacant = rooms.filter((room) => room.status === 'vacant').length;
  const occupied = rooms.filter((room) => room.status === 'occupied').length;
  const reserved = rooms.filter((room) => room.status === 'reserved').length;
  const expectedRevenue = rooms.reduce(
    (total, room) => total + (room.status === 'occupied' ? (room.monthlyRent ?? 0) : 0),
    0,
  );
  const otherVacantCount = pricingRoom
    ? rooms.filter((room) => room.status === 'vacant' && room.id !== pricingRoom.id).length
    : 0;

  const navigateContracts = () => {
    navigate(ROUTES.LANDLORD_CONTRACTS);
  };

  if (query.isPending) {
    return <Loading message="Đang tải khu trọ và phòng trọ..." />;
  }
  if (query.isError) {
    return (
      <EmptyState
        title="Không thể tải dữ liệu khu trọ"
        description={query.error.message}
        actionLabel="Thử lại"
        onAction={() => {
          void query.refetch();
        }}
      />
    );
  }

  return (
    <div
      className="flex flex-col gap-5 text-[13px] max-[640px]:gap-4 [&_button]:cursor-pointer [&_button]:gap-[7px]
        [&_select]:cursor-pointer"
    >
      <h1 className="sr-only">Quản lý khu trọ và phòng trọ</h1>

      <PropertySelectorHeader
        property={property}
        properties={properties}
        roomCount={rooms.length}
        vacantCount={vacant}
        onSelectProperty={management.selectProperty}
        onOpenSettings={() => management.openModal('settings')}
        onOpenAddProperty={() => management.openModal('property')}
      />

      <PropertyMetricsGrid
        totalRooms={rooms.length}
        occupiedCount={occupied}
        vacantCount={vacant}
        reservedCount={reserved}
        expectedRevenue={expectedRevenue}
      />

      <RoomFilterToolbar
        property={property}
        rooms={rooms}
        search={management.search}
        floor={management.floor}
        status={management.status}
        onSearchChange={management.setSearch}
        onFloorChange={management.setFloor}
        onStatusChange={management.setStatus}
        onClearFilters={management.clearFilters}
        onOpenAddRoom={() => management.openModal('room')}
        viewMode={viewMode}
        onViewModeChange={management.setViewMode}
        onExportCsv={management.exportCsv}
        onUnsupported={management.unsupported}
      />

      <div
        role="status"
        aria-live="polite"
        className={notice ? 'rounded-md border border-brand-200 bg-brand-50 px-4 py-3 text-brand-600' : 'sr-only'}
      >
        {notice}
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-md border border-danger-border bg-danger-soft px-4 py-3 text-xs font-medium text-danger"
        >
          {actionError}
        </div>
      )}

      {roomsQuery.isPending && property ? (
        <Loading message="Đang tải danh sách phòng..." />
      ) : roomsQuery.isError && property ? (
        <EmptyState
          title="Không thể tải danh sách phòng"
          description={roomsQuery.error.message}
          actionLabel="Thử lại"
          onAction={() => {
            void roomsQuery.refetch();
          }}
        />
      ) : (
        <>
          <p className="-mt-2.5 text-[11px] text-text-muted">
            Hiển thị {visibleRooms.length} / {rooms.length} phòng
          </p>

          {visibleRooms.length ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-3 items-stretch gap-4 max-[1250px]:grid-cols-2 max-[640px]:grid-cols-1">
                {visibleRooms.map((room) => (
                  <RoomManagementCard
                    key={room.id}
                    room={room}
                    isMutating={isCardMutating}
                    onConfigurePrice={management.openPricingModal}
                    onToggleVisibility={(target) => management.toggleVisibility.mutate(target)}
                    onToggleMaintenance={(target) => management.toggleMaintenance.mutate(target)}
                    onManageImages={management.openImagesModal}
                    onNavigateContracts={navigateContracts}
                    onUnsupported={management.unsupported}
                  />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-border-subtle bg-canvas text-text-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Mã phòng</th>
                      <th className="px-4 py-3 font-semibold">Tầng</th>
                      <th className="px-4 py-3 font-semibold">Diện tích / Sức chứa</th>
                      <th className="px-4 py-3 font-semibold">Giá thuê</th>
                      <th className="px-4 py-3 font-semibold">Trạng thái</th>
                      <th className="px-4 py-3 font-semibold">Hiển thị</th>
                      <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {visibleRooms.map((room) => {
                      const statusLabel = MANAGED_ROOM_STATUSES.find(
                        (item) => item.value === room.status,
                      )?.label;
                      const canToggle = room.status === 'vacant' || room.status === 'maintenance';
                      return (
                        <tr key={room.id} className="hover:bg-canvas/50">
                          <td className="px-4 py-3 font-semibold text-text-primary">{room.code}</td>
                          <td className="px-4 py-3 text-text-muted">
                            {room.floorRaw === null
                              ? '—'
                              : room.floor === 0
                                ? 'Tầng trệt'
                                : `Tầng ${room.floor}`}
                          </td>
                          <td className="px-4 py-3 text-text-muted">
                            {room.area} m² • {room.capacity} người
                          </td>
                          <td className="px-4 py-3 font-semibold text-brand-600">
                            {room.monthlyRent === null
                              ? '—'
                              : `${rentFormatter.format(room.monthlyRent)} đ`}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-pill border px-2 py-0.5 text-[10px] font-semibold ${ROOM_STATUS_CLASSES[room.status]}`}
                            >
                              {statusLabel}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              disabled={!canToggle || isCardMutating}
                              aria-pressed={room.isPublished}
                              aria-label={`Chuyển trạng thái hiển thị công khai phòng ${room.code}`}
                              onClick={() => management.toggleVisibility.mutate(room)}
                              className="font-semibold text-brand-500 hover:underline disabled:cursor-not-allowed disabled:text-text-disabled"
                            >
                              {room.isPublished ? 'Đang hiển thị' : 'Đã ẩn'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {room.status === 'vacant' && (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => management.openPricingModal(room)}
                                >
                                  Giá
                                </Button>
                              )}
                              {canToggle && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={isCardMutating}
                                  onClick={() => management.toggleMaintenance.mutate(room)}
                                >
                                  {room.status === 'maintenance' ? 'Mở lại' : 'Bảo trì'}
                                </Button>
                              )}
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => management.openImagesModal(room)}
                              >
                                Ảnh ({room.totalImages ?? 0})
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <EmptyState
              title={
                !property
                  ? 'Bạn chưa có khu trọ nào'
                  : rooms.length
                    ? 'Không tìm thấy phòng phù hợp'
                    : 'Khu trọ chưa có phòng'
              }
              description={
                !property
                  ? 'Tạo khu trọ đầu tiên để bắt đầu quản lý phòng, bảng giá và hình ảnh.'
                  : rooms.length
                    ? 'Thử đổi từ khóa hoặc xóa bộ lọc để xem tất cả phòng.'
                    : 'Thêm phòng đầu tiên cho khu trọ này.'
              }
              actionLabel={
                rooms.length ? 'Xóa bộ lọc' : property ? 'Thêm phòng mới' : 'Thêm khu trọ mới'
              }
              onAction={
                rooms.length
                  ? management.clearFilters
                  : () => management.openModal(property ? 'room' : 'property')
              }
            />
          )}
        </>
      )}

      {modal === 'property' && (
        <AddPropertyModal
          isPending={isPending}
          error={management.createProperty.error?.message ?? ''}
          onClose={management.closeModal}
          onSubmit={(values) => {
            if (!isPending) {
              management.createProperty.mutate(values);
            }
          }}
        />
      )}

      {modal === 'settings' && property && (
        <PropertySettingsModal
          key={property.id}
          property={property}
          rooms={rooms}
          isPending={isPending}
          error={management.updateSettings.error?.message ?? ''}
          onClose={management.closeModal}
          onSubmit={management.savePropertySettings}
          onUploadCoverImage={management.handleUploadCoverImage}
          onToggleArchive={management.handleToggleArchive}
        />
      )}

      {modal === 'room' && property && (
        <AddRoomModal
          key={property.id}
          propertyId={property.id}
          propertyName={property.name}
          floors={property.floors}
          rooms={rooms}
          isPending={isPending}
          error={management.createRoom.error?.message ?? ''}
          onClose={management.closeModal}
          onSubmit={management.saveRoom}
        />
      )}

      {modal === 'pricing' && pricingRoom && (
        activeRoomDetailQuery.isPending || activeRoomDetailQuery.isFetching ? (
          <Modal
            isOpen
            onClose={management.closeModal}
            title={`Cấu hình Giá & Dịch vụ — ${pricingRoom.code}`}
            size="lg"
          >
            <Loading message="Đang tải chi tiết bảng giá phòng..." />
          </Modal>
        ) : activeRoomDetailQuery.isError ? (
          <Modal
            isOpen
            onClose={management.closeModal}
            title={`Cấu hình Giá & Dịch vụ — ${pricingRoom.code}`}
            size="lg"
          >
            <EmptyState
              title="Không thể tải chi tiết phòng"
              description={activeRoomDetailQuery.error.message}
              actionLabel="Thử lại"
              onAction={() => {
                void activeRoomDetailQuery.refetch();
              }}
            />
          </Modal>
        ) : (
          <RoomPricingModal
            key={`${pricingRoom.id}-${activeRoomDetailQuery.dataUpdatedAt}`}
            room={pricingRoom}
            otherVacantCount={otherVacantCount}
            isPending={isPending}
            error={management.updateRoomPricing.error?.message ?? ''}
            onClose={management.closeModal}
            onSubmit={management.saveRoomPricing}
          />
        )
      )}

      {modal === 'images' && imagesRoom && (
        <RoomImagesModal
          key={imagesRoom.id}
          room={imagesRoom}
          isLoadingDetail={activeRoomDetailQuery.isPending}
          detailError={activeRoomDetailQuery.isError ? activeRoomDetailQuery.error.message : ''}
          onRetryDetail={() => {
            void activeRoomDetailQuery.refetch();
          }}
          isUploading={management.uploadRoomImages.isPending}
          isDeletingImageId={
            management.deleteRoomImage.isPending
              ? (management.deleteRoomImage.variables?.imageId ?? null)
              : null
          }
          error={
            management.uploadRoomImages.error?.message ??
            management.deleteRoomImage.error?.message ??
            ''
          }
          lastUploadResult={lastUploadResult}
          onClose={management.closeModal}
          onUploadBatch={(files) =>
            management.uploadRoomImages.mutate({ roomId: imagesRoom.id, files })
          }
          onDeleteImage={(imageId) =>
            management.deleteRoomImage.mutate({ roomId: imagesRoom.id, imageId })
          }
        />
      )}
    </div>
  );
}

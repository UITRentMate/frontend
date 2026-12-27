import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MANAGEMENT_UNSUPPORTED, PROPERTY_MANAGEMENT_MESSAGES } from '@/constants';
import { landlordPropertiesApi } from '@/features/landlord-properties/api/landlordPropertiesApi';
import { landlordPropertyKeys } from '@/features/landlord-properties/hooks/landlordPropertyKeys';
import { landlordRoomsApi } from '@/features/landlord-rooms/api/landlordRoomsApi';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import type { RoomOccupancyStatus, RoomVisibilityStatus } from '@/features/landlord-rooms/types';
import { mediaUploadsApi } from '@/features/media-uploads/api/mediaUploadsApi';
import type { BatchUploadResponse } from '@/features/media-uploads/types';
import { roomDiscoveryKeys } from '@/features/rooms/hooks/roomDiscoveryKeys';
import type {
  CreateManagedRoomInput,
  ManagedRoom,
  RoomFormValues,
  RoomPricingFormValues,
  RoomStatus,
  UpdateRoomPricingInput,
} from '@/features/rooms/types';
import { filterManagedRooms } from '@/features/rooms/utils/roomManagement';
import { useAuth } from '@/hooks/useAuth';

import type {
  ManagedProperty,
  PropertyFormValues,
  PropertySettingsValues,
} from '../types';
import {
  buildAddressString,
  exportManagedRoomsToCsv,
  fetchAllPages,
  mapPropertyCardToManagedProperty,
  mapRoomItemToManagedRoom,
} from '../utils/propertyManagementMappers';

export function usePropertyManagement() {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RoomStatus | 'all'>('all');
  const [floor, setFloor] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [modal, setModal] = useState<
    'property' | 'room' | 'settings' | 'pricing' | 'images' | null
  >(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [lastUploadResult, setLastUploadResult] = useState<BatchUploadResponse | null>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (modal === null && modalTriggerRef.current?.isConnected) {
      modalTriggerRef.current.focus();
      modalTriggerRef.current = null;
    }
  }, [modal]);

  const propertiesQuery = useQuery({
    queryKey: landlordPropertyKeys.list(userId, { page: 1, pageSize: 50 }),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        landlordPropertiesApi.list({ page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id),
    staleTime: 1000 * 60 * 2,
  });

  const rawProperties = propertiesQuery.data ?? [];
  const activePropertyCard =
    rawProperties.find((item) => item.id === selectedId) ?? rawProperties[0];
  const activePropertyId = activePropertyCard?.id ?? '';

  const propertyDetailQuery = useQuery({
    queryKey: landlordPropertyKeys.detail(userId, activePropertyId),
    queryFn: ({ signal }) => landlordPropertiesApi.getDetail(activePropertyId, signal),
    enabled: Boolean(user?.id && activePropertyId),
    staleTime: 1000 * 60 * 2,
  });

  const roomsQuery = useQuery({
    queryKey: landlordRoomKeys.list(userId, activePropertyId, { page: 1, pageSize: 50 }),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        landlordRoomsApi.listByProperty(activePropertyId, { page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id && activePropertyId),
    staleTime: 1000 * 60 * 2,
  });

  const activeRoomDetailQuery = useQuery({
    queryKey: landlordRoomKeys.detail(userId, activeRoomId ?? ''),
    queryFn: ({ signal }) => landlordRoomsApi.getDetail(activeRoomId as string, signal),
    enabled: Boolean(
      user?.id && activeRoomId && (modal === 'pricing' || modal === 'images'),
    ),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const properties: ManagedProperty[] = rawProperties.map((card) =>
    mapPropertyCardToManagedProperty(
      card,
      card.id === activePropertyId ? propertyDetailQuery.data : undefined,
    ),
  );
  const property = properties.find((item) => item.id === activePropertyId);
  const rooms: ManagedRoom[] = (roomsQuery.data ?? []).map((item) =>
    mapRoomItemToManagedRoom(
      item,
      item.id === activeRoomId ? activeRoomDetailQuery.data : undefined,
    ),
  );
  const visibleRooms = filterManagedRooms(rooms, search, status, floor);
  const activeRoom = rooms.find((room) => room.id === activeRoomId) ?? null;

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: landlordPropertyKeys.user(userId) }),
      queryClient.invalidateQueries({ queryKey: landlordRoomKeys.user(userId) }),
      queryClient.invalidateQueries({ queryKey: roomDiscoveryKeys.all }),
    ]);
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setFloor('all');
  };

  const createProperty = useMutation({
    mutationFn: (values: PropertyFormValues) =>
      landlordPropertiesApi.create({
        name: values.name.trim(),
        address: buildAddressString(values),
        houseRules: values.houseRules?.trim() || null,
        coverImageUrl: values.coverImageUrl ?? null,
        amenityIds: values.amenityIds ?? [],
      }),
    onSuccess: async (created) => {
      setSelectedId(created.id);
      clearFilters();
      setActionError('');
      setNotice(PROPERTY_MANAGEMENT_MESSAGES.PROPERTY_CREATED);
      await invalidateAll();
      setModal('room');
    },
  });

  const updateSettings = useMutation({
    mutationFn: async (input: { propertyId: string; values: PropertySettingsValues }) =>
      landlordPropertiesApi.update(input.propertyId, {
        name: input.values.name.trim(),
        address: buildAddressString(input.values),
        houseRules: input.values.houseRules?.trim() || null,
        coverImageUrl:
          input.values.coverImageUrl !== undefined
            ? input.values.coverImageUrl
            : (property?.coverImageUrl ?? null),
        amenityIds: input.values.amenityIds ?? [],
      }),
    onSuccess: async () => {
      setActionError('');
      setNotice(PROPERTY_MANAGEMENT_MESSAGES.SETTINGS_UPDATED);
      await invalidateAll();
      setModal(null);
    },
  });

  const uploadCoverImage = useMutation({
    mutationFn: (input: { propertyId: string; file: File }) =>
      mediaUploadsApi.uploadPropertyCoverImage(input.propertyId, input.file),
    onSuccess: async () => {
      setActionError('');
      setNotice('Đã cập nhật ảnh bìa khu trọ.');
      await invalidateAll();
    },
  });

  const toggleArchive = useMutation({
    mutationFn: (input: { propertyId: string; nextArchived: boolean }) =>
      input.nextArchived
        ? landlordPropertiesApi.archive(input.propertyId)
        : landlordPropertiesApi.unarchive(input.propertyId),
    onSuccess: async (response, variables) => {
      setActionError('');
      setNotice(
        response.message ||
          (variables.nextArchived ? 'Đã lưu trữ khu trọ.' : 'Đã khôi phục khu trọ.'),
      );
      await invalidateAll();
    },
  });

  const createRoom = useMutation({
    mutationFn: (input: CreateManagedRoomInput) => {
      const floorText = input.values.floor.trim();
      const serviceFees = (input.values.serviceFees ?? [])
        .filter((fee) => fee.enabled && fee.name.trim())
        .map((fee) => ({
          feeName: fee.name.trim(),
          monthlyAmount: fee.amount,
          isRequired: true,
        }));
      const trimmedDescription = input.values.description?.trim() ?? '';
      return landlordRoomsApi.create(input.propertyId, {
        roomCode: input.values.code.trim(),
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
        floor: floorText === '' ? null : Number(floorText),
        areaM2: Number(input.values.area),
        maxOccupants: Number(input.values.capacity),
        monthlyRent: Number(input.values.monthlyRent ?? 0),
        depositRequired: Number(input.values.depositRequired ?? 0),
        electricityRate: Number(input.values.electricityRate ?? 0),
        waterRate: Number(input.values.waterRate ?? 0),
        amenityIds: input.values.amenityIds ?? [],
        serviceFees,
      });
    },
    onSuccess: async () => {
      clearFilters();
      setActionError('');
      setNotice(PROPERTY_MANAGEMENT_MESSAGES.ROOM_CREATED);
      await invalidateAll();
    },
  });

  const updateRoomPricing = useMutation({
    mutationFn: async (input: {
      room: ManagedRoom;
      values: RoomPricingFormValues;
    }) => {
      const detail =
        activeRoomDetailQuery.data?.id === input.room.id
          ? activeRoomDetailQuery.data
          : await landlordRoomsApi.getDetail(input.room.id);
      const serviceFees = input.values.serviceFees
        .filter((fee) => fee.enabled && fee.name.trim())
        .map((fee) => ({
          feeName: fee.name.trim(),
          monthlyAmount: fee.amount,
          isRequired: true,
        }));

      const trimmedDescription = input.values.description?.trim() ?? '';
      await landlordRoomsApi.update(input.room.id, {
        roomCode: detail.roomCode,
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
        floor: detail.floor ?? null,
        areaM2: Number(detail.areaM2),
        maxOccupants: detail.maxOccupants,
        monthlyRent: Number(input.values.monthlyRent),
        depositRequired: Number(input.values.depositAmount),
        electricityRate: Number(input.values.electricityRate),
        waterRate: Number(input.values.waterRate),
        amenityIds: detail.amenities.map((a) => a.id),
        serviceFees,
      });

      const currentVisible = detail.visibilityStatus === 'VISIBLE';
      if (input.values.isPublished !== currentVisible) {
        const nextVisibility: RoomVisibilityStatus = input.values.isPublished
          ? 'VISIBLE'
          : 'HIDDEN';
        try {
          await landlordRoomsApi.updateVisibility(input.room.id, {
            visibilityStatus: nextVisibility,
          });
        } catch (err) {
          await invalidateAll();
          throw err;
        }
      }
    },
    onSuccess: async () => {
      setActionError('');
      setNotice(PROPERTY_MANAGEMENT_MESSAGES.ROOM_PRICING_UPDATED);
      await invalidateAll();
      setModal(null);
      setActiveRoomId(null);
    },
  });

  const toggleVisibility = useMutation({
    mutationFn: (room: ManagedRoom) => {
      const nextVisibility: RoomVisibilityStatus = room.isPublished ? 'HIDDEN' : 'VISIBLE';
      return landlordRoomsApi.updateVisibility(room.id, {
        visibilityStatus: nextVisibility,
      });
    },
    onSuccess: async (updated) => {
      setActionError('');
      setNotice(
        updated.visibilityStatus === 'VISIBLE'
          ? `Đã bật hiển thị công khai phòng ${updated.roomCode}.`
          : `Đã ẩn tin phòng ${updated.roomCode}.`,
      );
      await invalidateAll();
    },
    onError: (err) => {
      setNotice('');
      setActionError(err.message);
    },
  });

  const toggleMaintenance = useMutation({
    mutationFn: (room: ManagedRoom) => {
      const nextStatus: RoomOccupancyStatus =
        room.status === 'maintenance' ? 'VACANT' : 'MAINTENANCE';
      return landlordRoomsApi.updateOperationalStatus(room.id, {
        occupancyStatus: nextStatus,
      });
    },
    onSuccess: async (updated) => {
      setActionError('');
      setNotice(
        updated.occupancyStatus === 'MAINTENANCE'
          ? `Đã chuyển phòng ${updated.roomCode} sang trạng thái bảo trì.`
          : `Đã mở lại phòng ${updated.roomCode} (Trống).`,
      );
      await invalidateAll();
    },
    onError: (err) => {
      setNotice('');
      setActionError(err.message);
    },
  });

  const uploadRoomImages = useMutation({
    mutationFn: (input: { roomId: string; files: File[] }) =>
      mediaUploadsApi.uploadRoomImages(input.roomId, input.files),
    onSuccess: async (result) => {
      setLastUploadResult(result);
      if (result.summary.succeeded === 0) {
        setNotice('');
        setActionError(
          `Không tải lên được ảnh nào (0/${result.summary.totalRequested} thành công).`,
        );
      } else {
        setActionError('');
        setNotice(
          `Đã tải ${result.summary.succeeded}/${result.summary.totalRequested} ảnh phòng.`,
        );
      }
      await invalidateAll();
    },
  });

  const deleteRoomImage = useMutation({
    mutationFn: (input: { roomId: string; imageId: string }) =>
      mediaUploadsApi.deleteRoomImage(input.roomId, input.imageId),
    onSuccess: async () => {
      setActionError('');
      setNotice('Đã xóa ảnh phòng thành công.');
      await invalidateAll();
    },
  });

  const isPending =
    createProperty.isPending ||
    updateSettings.isPending ||
    uploadCoverImage.isPending ||
    toggleArchive.isPending ||
    createRoom.isPending ||
    uploadRoomImages.isPending ||
    updateRoomPricing.isPending;

  const isCardMutating = toggleVisibility.isPending || toggleMaintenance.isPending;

  const captureTrigger = () => {
    modalTriggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
  };

  const resetMutations = () => {
    createProperty.reset();
    updateSettings.reset();
    uploadCoverImage.reset();
    toggleArchive.reset();
    createRoom.reset();
    updateRoomPricing.reset();
    uploadRoomImages.reset();
    deleteRoomImage.reset();
    setLastUploadResult(null);
  };

  const closeModal = () => {
    if (isPending || uploadRoomImages.isPending || deleteRoomImage.isPending) return;
    resetMutations();
    setModal(null);
    setActiveRoomId(null);
  };

  const openModal = (next: 'property' | 'room' | 'settings') => {
    captureTrigger();
    resetMutations();
    setActionError('');
    setActiveRoomId(null);
    setModal(next);
  };

  const openPricingModal = (room: ManagedRoom) => {
    captureTrigger();
    resetMutations();
    setActionError('');
    setActiveRoomId(room.id);
    setModal('pricing');
  };

  const openImagesModal = (room: ManagedRoom) => {
    captureTrigger();
    resetMutations();
    setActionError('');
    setActiveRoomId(room.id);
    setModal('images');
  };

  const savePropertySettings = (values: PropertySettingsValues) => {
    if (!property || isPending) return;
    updateSettings.mutate({ propertyId: property.id, values });
  };

  const handleUploadCoverImage = async (file: File) => {
    if (!property) return;
    await uploadCoverImage.mutateAsync({ propertyId: property.id, file });
  };

  const handleToggleArchive = async (nextArchived: boolean) => {
    if (!property) return;
    await toggleArchive.mutateAsync({ propertyId: property.id, nextArchived });
  };

  const saveRoom = (
    values: RoomFormValues,
    configurePrice: boolean,
    initialImages: File[] = [],
  ) => {
    if (!property || isPending) return;
    createRoom.mutate(
      { propertyId: property.id, values },
      {
        onSuccess: async (created) => {
          queryClient.setQueryData(landlordRoomKeys.detail(userId, created.id), created);
          if (initialImages.length > 0) {
            try {
              const uploadResult = await uploadRoomImages.mutateAsync({
                roomId: created.id,
                files: initialImages,
              });
              if (uploadResult.summary.succeeded < uploadResult.summary.totalRequested) {
                setActiveRoomId(created.id);
                setModal('images');
                return;
              }
            } catch (uploadErr) {
              setActionError(
                `Đã tạo phòng ${created.roomCode}, nhưng chưa tải được ảnh (${
                  uploadErr instanceof Error ? uploadErr.message : 'lỗi không xác định'
                }). Bạn có thể thử tải lại tại đây.`,
              );
              setActiveRoomId(created.id);
              setModal('images');
              return;
            }
          }
          if (configurePrice) {
            setActiveRoomId(created.id);
            setModal('pricing');
          } else {
            setModal(null);
          }
        },
      },
    );
  };

  const saveRoomPricing = (values: RoomPricingFormValues) => {
    if (!activeRoom || isPending) return;
    updateRoomPricing.mutate({ room: activeRoom, values });
  };

  const selectProperty = (nextId: string) => {
    if (nextId !== activePropertyId) {
      setSelectedId(nextId);
      clearFilters();
      setNotice('');
      setActionError('');
      setModal(null);
      setActiveRoomId(null);
    }
  };

  const exportCsv = () => {
    const csv = exportManagedRoomsToCsv(visibleRooms);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `danh-sach-phong-${property?.name || 'rentmate'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Đã xuất CSV ${visibleRooms.length} phòng.`);
  };

  return {
    query: propertiesQuery,
    roomsQuery,
    activeRoomDetailQuery,
    property,
    properties,
    rooms,
    visibleRooms,
    pricingRoom: activeRoom,
    imagesRoom: activeRoom,
    search,
    setSearch,
    status,
    setStatus,
    floor,
    setFloor,
    viewMode,
    setViewMode,
    clearFilters,
    modal,
    openModal,
    openPricingModal,
    openImagesModal,
    closeModal,
    notice,
    actionError,
    lastUploadResult,
    isPending,
    isCardMutating,
    createProperty,
    updateSettings,
    uploadCoverImage,
    toggleArchive,
    createRoom,
    updateRoomPricing,
    toggleVisibility,
    toggleMaintenance,
    uploadRoomImages,
    deleteRoomImage,
    selectProperty,
    savePropertySettings,
    handleUploadCoverImage,
    handleToggleArchive,
    saveRoom,
    saveRoomPricing,
    exportCsv,
    unsupported: () => setNotice(MANAGEMENT_UNSUPPORTED),
  };
}

export type { UpdateRoomPricingInput };

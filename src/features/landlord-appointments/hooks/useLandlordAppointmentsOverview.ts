import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { landlordPropertiesApi } from '@/features/landlord-properties/api/landlordPropertiesApi';
import { landlordRoomsApi } from '@/features/landlord-rooms/api/landlordRoomsApi';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { rentalRequestsApi } from '@/features/rental-requests/api/rentalRequestsApi';
import { viewingAppointmentsApi } from '@/features/viewing-appointments/api/viewingAppointmentsApi';
import {
  ACTIVE_HOLD_CONTRACT_STATUSES,
  buildAppointmentsActivityTimeline,
  mapAppointmentItemToCard,
} from '@/features/viewing-appointments/utils/pr3a1Mappers';
import { useAuth } from '@/hooks/useAuth';
import type { ApiError } from '@/types/api.types';
import { tokenStorage } from '@/utils/tokenStorage';

import type {
  DepositHoldItem,
  DepositPaymentStatus,
  FunnelLogItem,
  LandlordAppointmentsOverview,
  ProposedSlot,
  RentalRequestItem,
  RoomOption,
  TimelineMilestone,
  ViewingAppointmentItem,
} from '../types';
import { getTodayDateIso, shouldRetryLandlordAppointmentsQuery } from '../utils/helpers';
import { landlordAppointmentsKeys } from './landlordAppointmentsKeys';

export interface LiveLandlordAppointmentsData extends LandlordAppointmentsOverview {
  roomOptions: RoomOption[];
  roomIdByLabel: Record<string, string>;
  pendingReceiptIdByContract: Record<string, string>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RM';
  return parts
    .slice(-2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function toVietnamDateIso(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return getTodayDateIso();
  const vn = new Date(date.getTime() + 7 * 3600_000);
  return vn.toISOString().slice(0, 10);
}

function toVietnamTime24(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '09:00';
  const vn = new Date(date.getTime() + 7 * 3600_000);
  return vn.toISOString().slice(11, 16);
}

function formatShortDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function computeDayIndex(dateIso: string, todayIso: string): number {
  const diffMs = Date.parse(`${dateIso}T00:00:00Z`) - Date.parse(`${todayIso}T00:00:00Z`);
  return Math.max(0, Math.min(6, Math.round(diffMs / 86_400_000)));
}

function mapContractStatusToDepositStatus(status: string): DepositPaymentStatus {
  switch (status) {
    case 'DEPOSIT_CONFIRMED':
      return 'paid';
    case 'ACTIVE':
      return 'contract_activated';
    case 'CANCELLED':
    case 'EXPIRED':
      return 'cancelled';
    default:
      return 'awaiting_payment';
  }
}

export function useLandlordAppointmentsOverview() {
  const { user, isAuthenticated, logout } = useAuth();
  const userId = user?.id || 'anonymous';
  const hasToken = Boolean(tokenStorage.getAccessToken());
  const hasSession = Boolean(isAuthenticated && user?.id && hasToken);

  const query = useQuery<LiveLandlordAppointmentsData, ApiError | Error>({
    queryKey: landlordAppointmentsKeys.overview(userId),
    queryFn: async ({ signal }) => {
      const [properties, rawAppointments, rawRequests, rawContracts] = await Promise.all([
        fetchAllPages((page, pageSize) => landlordPropertiesApi.list({ page, pageSize }, signal)),
        fetchAllPages((page, pageSize) =>
          viewingAppointmentsApi
            .list({ page, pageSize }, signal)
            .then((res) => ({ ...res, totalItems: res.total })),
        ),
        fetchAllPages((page, pageSize) => rentalRequestsApi.list({ page, pageSize }, signal)),
        fetchAllPages((page, pageSize) => contractsDepositsApi.list({ page, pageSize }, signal)),
      ]);

      const roomsByProperty = await Promise.all(
        properties.map((prop) =>
          fetchAllPages((page, pageSize) =>
            landlordRoomsApi.listByProperty(prop.id, { page, pageSize }, signal),
          ).then((items) => items.map((room) => ({ room, propertyName: prop.name }))),
        ),
      );

      const roomIdByLabel: Record<string, string> = {};
      const roomRentById: Record<string, number> = {};
      const roomFloorById: Record<string, number | null> = {};
      const roomLabels: string[] = [];
      const roomOptions: RoomOption[] = [];
      const multiProperty = properties.length > 1;

      for (const entry of roomsByProperty.flat()) {
        const label = multiProperty
          ? `${entry.room.roomCode} (${entry.propertyName})`
          : entry.room.roomCode;
        roomIdByLabel[label] = entry.room.id;
        roomRentById[entry.room.id] = Number(entry.room.monthlyRent);
        roomFloorById[entry.room.id] = entry.room.floor ?? null;
        roomLabels.push(label);
        roomOptions.push({ id: entry.room.id, label });
      }

      const todayDateIso = getTodayDateIso();
      const todayDateLabel = new Date().toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

      const mappedCards = rawAppointments.map(mapAppointmentItemToCard);
      const appointments: ViewingAppointmentItem[] = mappedCards.map((card, idx) => {
        const primarySlot = card.selectedSlot ?? card.proposedSlots[0] ?? null;
        const scheduledDateIso = primarySlot
          ? toVietnamDateIso(primarySlot.startAt)
          : todayDateIso;
        const proposedSlots: ProposedSlot[] = card.proposedSlots.map((slot) => {
          const slotDate = toVietnamDateIso(slot.startAt);
          const time24 = toVietnamTime24(slot.startAt);
          return {
            id: slot.id,
            label: `${formatShortDateTime(slot.startAt)}`,
            time24,
            dayIndex: computeDayIndex(slotDate, todayDateIso),
          };
        });
        return {
          id: card.appointmentId,
          roomId: card.roomId,
          roomCode: card.roomCode,
          floorLabel:
            roomFloorById[card.roomId] === null || roomFloorById[card.roomId] === undefined
              ? '—'
              : roomFloorById[card.roomId] === 0
                ? 'Tầng trệt'
                : `Tầng ${roomFloorById[card.roomId]}`,
          monthlyRent: roomRentById[card.roomId] ?? 0,
          createdAgo: formatShortDateTime(card.createdAt),
          guestName: card.guestName,
          initials: getInitials(card.guestName),
          avatarTone: idx % 3 === 0 ? 'brand' : idx % 3 === 1 ? 'indigo' : 'eco',
          verified: false,
          phone: card.contactPhone || 'Chưa cung cấp',
          guestRole: card.source === 'external' ? 'Khách vãng lai' : 'Người thuê RentMate',
          source: card.source,
          sourceLabel: card.source === 'external' ? 'Khách ngoài' : 'Ứng dụng',
          proposedSlots,
          selectedSlotId: card.selectedSlot?.id,
          scheduledTimeLabel: primarySlot
            ? formatShortDateTime(primarySlot.startAt)
            : 'Chờ chọn khung giờ',
          scheduledDateIso,
          dayIndex: computeDayIndex(scheduledDateIso, todayDateIso),
          note: card.note ?? undefined,
          status: card.status,
          cancelReason: card.cancellationReason ?? card.rejectionReason ?? undefined,
        };
      });

      const rentalRequests: RentalRequestItem[] = rawRequests.map((req) => {
        const floorVal = roomFloorById[req.roomId];
        return {
          id: req.id,
          roomId: req.roomId,
          roomCode: req.room.roomCode,
          floorLabel:
            floorVal === null || floorVal === undefined
              ? '—'
              : floorVal === 0
                ? 'Tầng trệt'
                : `Tầng ${floorVal}`,
          roomStatusLabel:
            req.status === 'APPROVED'
              ? 'Đã duyệt'
              : req.status === 'REJECTED'
                ? 'Đã từ chối'
                : 'Chờ duyệt',
          monthlyRent: roomRentById[req.roomId] ?? 0,
          submittedAgo: formatShortDateTime(req.createdAt),
          applicantName: req.tenant.fullName,
          initials: getInitials(req.tenant.fullName),
          verifiedCccd: false,
          phone: '',
          occupation: req.roommateGroupId ? 'Thuê theo nhóm ở ghép' : 'Thuê cá nhân',
          reliabilityScore: null,
          occupantsCount: req.roommateGroupId ? null : 1,
          occupantsNote: req.roommateGroupId ? 'Nhóm ở ghép (xem chi tiết)' : 'Cá nhân',
          expectedMoveIn: req.desiredMoveInDate,
          leaseTermMonths: req.durationMonths ?? 12,
          note: req.message ?? '',
          status:
            req.status === 'APPROVED'
              ? 'approved'
              : req.status === 'REJECTED'
                ? 'rejected'
                : 'pending',
          rejectionReason: req.rejectionReason ?? undefined,
          attachments: [],
        };
      });

      const holdContracts: ContractDetailDTO[] = rawContracts.filter((contract) =>
        (ACTIVE_HOLD_CONTRACT_STATUSES as readonly string[]).includes(contract.status),
      );
      const pendingReceiptIdByContract: Record<string, string> = {};
      const depositHolds: DepositHoldItem[] = holdContracts.map((contract) => {
        const pendingReceipt = contract.depositReceipts.find((r) => r.status === 'PENDING');
        if (pendingReceipt) {
          pendingReceiptIdByContract[contract.id] = pendingReceipt.id;
        }
        const deadlineIso = contract.depositDeadlineAt ?? contract.holdExpiresAt;
        const windowHours =
          contract.status === 'DRAFT' || contract.status === 'PENDING_TENANT_CONFIRMATION'
            ? 48
            : 72;
        const remainingMs = deadlineIso ? Math.max(0, Date.parse(deadlineIso) - Date.now()) : 0;
        const remainingHours = Math.floor(remainingMs / 3_600_000);
        const remainingMinutes = Math.floor((remainingMs % 3_600_000) / 60_000);
        const progressPercent = deadlineIso
          ? Math.max(0, Math.min(100, Math.round((remainingHours / windowHours) * 100)))
          : 0;
        return {
          id: contract.id,
          requestId: contract.rentalRequestId ?? undefined,
          roomId: contract.roomId,
          contractStatus: contract.status,
          hasHandoverRecord: Boolean(contract.handoverRecord),
          pendingReceiptId: pendingReceipt?.id,
          pendingReceiptAmount: pendingReceipt ? Number(pendingReceipt.amount) : undefined,
          roomCode: contract.room?.roomCode ?? contract.roomId.slice(0, 8),
          floorDetail: contract.room?.property.name ?? 'Khu trọ RentMate',
          tenantName: contract.tenant?.fullName ?? 'Người thuê RentMate',
          phone: '',
          depositAmount: contract.depositSnapshot,
          monthlyRent: contract.rentSnapshot,
          remainingHours,
          remainingMinutes,
          progressPercent,
          approvedAtLabel: `Bắt đầu thuê: ${contract.startDate}`,
          expiresAtLabel: deadlineIso ? formatShortDateTime(deadlineIso) : 'Chưa đến hạn nộp cọc',
          paymentGatewayNote: pendingReceipt
            ? `Có biên nhận chờ duyệt: ${Number(pendingReceipt.amount).toLocaleString('vi-VN')} đ`
            : contract.status === 'DEPOSIT_CONFIRMED'
              ? contract.handoverRecord
                ? 'Đã xác nhận cọc và có biên bản bàn giao E0/W0'
                : 'Đã xác nhận cọc • Chờ lập biên bản bàn giao E0/W0'
              : contract.status === 'AWAITING_DEPOSIT'
                ? 'Chưa có biên nhận chờ duyệt'
                : 'Đang hoàn tất hợp đồng nháp trước khi thu cọc',
          paymentStatus: mapContractStatusToDepositStatus(contract.status),
          reminderCount: 0,
          cancelReason: contract.cancellationReason ?? undefined,
        };
      });

      const timeline: TimelineMilestone[] = appointments
        .filter(
          (item) =>
            item.scheduledDateIso === todayDateIso &&
            item.status !== 'cancelled' &&
            item.status !== 'rejected',
        )
        .map((item) => ({
          id: `tl-${item.id}`,
          appointmentId: item.id,
          timeLabel: item.scheduledTimeLabel,
          status:
            item.status === 'completed'
              ? 'done'
              : item.status === 'confirmed'
                ? 'confirmed'
                : 'pending',
          statusLabel:
            item.status === 'completed'
              ? 'Đã hoàn tất'
              : item.status === 'confirmed'
                ? 'Đã xác nhận'
                : 'Chờ chốt giờ',
          title: `Xem phòng ${item.roomCode} — ${item.guestName}`,
          description: item.note || item.sourceLabel,
        }));

      const rawTimeline = buildAppointmentsActivityTimeline(mappedCards, rawRequests, holdContracts);
      const funnelLogs: FunnelLogItem[] = rawTimeline.map((entry) => ({
        id: entry.id,
        timestamp: formatShortDateTime(entry.timestampIso),
        category:
          entry.eventType === 'appointment_created'
            ? 'appointment'
            : entry.eventType === 'deposit_accepted'
              ? 'deposit'
              : 'request',
        title: entry.title,
        detail: entry.description,
      }));

      const weeklyCompletedCount = appointments.filter((item) => item.status === 'completed').length;

      return {
        propertyName:
          properties.length === 1
            ? properties[0].name
            : properties.length > 1
              ? `Tất cả ${properties.length} khu trọ`
              : 'Chưa có khu trọ',
        rooms: roomLabels,
        roomOptions,
        todayDateIso,
        todayDateLabel,
        weeklyCompletedCount,
        rentalRequests,
        depositHolds,
        appointments,
        timeline,
        funnelLogs,
        roomIdByLabel,
        pendingReceiptIdByContract,
      };
    },
    enabled: hasSession,
    retry: shouldRetryLandlordAppointmentsQuery,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 15,
  });

  const errorStatusCode = query.isError
    ? (query.error as Partial<ApiError> | null)?.statusCode
    : undefined;

  useEffect(() => {
    if ((errorStatusCode === 401 || (isAuthenticated && !hasToken)) && !tokenStorage.getAccessToken()) {
      logout();
    }
  }, [errorStatusCode, isAuthenticated, hasToken, logout]);

  return {
    query,
    userId,
    hasSession,
    errorStatusCode,
    logout,
  };
}

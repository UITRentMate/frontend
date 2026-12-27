import { MockHttpError } from '@/api/mockAdapter';
import type { ApiResponse } from '@/types';

import { APPOINTMENT_MESSAGES } from '../constants';
import type {
  ConfirmAppointmentInput,
  CreateExternalAppointmentInput,
  LandlordAppointmentsOverview,
  RejectActionInput,
  RescheduleAppointmentInput,
} from '../types';
import {
  formatDateDdMmYyyy,
  formatScheduledTimeLabel,
  formatTwelveHourTime,
  getInitials,
  getTodayDateIso,
  resolveDayIndex,
  validateExternalAppointment,
  validateReason,
  validateRescheduleInput,
} from '../utils/helpers';
import { createMockLandlordAppointments } from './mockData';

let store: LandlordAppointmentsOverview = createMockLandlordAppointments();

const ROOM_RENT_MAP: Record<string, { floorLabel: string; floorDetail: string; rent: number }> = {
  'P.102': { floorLabel: 'Tầng 1', floorDetail: 'Tầng 1 • Cửa sổ thoáng', rent: 3200000 },
  'P.104': { floorLabel: 'Tầng 1', floorDetail: 'Tầng 1 • Gần cổng chính', rent: 3100000 },
  'P.201': { floorLabel: 'Tầng 2', floorDetail: 'Tầng 2 • Ban công rộng', rent: 3500000 },
  'P.204': { floorLabel: 'Tầng 2', floorDetail: 'Tầng 2 • Yên tĩnh', rent: 3600000 },
  'P.301': { floorLabel: 'Tầng 3 (Studio)', floorDetail: 'Tầng 3 • Căn Studio', rent: 4200000 },
  'P.304': { floorLabel: 'Tầng 3', floorDetail: 'Tầng 3 • Căn góc thoáng', rent: 3800000 },
};

const delay = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 250));

function getActiveTodayIso(): string {
  return store.todayDateIso || getTodayDateIso();
}

function nowLogTimestamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} • ${formatDateDdMmYyyy(getActiveTodayIso())}`;
}

function appendLog(
  category: 'request' | 'deposit' | 'appointment',
  title: string,
  detail: string,
): void {
  store.funnelLogs.unshift({
    id: `log-${crypto.randomUUID()}`,
    timestamp: nowLogTimestamp(),
    category,
    title,
    detail,
  });
}

function snapshot(message: string): ApiResponse<LandlordAppointmentsOverview> {
  return {
    success: true,
    message,
    data: structuredClone(store),
    timestamp: new Date().toISOString(),
  };
}

export const mockLandlordAppointmentsService = {
  reset(todayIso?: string): void {
    store = createMockLandlordAppointments(todayIso);
  },

  async getOverview(): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    return snapshot('Đã tải dữ liệu lịch hẹn và yêu cầu thuê.');
  },

  async approveRentalRequest(requestId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const target = store.rentalRequests.find((item) => item.id === requestId);
    if (!target) {
      throw new MockHttpError('Không tìm thấy yêu cầu thuê cần duyệt.', 404, 'Not Found');
    }
    if (target.status !== 'pending') {
      throw new MockHttpError('Yêu cầu thuê này đã được xử lý trước đó.', 422);
    }

    target.status = 'approved';
    const roomMeta = ROOM_RENT_MAP[target.roomCode];
    store.depositHolds.unshift({
      id: `hold-${crypto.randomUUID()}`,
      requestId: target.id,
      roomCode: target.roomCode,
      floorDetail: roomMeta?.floorDetail ?? `${target.floorLabel} • Tiêu chuẩn`,
      tenantName: target.applicantName,
      phone: target.phone,
      depositAmount: target.monthlyRent,
      monthlyRent: target.monthlyRent,
      remainingHours: 24,
      remainingMinutes: 0,
      progressPercent: 4,
      approvedAtLabel: 'Bắt đầu duyệt: Vừa xong',
      expiresAtLabel: 'Hết hạn: Sau 24 giờ',
      paymentGatewayNote:
        'Đã cấp mã VietQR / MoMo / VNPay tự động qua SMS & Ứng dụng khách thuê.',
      paymentStatus: 'awaiting_payment',
      reminderCount: 0,
    });

    appendLog(
      'request',
      `Phê duyệt yêu cầu thuê ${target.roomCode} (${target.applicantName})`,
      'Đã mở đồng hồ đếm ngược cọc 24h và gửi mã thanh toán cho khách thuê.',
    );

    return snapshot(APPOINTMENT_MESSAGES.REQUEST_APPROVED(target.applicantName, target.roomCode));
  },

  async rejectRentalRequest({
    targetId,
    reason,
  }: RejectActionInput): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const reasonError = validateReason(reason);
    if (reasonError) {
      throw new MockHttpError(reasonError, 422);
    }
    const target = store.rentalRequests.find((item) => item.id === targetId);
    if (!target) {
      throw new MockHttpError('Không tìm thấy yêu cầu thuê cần từ chối.', 404, 'Not Found');
    }
    target.status = 'rejected';
    target.rejectionReason = reason.trim();

    appendLog(
      'request',
      `Từ chối yêu cầu thuê ${target.roomCode} (${target.applicantName})`,
      `Lý do: ${reason.trim()}`,
    );

    return snapshot(APPOINTMENT_MESSAGES.REQUEST_REJECTED(target.applicantName));
  },

  async sendDepositReminder(holdId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const hold = store.depositHolds.find((item) => item.id === holdId);
    if (!hold) {
      throw new MockHttpError('Không tìm thấy hồ sơ giữ chỗ cọc.', 404, 'Not Found');
    }
    if (hold.paymentStatus !== 'awaiting_payment') {
      throw new MockHttpError('Chỉ có thể gửi nhắc nhở khi khách đang chờ nộp cọc.', 422);
    }
    hold.reminderCount += 1;
    hold.lastRemindedAt = nowLogTimestamp();

    appendLog(
      'deposit',
      `Gửi nhắc nhở cọc ${hold.roomCode} (${hold.tenantName})`,
      `Lần nhắc thứ ${hold.reminderCount} qua SMS & thông báo ứng dụng.`,
    );

    return snapshot(APPOINTMENT_MESSAGES.DEPOSIT_REMINDED(hold.tenantName, hold.roomCode));
  },

  async confirmDepositPayment(holdId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const hold = store.depositHolds.find((item) => item.id === holdId);
    if (!hold) {
      throw new MockHttpError('Không tìm thấy hồ sơ giữ chỗ cọc.', 404, 'Not Found');
    }
    if (hold.paymentStatus === 'cancelled' || hold.paymentStatus === 'contract_activated') {
      throw new MockHttpError('Hồ sơ giữ chỗ này không thể xác nhận thanh toán.', 422);
    }
    hold.paymentStatus = 'paid';
    hold.progressPercent = 100;

    appendLog(
      'deposit',
      `Đã nhận tiền cọc ${hold.roomCode} (${hold.tenantName})`,
      'Giao dịch cổng thanh toán đã đối soát thành công. Sẵn sàng kích hoạt hợp đồng.',
    );

    return snapshot(APPOINTMENT_MESSAGES.DEPOSIT_PAID_CONFIRMED(hold.roomCode));
  },

  async cancelDepositHold({
    targetId,
    reason,
  }: RejectActionInput): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const reasonError = validateReason(reason);
    if (reasonError) {
      throw new MockHttpError(reasonError, 422);
    }
    const hold = store.depositHolds.find((item) => item.id === targetId);
    if (!hold) {
      throw new MockHttpError('Không tìm thấy hồ sơ giữ chỗ cọc.', 404, 'Not Found');
    }
    hold.paymentStatus = 'cancelled';
    hold.cancelReason = reason.trim();

    appendLog(
      'deposit',
      `Hủy giữ chỗ cọc ${hold.roomCode} (${hold.tenantName})`,
      `Lý do: ${reason.trim()}`,
    );

    return snapshot(APPOINTMENT_MESSAGES.DEPOSIT_CANCELLED(hold.roomCode));
  },

  async activateContract(holdId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const hold = store.depositHolds.find((item) => item.id === holdId);
    if (!hold) {
      throw new MockHttpError('Không tìm thấy hồ sơ giữ chỗ cọc.', 404, 'Not Found');
    }
    if (hold.paymentStatus !== 'paid') {
      throw new MockHttpError(
        'Khách thuê chưa hoàn tất thanh toán cọc nên chưa thể kích hoạt hợp đồng.',
        422,
      );
    }
    hold.paymentStatus = 'contract_activated';

    appendLog(
      'deposit',
      `Kích hoạt hợp đồng thuê ${hold.roomCode} (${hold.tenantName})`,
      'Đã chuyển hồ sơ giữ chỗ sang trạng thái hợp đồng hiệu lực.',
    );

    return snapshot(APPOINTMENT_MESSAGES.CONTRACT_ACTIVATED(hold.roomCode, hold.tenantName));
  },

  async createExternalAppointment(
    input: CreateExternalAppointmentInput,
  ): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const errors = validateExternalAppointment(input);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      throw new MockHttpError(firstError, 422);
    }

    const roomMeta = ROOM_RENT_MAP[input.roomCode];
    const appointmentId = `apt-${crypto.randomUUID()}`;
    const todayIso = getActiveTodayIso();
    const scheduledLabel = formatScheduledTimeLabel(
      input.scheduledDateIso,
      input.scheduledTime24,
      todayIso,
    );
    const guestName = input.guestName.trim();

    store.appointments.unshift({
      id: appointmentId,
      roomCode: input.roomCode,
      floorLabel: roomMeta?.floorLabel ?? 'Tầng 1',
      monthlyRent: roomMeta?.rent ?? 3500000,
      createdAgo: 'Vừa tạo',
      guestName,
      initials: getInitials(guestName),
      avatarTone: 'brand',
      verified: false,
      phone: input.phone.trim(),
      guestRole: 'Khách hẹn ngoài hệ thống',
      source: 'external',
      sourceLabel: 'Ngoài hệ thống',
      scheduledTimeLabel: scheduledLabel,
      scheduledDateIso: input.scheduledDateIso,
      dayIndex: resolveDayIndex(input.scheduledDateIso),
      note: input.note.trim() || 'Lịch hẹn do chủ trọ tạo trực tiếp ngoài hệ thống.',
      roomReadyNote: 'Trạng thái phòng: Đã lên lịch đón khách',
      status: 'confirmed',
    });

    if (input.scheduledDateIso === todayIso) {
      store.timeline.push({
        id: `tl-${crypto.randomUUID()}`,
        appointmentId,
        timeLabel: formatTwelveHourTime(input.scheduledTime24),
        status: 'confirmed',
        statusLabel: 'Đã chốt',
        title: `Dẫn khách ${guestName} xem ${input.roomCode}`,
        description: 'Lịch hẹn ngoài hệ thống do chủ trọ tạo',
      });
    }

    appendLog(
      'appointment',
      `Tạo lịch hẹn ngoài hệ thống (${input.roomCode} - ${guestName})`,
      `Thời gian hẹn: ${scheduledLabel}.`,
    );

    return snapshot(APPOINTMENT_MESSAGES.APPOINTMENT_CREATED(guestName, input.roomCode));
  },

  async confirmAppointment({
    appointmentId,
    slotId,
  }: ConfirmAppointmentInput): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const apt = store.appointments.find((item) => item.id === appointmentId);
    if (!apt) {
      throw new MockHttpError('Không tìm thấy lịch hẹn xem phòng.', 404, 'Not Found');
    }
    if (apt.status !== 'pending') {
      throw new MockHttpError('Lịch hẹn này không còn ở trạng thái chờ xác nhận.', 422);
    }

    if (apt.proposedSlots?.length) {
      const chosenSlot =
        apt.proposedSlots.find((slot) => slot.id === (slotId ?? apt.selectedSlotId)) ??
        apt.proposedSlots[0];
      apt.selectedSlotId = chosenSlot.id;
      apt.scheduledTimeLabel = chosenSlot.label;
      apt.dayIndex = chosenSlot.dayIndex;
    } else if (apt.preferredTimeLabel) {
      apt.scheduledTimeLabel = apt.preferredTimeLabel;
    }

    apt.status = 'confirmed';
    apt.roomReadyNote = apt.roomReadyNote ?? 'Trạng thái phòng: Đang mở cửa sẵn sàng';

    const milestone = store.timeline.find((item) => item.appointmentId === apt.id);
    if (milestone) {
      milestone.status = 'confirmed';
      milestone.statusLabel = 'Đã chốt';
      milestone.title = `Dẫn khách ${apt.guestName} xem ${apt.roomCode}`;
      milestone.description = 'Chủ trọ đã xác nhận khung giờ đón khách';
    }

    appendLog(
      'appointment',
      `Xác nhận lịch hẹn ${apt.roomCode} (${apt.guestName})`,
      `Khung giờ đã chốt: ${apt.scheduledTimeLabel}.`,
    );

    return snapshot(APPOINTMENT_MESSAGES.APPOINTMENT_CONFIRMED(apt.guestName, apt.scheduledTimeLabel));
  },

  async rescheduleAppointment({
    appointmentId,
    scheduledDateIso,
    scheduledTime24,
    note,
  }: RescheduleAppointmentInput): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const errors = validateRescheduleInput(scheduledDateIso, scheduledTime24);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      throw new MockHttpError(firstError, 422);
    }

    const apt = store.appointments.find((item) => item.id === appointmentId);
    if (!apt) {
      throw new MockHttpError('Không tìm thấy lịch hẹn xem phòng.', 404, 'Not Found');
    }

    const newLabel = formatScheduledTimeLabel(
      scheduledDateIso,
      scheduledTime24,
      getActiveTodayIso(),
    );
    apt.scheduledDateIso = scheduledDateIso;
    apt.scheduledTimeLabel = newLabel;
    apt.preferredTimeLabel = newLabel;
    apt.dayIndex = resolveDayIndex(scheduledDateIso);
    apt.status = 'confirmed';
    if (note?.trim()) {
      apt.note = note.trim();
    }

    const milestone = store.timeline.find((item) => item.appointmentId === apt.id);
    if (milestone) {
      milestone.timeLabel = formatTwelveHourTime(scheduledTime24);
      milestone.status = 'confirmed';
      milestone.statusLabel = 'Đã chốt';
      milestone.description = 'Đã cập nhật khung giờ mới với khách';
    }

    appendLog(
      'appointment',
      `Đổi giờ lịch hẹn ${apt.roomCode} (${apt.guestName})`,
      `Khung giờ mới: ${newLabel}.`,
    );

    return snapshot(APPOINTMENT_MESSAGES.APPOINTMENT_RESCHEDULED(apt.guestName, newLabel));
  },

  async completeAppointment(appointmentId: string): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const apt = store.appointments.find((item) => item.id === appointmentId);
    if (!apt) {
      throw new MockHttpError('Không tìm thấy lịch hẹn xem phòng.', 404, 'Not Found');
    }
    if (apt.status !== 'confirmed') {
      throw new MockHttpError('Chỉ có thể hoàn tất lịch hẹn đã được xác nhận.', 422);
    }

    apt.status = 'completed';
    apt.roomReadyNote = 'Đã hoàn tất dẫn khách xem phòng';
    store.weeklyCompletedCount += 1;

    const milestone = store.timeline.find((item) => item.appointmentId === apt.id);
    if (milestone) {
      milestone.status = 'done';
      milestone.statusLabel = 'Đã xong';
      milestone.description = 'Khách đã hoàn tất xem phòng thực tế';
    }

    appendLog(
      'appointment',
      `Hoàn tất xem phòng ${apt.roomCode} (${apt.guestName})`,
      'Đã ghi nhận lượt khảo sát hoàn tất trong tuần.',
    );

    return snapshot(APPOINTMENT_MESSAGES.APPOINTMENT_COMPLETED(apt.guestName, apt.roomCode));
  },

  async cancelAppointment({
    targetId,
    reason,
  }: RejectActionInput): Promise<ApiResponse<LandlordAppointmentsOverview>> {
    await delay();
    const reasonError = validateReason(reason);
    if (reasonError) {
      throw new MockHttpError(reasonError, 422);
    }

    const apt = store.appointments.find((item) => item.id === targetId);
    if (!apt) {
      throw new MockHttpError('Không tìm thấy lịch hẹn xem phòng.', 404, 'Not Found');
    }

    apt.status = 'cancelled';
    apt.cancelReason = reason.trim();
    store.timeline = store.timeline.filter((item) => item.appointmentId !== apt.id);

    appendLog(
      'appointment',
      `Hủy lịch hẹn ${apt.roomCode} (${apt.guestName})`,
      `Lý do: ${reason.trim()}`,
    );

    return snapshot(APPOINTMENT_MESSAGES.APPOINTMENT_CANCELLED(apt.guestName));
  },
};

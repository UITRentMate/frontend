import type { AppointmentFilterStatus } from './types';

export const APPOINTMENT_STATUS_OPTIONS: ReadonlyArray<{
  key: AppointmentFilterStatus;
  label: string;
  dotColorClass?: string;
}> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chờ chủ trọ chốt giờ', dotColorClass: 'bg-warning' },
  { key: 'confirmed', label: 'Đã xác nhận / Sắp đến', dotColorClass: 'bg-success' },
  { key: 'completed', label: 'Đã hoàn tất khảo sát' },
  { key: 'cancelled', label: 'Đã hủy / Từ chối' },
];

export const WEEKDAY_LABELS: ReadonlyArray<{ dayIndex: number; label: string }> = [
  { dayIndex: 0, label: 'Thứ 2' },
  { dayIndex: 1, label: 'Thứ 3' },
  { dayIndex: 2, label: 'Thứ 4' },
  { dayIndex: 3, label: 'Thứ 5' },
  { dayIndex: 4, label: 'Thứ 6' },
  { dayIndex: 5, label: 'Thứ 7' },
  { dayIndex: 6, label: 'Chủ nhật' },
];

export const APPOINTMENT_MESSAGES = {
  REQUEST_APPROVED: (name: string, roomCode: string) =>
    `Đã phê duyệt yêu cầu thuê ${roomCode} của ${name} và khởi tạo giữ chỗ cọc 24h.`,
  REQUEST_REJECTED: (name: string) => `Đã từ chối yêu cầu thuê của ${name}.`,
  DEPOSIT_REMINDED: (name: string, roomCode: string) =>
    `Đã gửi nhắc nhở nộp cọc ${roomCode} đến ${name}.`,
  DEPOSIT_PAID_CONFIRMED: (roomCode: string) =>
    `Đã xác nhận giao dịch tiền cọc cho ${roomCode}. Có thể kích hoạt hợp đồng thuê.`,
  DEPOSIT_CANCELLED: (roomCode: string) =>
    `Đã hủy giữ chỗ cọc ${roomCode} và giải phóng trạng thái phòng.`,
  CONTRACT_ACTIVATED: (roomCode: string, name: string) =>
    `Đã kích hoạt hợp đồng thuê ${roomCode} cho khách ${name}.`,
  APPOINTMENT_CREATED: (name: string, roomCode: string) =>
    `Đã tạo lịch hẹn ngoài hệ thống cho ${name} xem ${roomCode}.`,
  APPOINTMENT_CONFIRMED: (name: string, timeLabel: string) =>
    `Đã xác nhận lịch hẹn xem phòng của ${name} (${timeLabel}).`,
  APPOINTMENT_RESCHEDULED: (name: string, timeLabel: string) =>
    `Đã đề xuất đổi giờ hẹn mới cho ${name} (${timeLabel}).`,
  APPOINTMENT_COMPLETED: (name: string, roomCode: string) =>
    `Đã xác nhận ${name} hoàn tất xem phòng ${roomCode}.`,
  APPOINTMENT_CANCELLED: (name: string) => `Đã hủy lịch hẹn xem phòng của ${name}.`,
  CHAT_UNAVAILABLE_NOTICE: (name: string) =>
    `Đã sẵn sàng mở kênh liên hệ với ${name}. Vui lòng chuyển sang mục Tin nhắn để trao đổi.`,
} as const;

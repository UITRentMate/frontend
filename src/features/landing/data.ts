import type { LandingStep, TenantTabItem } from './types';

export const roommateHighlights = [
  'Lọc theo ngân sách & khu vực',
  'So khớp giờ giấc, thói quen sinh hoạt',
  'Kết nối 1–1 & lập nhóm thuê chung',
] as const;

export const landlordHighlights = [
  'Quản lý phòng trống & bảng giá',
  'Duyệt lịch xem và yêu cầu thuê',
  'Chốt điện nước & xuất hóa đơn',
] as const;

export const steps: LandingStep[] = [
  {
    title: 'Tìm phòng hoặc bạn ở ghép',
    text: 'Lọc theo khu vực, mức giá và tiêu chí sinh hoạt.',
  },
  {
    title: 'Xem phòng & trao đổi trực tiếp',
    text: 'Đặt lịch xem phòng hoặc nhắn tin ngay với chủ trọ.',
  },
  {
    title: 'Theo dõi suốt quá trình thuê',
    text: 'Quản lý hợp đồng, điện nước, hóa đơn và sự cố.',
  },
];

export const heroStats = [
  ['Giá thuê', 'Niêm yết rõ'],
  ['Điện nước', 'Theo chỉ số'],
  ['Ở ghép', 'So khớp 2 chiều'],
] as const;

export const profileRows = [
  ['Ngân sách', '2.000.000 – 2.500.000 đ'],
  ['Khu vực', 'Quận 10, Tân Bình'],
  ['Trường', 'ĐH Bách Khoa TP.HCM'],
] as const;

export const habits = [
  ['2973d.svg', 'Ngủ sau 23h30'],
  ['befc5.svg', 'Không hút thuốc'],
  ['15445.svg', 'Nấu ăn tại phòng'],
] as const;

export const tenantTabs: TenantTabItem[] = [
  {
    id: 'invoices',
    label: 'Hóa đơn & thanh toán',
    summary: 'Xem bảng kê và trạng thái từng kỳ.',
  },
  {
    id: 'meters',
    label: 'Chỉ số điện nước',
    summary: 'Đối chiếu số cũ – mới kèm ảnh đồng hồ.',
  },
  {
    id: 'incidents',
    label: 'Sự cố & bảo trì',
    summary: 'Báo hỏng và theo dõi tiến độ sửa.',
  },
  {
    id: 'contract',
    label: 'Hợp đồng số',
    summary: 'Lưu thời hạn thuê, tiền cọc và bàn giao.',
  },
];

export const billItems = [
  ['Tiền phòng', '5.800.000 đ'],
  ['Điện (110 kWh × 3.500 đ)', '385.000 đ'],
  ['Nước (3 m³ × 18.000 đ)', '54.000 đ'],
  ['Tiền cọc đang giữ', '5.800.000 đ'],
] as const;

export const meterRows = [
  ['P.102', 'Đã nhập · 184 kWh'],
  ['P.201', 'Chờ nhập · 5 m³'],
  ['P.204', 'Đã nhập · 110 kWh'],
] as const;

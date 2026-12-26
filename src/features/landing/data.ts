import type { LandingFeature, LandingStep, TenantTabItem } from './types';

export const roommateFeatures: LandingFeature[] = [
  {
    icon: 'b483a.svg',
    title: 'Ngân sách dự kiến',
    description: 'Mức tiền phòng & chi phí sinh hoạt hàng tháng có thể cùng chia sẻ.',
  },
  {
    icon: 'fd968.svg',
    title: 'Trường học & Nơi làm việc',
    description: 'Trường đại học, viện nghiên cứu hoặc khu công nghệ lân cận khu vực trọ.',
  },
  {
    icon: '8e005.svg',
    title: 'Lối sống & Giờ giấc',
    description: 'Ngủ sớm hay cú đêm, thói quen nấu ăn tại phòng, mức độ giữ không gian yên tĩnh.',
  },
  {
    icon: '9ae2b.svg',
    title: 'Thói quen sinh hoạt & Vệ sinh',
    description: 'Phân chia dọn dẹp hàng tuần, không hút thuốc, quy định dẫn bạn bè về phòng.',
  },
];

export const landlordFeatures: LandingFeature[] = [
  {
    icon: 'a6834.svg',
    title: 'Quản lý phòng trống & đăng thuê',
    description: 'Cập nhật nhanh tình trạng buồng phòng, thông tin người ở và lịch đóng tiền.',
  },
  {
    icon: '4325c.svg',
    title: 'Xét duyệt yêu cầu thuê minh bạch',
    description: 'Nhận hồ sơ từ sinh viên, người đi làm với đầy đủ thông tin xác minh ban đầu.',
  },
  {
    icon: '2eb26.svg',
    title: 'Lập hóa đơn & chốt số điện nước',
    description: 'Tự động tính tiền điện nước theo biểu phí rõ ràng và gửi bảng kê đến từng phòng.',
  },
  {
    icon: '8626d.svg',
    title: 'Điều phối sửa chữa sự cố',
    description: 'Tiếp nhận thông báo hỏng hóc kèm hình ảnh và cập nhật tiến độ giải quyết tức thì.',
  },
];

export const steps: LandingStep[] = [
  {
    title: 'Tìm kiếm & Thiết lập tiêu chí',
    text: 'Khám phá phòng trọ phù hợp theo khu vực hoặc tạo hồ sơ tìm bạn ở ghép với ngân sách và thói quen sinh hoạt cụ thể.',
  },
  {
    title: 'Kết nối & Xem phòng thực tế',
    text: 'Xem chi tiết điều khoản, gửi trao đổi trực tiếp tới chủ nhà hoặc bạn cùng phòng để thống nhất việc ký hợp đồng bên ngoài.',
  },
  {
    title: 'Theo dõi & Số hóa sinh hoạt',
    text: 'Theo dõi hóa đơn định kỳ, chốt số điện nước minh bạch và phản ánh sự cố sửa chữa nhanh chóng trong suốt thời gian ở.',
  },
];

export const heroStats = [
  ['Dữ liệu thực tế', 'Minh bạch 100%'],
  ['Chỉ số sinh hoạt', 'Điện & Nước số'],
  ['Kết nối người ở', 'Đúng nếp sống'],
] as const;

export const profileRows = [
  ['Ngân sách mong muốn:', '2.000.000 – 2.500.000 ₫/tháng'],
  ['Khu vực tìm phòng:', 'Quận 10, Quận 11, Tân Bình'],
  ['Chuyên ngành:', 'Khoa KH & Kỹ thuật Máy tính'],
  ['Quê quán:', 'TP. Đà Nẵng'],
] as const;

export const habits = [
  ['2973d.svg', 'Ngủ sau 23h30'],
  ['befc5.svg', 'Tuyệt đối không hút thuốc'],
  ['53f9a.svg', 'Trực nhật dọn phòng thứ 7'],
  ['15445.svg', 'Nấu ăn tối tại phòng'],
] as const;

export const tenantTabs: TenantTabItem[] = [
  {
    id: 'invoices',
    label: 'Hóa đơn & thanh toán',
    summary: 'Bảng kê tiền phòng, điện nước, dịch vụ và trạng thái thanh toán theo từng kỳ.',
  },
  {
    id: 'meters',
    label: 'Chỉ số điện nước',
    summary: 'Đối chiếu số cũ – số mới kèm ảnh đồng hồ, tự động tính theo đơn giá niêm yết.',
  },
  {
    id: 'incidents',
    label: 'Sự cố & bảo trì',
    summary: 'Gửi yêu cầu sửa chữa kèm hình ảnh và theo dõi tiến độ xử lý của chủ nhà.',
  },
  {
    id: 'contract',
    label: 'Hợp đồng số',
    summary: 'Lưu trữ thời hạn thuê, tiền đặt cọc, chu kỳ thanh toán và biên bản bàn giao.',
  },
];

export const billItems = [
  ['Tiền phòng cố định', '5.800.000 đ'],
  ['Điện (110 kWh × 3.500 đ)', '385.000 đ'],
  ['Nước (3 m³ × 18.000 đ)', '54.000 đ'],
  ['Tiền cọc đang giữ', '5.800.000 đ'],
] as const;

export const meterRows = [
  ['Phòng 102 (Studio tầng 1)', 'Đã nhập · 184 kWh'],
  ['Phòng 201 (Ban công)', 'Chờ nhập · 5 m³'],
  ['Phòng 204 (Gác lửng)', 'Đã nhập · 110 kWh'],
] as const;

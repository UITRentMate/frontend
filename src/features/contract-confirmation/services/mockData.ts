import type { ContractConfirmationDetail } from '../types';

export const MOCK_CONTRACT_CONFIRMATION_DETAIL: ContractConfirmationDetail = {
  id: 'rm-ctr-003',
  contractCode: 'RM-CTR-003',
  status: 'PENDING_TENANT_CONFIRMATION',
  viewerRole: 'PRIMARY_TENANT',
  room: {
    id: 'room-ag-302',
    roomCode: 'AG-302',
    title: 'Phòng Studio gác lửng ban công AG-302',
    address: '285/12 Cách Mạng Tháng 8, Phường 12, Quận 10, TP. Hồ Chí Minh',
    expectedHandoverDate: '01/11/2026',
    readinessLabel: 'Phòng đã sẵn sàng',
  },
  landlord: {
    id: 'landlord-nva',
    name: 'Nguyễn Văn An',
  },
  primaryTenantName: 'Thành viên RentMate',
  leaseSummary: {
    startDate: '01/11/2026',
    endDate: '31/10/2027',
    durationMonths: 12,
    registeredOccupantsCount: 2,
    coResidentNames: ['Trần Quốc Bảo'],
    monthlyRent: 4500000,
    depositAmount: 4500000,
    depositPolicyNote: 'Bảo lưu theo hợp đồng thuê (Thanh toán qua cổng thanh toán)',
    fixedServiceFeeTotal: 150000,
    summaryClauses: [
      'Thời hạn thanh toán tiền phòng định kỳ từ ngày 01 đến ngày 05 hàng tháng.',
      'Sử dụng phòng đúng mục đích lưu trú dân cư, không chứa chất cấm hoặc kinh doanh gây cháy nổ.',
      'Chỉ số điện nước ban đầu được bàn giao làm cơ sở tính tiền ở kỳ đối soát thứ nhất.',
    ],
    fullClauses: [
      'Điều 1: Sau khi bên thuê xác nhận thông tin bản nháp, hệ thống mở phiên giữ chỗ 72 giờ để hoàn tất nộp chứng từ tiền cọc bảo lưu hợp đồng.',
      'Điều 2: Giá thuê cơ bản, phí dịch vụ cố định và đơn giá điện, nước được chốt cố định trong suốt thời hạn thuê 12 tháng.',
      'Điều 3: Chủ trọ lập biên bản bàn giao phòng kèm hình ảnh công tơ điện (E0) và công tơ nước (W0) trước khi kích hoạt hợp đồng chính thức.',
      'Điều 4: Hợp đồng văn bản giấy có giá trị pháp lý song hành cùng hồ sơ số hóa được hai bên đối chiếu và ký kết trực tiếp khi nhận phòng.',
    ],
  },
  initialMeters: {
    electricityInitialKwh: 1420,
    waterInitialM3: 85,
    electricityRatePerKwh: 3800,
    waterRatePerM3: 25000,
    meterBasisNote:
      'Chỉ số bàn giao làm căn cứ tính toán mức tiêu thụ thực tế ở kỳ thanh toán đầu tiên.',
  },
  legalDisclaimer:
    'Màn hình này phục vụ kiểm tra thông tin số hóa trên hệ thống. Hợp đồng chính thức sẽ được hai bên ký kết bằng văn bản giấy trực tiếp ngoài nền tảng theo thỏa thuận.',
};

export const MOCK_CONTRACT_CONFIRMATION_BY_ID: Record<string, ContractConfirmationDetail> = {
  'rm-ctr-003': MOCK_CONTRACT_CONFIRMATION_DETAIL,
  'rm-ctr-002': {
    ...MOCK_CONTRACT_CONFIRMATION_DETAIL,
    id: 'rm-ctr-002',
    contractCode: 'RM-CTR-002',
    viewerRole: 'CO_RESIDENT',
    primaryTenantName: 'Lê Hoàng Nam',
  },
};

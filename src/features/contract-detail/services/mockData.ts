import type { ContractDetail } from '../types';

export const MOCK_CONTRACT_DETAIL: ContractDetail = {
  id: 'rm-ctr-001',
  contractCode: 'RM-CTR-001',
  status: 'ACTIVE',
  viewerRole: 'PRIMARY_TENANT',
  daysRemaining: 300,
  renewalWindowDays: 30,
  terminationNoticeDays: 30,
  room: {
    id: 'room-ag-302',
    roomCode: 'AG-302',
    title: 'Phòng Studio gác lửng ban công AG-302',
    address: '285/12 Cách Mạng Tháng 8, Phường 12, Quận 10, TP. Hồ Chí Minh',
    maxOccupants: 2,
    currentOccupants: 2,
  },
  landlord: {
    id: 'landlord-nva',
    name: 'Nguyễn Văn An',
    isIdentityVerified: true,
  },
  primaryTenant: {
    id: 'tenant-primary-001',
    name: 'Thành viên RentMate',
    roleDescription: 'Chủ hợp đồng chính • Đại diện thanh toán',
    legalBadgeLabel: 'Đại diện pháp lý',
  },
  coResidents: [
    {
      id: 'co-res-001',
      name: 'Trần Thị Minh Thư',
      joinedDate: '01/11/2026',
      relationshipLabel: 'Bạn cùng phòng đã đăng ký tạm trú',
    },
  ],
  leaseTerms: {
    startDate: '01/11/2026',
    endDate: '31/10/2027',
    durationMonths: 12,
    paperSignedDate: '28/10/2026',
    billingCycleLabel: 'Ngày 01 - 05 hàng tháng',
    summaryClauses: [
      'Căn hộ được sử dụng đúng mục đích để ở sinh hoạt cá nhân, không kinh doanh hoặc chuyển nhượng trái phép.',
      'Tiền thuê và chi phí dịch vụ thực tế phải hoàn tất thanh toán định kỳ trước ngày 05 mỗi tháng.',
      'Tuân thủ nội quy khu trọ, giữ yên tĩnh sau 23:00 và bàn giao nguyên trạng cơ sở vật chất khi thanh lý hợp đồng.',
    ],
    fullClauses: [
      'Điều 1: Bên cho thuê bàn giao căn hộ đầy đủ trang thiết bị theo biên bản bàn giao ngày 01/11/2026; bên thuê kiểm tra tình trạng sử dụng trước khi nhận phòng.',
      'Điều 2: Giá thuê cơ bản và đơn giá điện, nước được giữ cố định trong suốt thời hạn hợp đồng 12 tháng, không tự ý điều chỉnh khi chưa có phụ lục thỏa thuận.',
      'Điều 3: Mọi người ở cùng phát sinh phải được đăng ký định danh trên hệ thống và không vượt quá sức chứa tối đa của phòng.',
      'Điều 4: Khi có nhu cầu gia hạn hoặc chấm dứt hợp đồng trước hạn, bên thuê thông báo qua hệ thống tối thiểu 30 ngày để hai bên đối soát công nợ và hoàn trả tiền cọc.',
    ],
  },
  handoverMeters: {
    electricityInitialKwh: 1420,
    waterInitialM3: 85,
    recordedDate: '01/11/2026',
    note: 'Chỉ số được ghi nhận tại biên bản bàn giao phòng và làm căn cứ đối soát chỉ số định kỳ hàng tháng.',
  },
  financials: {
    monthlyRent: 4500000,
    serviceFees: [
      {
        id: 'fee-sanitation',
        name: 'Phí vệ sinh, rác sinh hoạt & quản lý chung',
        amount: 150000,
      },
    ],
    serviceFeeDescription: '(Chi phí vệ sinh, rác sinh hoạt & quản lý chung)',
    depositAmount: 4500000,
    depositMonthsEquivalent: 1,
    depositStatus: 'COLLECTED',
    depositNote:
      'Khoản cọc được đối soát hoàn trả hoặc cấn trừ tiền thuê cuối kỳ khi hai bên thanh lý hợp đồng hợp lệ.',
    electricityRatePerKwh: 3800,
    waterRatePerM3: 25000,
  },
};

export const MOCK_CONTRACT_DETAILS_BY_ID: Record<string, ContractDetail> = {
  'rm-ctr-001': MOCK_CONTRACT_DETAIL,
  'rm-ctr-002': {
    ...MOCK_CONTRACT_DETAIL,
    id: 'rm-ctr-002',
    contractCode: 'RM-CTR-002',
    status: 'ACTIVE',
    viewerRole: 'CO_RESIDENT',
    daysRemaining: 24,
    room: {
      id: 'room-sunrise-b405',
      roomCode: 'B-405',
      title: 'Căn hộ dịch vụ 1PN Sunrise Q7 - B405',
      address: '86 Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP. Hồ Chí Minh',
      maxOccupants: 3,
      currentOccupants: 2,
    },
    primaryTenant: {
      id: 'tenant-primary-002',
      name: 'Lê Hoàng Nam',
      roleDescription: 'Chủ hợp đồng chính • Đại diện thanh toán',
      legalBadgeLabel: 'Đại diện pháp lý',
    },
  },
  'rm-ctr-003': {
    ...MOCK_CONTRACT_DETAIL,
    id: 'rm-ctr-003',
    contractCode: 'RM-CTR-003',
    status: 'PENDING_TENANT_CONFIRMATION',
    viewerRole: 'PRIMARY_TENANT',
    daysRemaining: 365,
    leaseTerms: {
      ...MOCK_CONTRACT_DETAIL.leaseTerms,
      paperSignedDate: null,
    },
    handoverMeters: null,
    financials: {
      ...MOCK_CONTRACT_DETAIL.financials,
      depositStatus: 'AWAITING_DEPOSIT',
    },
  },
};

import type { ContractRenewalContext } from '../types';

export const MOCK_CONTRACT_RENEWAL_CONTEXT: ContractRenewalContext = {
  id: 'rm-ctr-001',
  contractCode: 'RM-CTR-001',
  status: 'ACTIVE',
  viewerRole: 'PRIMARY_TENANT',
  daysRemaining: 24,
  renewalWindowDays: 30,
  pendingMoveout: false,
  hasOverdueInvoices: false,
  room: {
    id: 'room-ag-302',
    roomCode: 'AG-302',
    title: 'Phòng Studio gác lửng ban công AG-302',
    address: '285/12 Cách Mạng Tháng 8, Phường 12, Quận 10, TP.HCM',
  },
  primaryTenant: {
    id: 'tenant-primary-001',
    name: 'Thành viên RentMate',
  },
  landlord: {
    id: 'landlord-nva',
    name: 'Nguyễn Văn An',
  },
  startDate: '01/11/2026',
  endDate: '31/10/2027',
  durationMonths: 12,
  paperSignedDate: '28/10/2026',
  monthlyRent: 4500000,
  depositAmount: 4500000,
  activeRenewal: null,
};

export const MOCK_CONTRACT_RENEWAL_BY_ID: Record<string, ContractRenewalContext> = {
  'rm-ctr-001': MOCK_CONTRACT_RENEWAL_CONTEXT,
  'rm-ctr-002': {
    ...MOCK_CONTRACT_RENEWAL_CONTEXT,
    id: 'rm-ctr-002',
    contractCode: 'RM-CTR-002',
    viewerRole: 'CO_RESIDENT',
    primaryTenant: {
      id: 'tenant-primary-002',
      name: 'Lê Hoàng Nam',
    },
  },
  'rm-ctr-004': {
    ...MOCK_CONTRACT_RENEWAL_CONTEXT,
    id: 'rm-ctr-004',
    contractCode: 'RM-CTR-004',
    activeRenewal: {
      id: 'ren-req-004',
      status: 'PENDING',
      proposedEndDate: '31/10/2028',
      estimatedDurationLabel: '12 tháng (đến 31/10/2028)',
      note: 'Mong muốn tiếp tục thuê ổn định thêm 1 năm và giữ nguyên các điều khoản hiện tại.',
      submittedAt: '2026-10-12T09:30:00.000Z',
    },
  },
};

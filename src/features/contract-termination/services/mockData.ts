import type { ContractTerminationContext } from '../types';

export const MOCK_CONTRACT_TERMINATION_CONTEXT: ContractTerminationContext = {
  id: 'rm-ctr-001',
  contractCode: 'RM-CTR-001',
  status: 'ACTIVE',
  viewerRole: 'PRIMARY_TENANT',
  minimumNoticeDays: 30,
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
  hasLiquidationStatement: false,
  settlementStatusNote: 'Chưa hoàn tất (đối soát điện nước, tài sản khi đến ngày hẹn)',
  activeNotice: null,
};

export const MOCK_CONTRACT_TERMINATION_BY_ID: Record<string, ContractTerminationContext> = {
  'rm-ctr-001': MOCK_CONTRACT_TERMINATION_CONTEXT,
  'rm-ctr-002': {
    ...MOCK_CONTRACT_TERMINATION_CONTEXT,
    id: 'rm-ctr-002',
    contractCode: 'RM-CTR-002',
    viewerRole: 'CO_RESIDENT',
    primaryTenant: {
      id: 'tenant-primary-002',
      name: 'Lê Hoàng Nam',
    },
  },
};

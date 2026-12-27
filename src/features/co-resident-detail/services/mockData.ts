import type { CoResidentDetailOverview } from '../types';

export const MOCK_CO_RESIDENT_DETAIL: CoResidentDetailOverview = {
  contractId: 'rm-ctr-001',
  contractCode: 'RM-CTR-001',
  contractStatus: 'ACTIVE',
  viewerRole: 'PRIMARY_TENANT',
  room: {
    id: 'room-ag-302',
    roomCode: 'AG-302',
    title: 'Phòng Studio gác lửng ban công AG-302',
    address: '285/12 Cách Mạng Tháng 8, Phường 12, Quận 10',
  },
  primaryTenant: {
    id: 'tenant-primary-001',
    name: 'Thành viên RentMate',
  },
  resident: {
    id: 'co-res-001',
    fullName: 'Trần Quốc Bảo',
    role: 'CO_RESIDENT',
    phone: '091***456',
    joinedDate: '01/11/2026',
    status: 'ACTIVE',
    authorityScopeNote: 'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng',
  },
};

export const MOCK_CO_RESIDENT_DETAILS_BY_KEY: Record<string, CoResidentDetailOverview> = {
  'rm-ctr-001:co-res-001': MOCK_CO_RESIDENT_DETAIL,
  'ctr-001:co-res-001': {
    ...MOCK_CO_RESIDENT_DETAIL,
    contractId: 'ctr-001',
  },
  'rm-ctr-002:co-res-002': {
    contractId: 'rm-ctr-002',
    contractCode: 'RM-CTR-002',
    contractStatus: 'ACTIVE',
    viewerRole: 'CO_RESIDENT',
    room: {
      id: 'room-sunrise-b405',
      roomCode: 'B-405',
      title: 'Căn hộ dịch vụ 1PN Sunrise Q7 - B405',
      address: '86 Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP. Hồ Chí Minh',
    },
    primaryTenant: {
      id: 'tenant-primary-002',
      name: 'Lê Hoàng Nam',
    },
    resident: {
      id: 'co-res-002',
      fullName: 'Trần Quốc Bảo',
      role: 'CO_RESIDENT',
      phone: '0912345456',
      joinedDate: '01/11/2026',
      status: 'ACTIVE',
      authorityScopeNote: 'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng',
    },
  },
  'ctr-004:co-res-004': {
    contractId: 'ctr-004',
    contractCode: 'RM-CTR-004',
    contractStatus: 'EXPIRED',
    viewerRole: 'CO_RESIDENT',
    room: {
      id: 'room-d-301',
      roomCode: 'D-301',
      title: 'Phòng D-301',
      address: '354/15 Lý Thường Kiệt, Phường 14, Quận 10, TP.HCM',
    },
    primaryTenant: {
      id: 'tenant-primary-004',
      name: 'Phạm Quốc Huy',
    },
    resident: {
      id: 'co-res-004',
      fullName: 'Đặng Minh Khôi',
      role: 'CO_RESIDENT',
      phone: '0987123789',
      joinedDate: '01/08/2025',
      status: 'ACTIVE',
      authorityScopeNote: 'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng',
    },
  },
  'ctr-005:co-res-005a': {
    contractId: 'ctr-005',
    contractCode: 'RM-CTR-005',
    contractStatus: 'TERMINATED',
    viewerRole: 'CO_RESIDENT',
    room: {
      id: 'room-e-202',
      roomCode: 'E-202',
      title: 'Phòng E-202',
      address: '82/10 Nguyễn Thị Minh Khai, Phường 6, Quận 3, TP.HCM',
    },
    primaryTenant: {
      id: 'tenant-primary-005',
      name: 'Ngô Thanh Tùng',
    },
    resident: {
      id: 'co-res-005a',
      fullName: 'Trần Quốc Bảo',
      role: 'CO_RESIDENT',
      phone: '091***456',
      joinedDate: '01/01/2025',
      status: 'MOVED_OUT',
      authorityScopeNote: 'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng',
    },
  },
  'ctr-005:co-res-005b': {
    contractId: 'ctr-005',
    contractCode: 'RM-CTR-005',
    contractStatus: 'TERMINATED',
    viewerRole: 'CO_RESIDENT',
    room: {
      id: 'room-e-202',
      roomCode: 'E-202',
      title: 'Phòng E-202',
      address: '82/10 Nguyễn Thị Minh Khai, Phường 6, Quận 3, TP.HCM',
    },
    primaryTenant: {
      id: 'tenant-primary-005',
      name: 'Ngô Thanh Tùng',
    },
    resident: {
      id: 'co-res-005b',
      fullName: 'Lý Gia Hân',
      role: 'CO_RESIDENT',
      phone: '0908654321',
      joinedDate: '15/02/2025',
      status: 'MOVED_OUT',
      authorityScopeNote: 'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng',
    },
  },
};

import type {
  LandlordResidentItem,
  LandlordResidentsOverview,
  LandlordResidentsSummary,
  ResidentCandidateAccount,
  ResidentRoomOption,
} from '../types';

export function recomputeResidentsSummary(
  rooms: ResidentRoomOption[],
  residents: LandlordResidentItem[],
): LandlordResidentsSummary {
  const totalCapacityQuota = rooms.reduce((sum, room) => sum + room.maxOccupants, 0);
  const occupiedRoomsCount = rooms.filter((room) => room.currentOccupants > 0).length;
  const totalResidentsCount = residents.length;
  const batchNeededCount = residents.filter(
    (resident) => resident.residenceStatus !== 'registered',
  ).length;
  const missingCccdCount = residents.filter(
    (resident) => resident.cccdVerificationStatus === 'missing',
  ).length;
  const vacantSlotsCount = Math.max(0, totalCapacityQuota - totalResidentsCount);
  const newArrivalsDeltaCount = residents.filter((resident) => resident.isNewArrival).length;

  return {
    totalResidentsCount,
    newArrivalsDeltaCount,
    occupiedRoomsCount,
    totalRoomsCount: 24,
    batchNeededCount,
    missingCccdCount,
    vacantSlotsCount,
    totalCapacityQuota,
  };
}

export function createMockLandlordResidentsOverview(): LandlordResidentsOverview {
  const propertyName = 'Nhà trọ Xanh - Cơ sở Làng Đại học';

  const roomSpecs: Array<{
    code: string;
    floor: number;
    max: number;
    contract: string;
    holder: string;
    holderGender: string;
    holderBirthYear: number;
    holderPhone: string;
    holderCccd: string;
    holderAddr: string;
    moveIn: string;
    roommates: Array<{
      name: string;
      gender: string;
      birthYear: number;
      phone: string;
      cccd: string;
      addr: string;
      moveIn: string;
      residenceStatus?: LandlordResidentItem['residenceStatus'];
      missingCccd?: boolean;
    }>;
    holderMissingCccd?: boolean;
    holderResidenceStatus?: LandlordResidentItem['residenceStatus'];
  }> = [
    {
      code: 'P.102',
      floor: 1,
      max: 2,
      contract: '#HD-2025-P102',
      holder: 'Trần Hữu Nam',
      holderGender: 'Nam',
      holderBirthYear: 2004,
      holderPhone: '0982***192',
      holderCccd: '079204001192',
      holderAddr: 'Hải Lăng, Quảng Trị',
      moveIn: '2025-12-01',
      roommates: [
        {
          name: 'Nguyễn Văn Bình',
          gender: 'Nam',
          birthYear: 2004,
          phone: '0918***774',
          cccd: '079204008123',
          addr: 'Xã Trà Đa, TP. Pleiku, Tỉnh Gia Lai',
          moveIn: '2025-12-01',
        },
      ],
    },
    {
      code: 'P.304',
      floor: 3,
      max: 2,
      contract: '#HD-2026-P304',
      holder: 'Lê Hoài Phương',
      holderGender: 'Nữ',
      holderBirthYear: 2003,
      holderPhone: '0933***889',
      holderCccd: '079198004412',
      holderAddr: 'TP. Nha Trang, Khánh Hòa',
      moveIn: '2026-10-28',
      holderMissingCccd: true,
      holderResidenceStatus: 'pending_submission',
      roommates: [],
    },
    {
      code: 'P.202',
      floor: 2,
      max: 2,
      contract: '#HD-2025-P202',
      holder: 'Lê Minh Tú',
      holderGender: 'Nữ',
      holderBirthYear: 2002,
      holderPhone: '0912***456',
      holderCccd: '079199002456',
      holderAddr: 'TP. Thủ Đức, TP.HCM',
      moveIn: '2025-11-05',
      roommates: [
        {
          name: 'Đặng Thu Hà',
          gender: 'Nữ',
          birthYear: 2002,
          phone: '0977***662',
          cccd: '038302006621',
          addr: 'Thanh Ba, Phú Thọ',
          moveIn: '2026-10-15',
          residenceStatus: 'ready_for_batch',
        },
      ],
    },
    {
      code: 'P.104',
      floor: 1,
      max: 2,
      contract: '#HD-2025-P104',
      holder: 'Hoàng Văn Thái',
      holderGender: 'Nam',
      holderBirthYear: 1999,
      holderPhone: '0977***331',
      holderCccd: '001199004331',
      holderAddr: 'Đống Đa, Hà Nội',
      moveIn: '2025-10-30',
      roommates: [],
    },
    // Additional rooms with 1 vacant slot each (4 more vacant = 6 total vacant slots)
    {
      code: 'P.204',
      floor: 2,
      max: 2,
      contract: '#HD-2026-P204',
      holder: 'Đặng Minh Khôi',
      holderGender: 'Nam',
      holderBirthYear: 2004,
      holderPhone: '0908***712',
      holderCccd: '079204009712',
      holderAddr: 'Long Xuyên, An Giang',
      moveIn: '2026-10-20',
      holderMissingCccd: true,
      holderResidenceStatus: 'pending_submission',
      roommates: [],
    },
    {
      code: 'P.305',
      floor: 3,
      max: 2,
      contract: '#HD-2025-P305',
      holder: 'Nguyễn Thị Hoa',
      holderGender: 'Nữ',
      holderBirthYear: 2001,
      holderPhone: '0934***888',
      holderCccd: '079198008881',
      holderAddr: 'Châu Thành, Tiền Giang',
      moveIn: '2025-10-01',
      roommates: [],
    },
    {
      code: 'P.106',
      floor: 1,
      max: 2,
      contract: '#HD-2026-P106',
      holder: 'Lý Gia Hân',
      holderGender: 'Nữ',
      holderBirthYear: 2003,
      holderPhone: '0909***302',
      holderCccd: '079203003302',
      holderAddr: 'Quận Ninh Kiều, Cần Thơ',
      moveIn: '2026-09-12',
      roommates: [],
    },
    {
      code: 'P.206',
      floor: 2,
      max: 3,
      contract: '#HD-2026-P206',
      holder: 'Mai Phương Thảo',
      holderGender: 'Nữ',
      holderBirthYear: 2004,
      holderPhone: '0937***904',
      holderCccd: '079204009904',
      holderAddr: 'TP. Vũng Tàu, Bà Rịa - Vũng Tàu',
      moveIn: '2026-08-18',
      roommates: [
        {
          name: 'Trần Khánh Huyền',
          gender: 'Nữ',
          birthYear: 2004,
          phone: '0915***418',
          cccd: '044304001418',
          addr: 'Đồng Hới, Quảng Bình',
          moveIn: '2026-10-18',
          residenceStatus: 'ready_for_batch',
        },
      ],
    },
    // Full rooms matching 42 total residents / 48 quota / 19 occupied rooms
    {
      code: 'P.101',
      floor: 1,
      max: 2,
      contract: '#HD-2026-P101',
      holder: 'Nguyễn Quốc Anh',
      holderGender: 'Nam',
      holderBirthYear: 2003,
      holderPhone: '0914***201',
      holderCccd: '079203001201',
      holderAddr: 'Tuy Hòa, Phú Yên',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Phạm Hữu Phúc',
          gender: 'Nam',
          birthYear: 2003,
          phone: '0914***882',
          cccd: '054203008821',
          addr: 'Sơn Tịnh, Quảng Ngãi',
          moveIn: '2026-01-15',
        },
      ],
    },
    {
      code: 'P.103',
      floor: 1,
      max: 2,
      contract: '#HD-2026-P103',
      holder: 'Võ Thị Bích Ngọc',
      holderGender: 'Nữ',
      holderBirthYear: 2003,
      holderPhone: '0932***814',
      holderCccd: '079303008142',
      holderAddr: 'Bến Tre',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Nguyễn Thanh Trúc',
          gender: 'Nữ',
          birthYear: 2003,
          phone: '0932***115',
          cccd: '083303001159',
          addr: 'Mỹ Tho, Tiền Giang',
          moveIn: '2026-01-16',
        },
      ],
    },
    {
      code: 'P.105',
      floor: 1,
      max: 2,
      contract: '#HD-2026-P105',
      holder: 'Huỳnh Tấn Phát',
      holderGender: 'Nam',
      holderBirthYear: 2002,
      holderPhone: '0971***550',
      holderCccd: '079202005509',
      holderAddr: 'Tân An, Long An',
      moveIn: '2026-02-01',
      roommates: [
        {
          name: 'Lê Hoàng Minh',
          gender: 'Nam',
          birthYear: 2002,
          phone: '0971***902',
          cccd: '080202009021',
          addr: 'Đức Hòa, Long An',
          moveIn: '2026-10-21',
          missingCccd: true,
          residenceStatus: 'pending_submission',
        },
      ],
    },
    {
      code: 'P.107',
      floor: 1,
      max: 2,
      contract: '#HD-2026-P107',
      holder: 'Trương Hoàng Long',
      holderGender: 'Nam',
      holderBirthYear: 2001,
      holderPhone: '0983***617',
      holderCccd: '079201006172',
      holderAddr: 'Biên Hòa, Đồng Nai',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Đỗ Hải Đăng',
          gender: 'Nam',
          birthYear: 2002,
          phone: '0983***224',
          cccd: '075202002241',
          addr: 'Long Thành, Đồng Nai',
          moveIn: '2026-01-20',
        },
      ],
    },
    {
      code: 'P.201',
      floor: 2,
      max: 2,
      contract: '#HD-2026-P201',
      holder: 'Bùi Thanh Tùng',
      holderGender: 'Nam',
      holderBirthYear: 2003,
      holderPhone: '0945***882',
      holderCccd: '079203008823',
      holderAddr: 'TP. Huế, Thừa Thiên Huế',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Trần Nhật Hào',
          gender: 'Nam',
          birthYear: 2003,
          phone: '0945***113',
          cccd: '046203001134',
          addr: 'Hương Thủy, Thừa Thiên Huế',
          moveIn: '2026-01-15',
        },
      ],
    },
    {
      code: 'P.203',
      floor: 2,
      max: 2,
      contract: '#HD-2026-P203',
      holder: 'Đỗ Ngọc Diệp',
      holderGender: 'Nữ',
      holderBirthYear: 2004,
      holderPhone: '0966***195',
      holderCccd: '079304001950',
      holderAddr: 'Buôn Ma Thuột, Đắk Lắk',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Hồ Thảo Nhi',
          gender: 'Nữ',
          birthYear: 2004,
          phone: '0966***718',
          cccd: '066304007182',
          addr: 'Ea Kar, Đắk Lắk',
          moveIn: '2026-02-01',
        },
      ],
    },
    {
      code: 'P.205',
      floor: 2,
      max: 3,
      contract: '#HD-2026-P205',
      holder: 'Phan Văn Kiệt',
      holderGender: 'Nam',
      holderBirthYear: 2002,
      holderPhone: '0918***733',
      holderCccd: '079202007331',
      holderAddr: 'Phan Thiết, Bình Thuận',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Võ Quang Huy',
          gender: 'Nam',
          birthYear: 2002,
          phone: '0918***339',
          cccd: '060202003398',
          addr: 'La Gi, Bình Thuận',
          moveIn: '2026-01-15',
        },
        {
          name: 'Ngô Minh Đức',
          gender: 'Nam',
          birthYear: 2003,
          phone: '0918***640',
          cccd: '060203006402',
          addr: 'Hàm Thuận Nam, Bình Thuận',
          moveIn: '2026-03-01',
        },
      ],
    },
    {
      code: 'P.301',
      floor: 3,
      max: 4,
      contract: '#HD-2026-P301',
      holder: 'Phạm Thảo Vy',
      holderGender: 'Nữ',
      holderBirthYear: 2003,
      holderPhone: '0938***419',
      holderCccd: '079303004191',
      holderAddr: 'Quy Nhơn, Bình Định',
      moveIn: '2025-11-10',
      roommates: [
        {
          name: 'Nguyễn Ngọc Mai',
          gender: 'Nữ',
          birthYear: 2003,
          phone: '0938***101',
          cccd: '052303001014',
          addr: 'An Nhơn, Bình Định',
          moveIn: '2025-11-10',
        },
        {
          name: 'Lâm Bảo Ngọc',
          gender: 'Nữ',
          birthYear: 2003,
          phone: '0938***202',
          cccd: '052303002025',
          addr: 'Phù Mỹ, Bình Định',
          moveIn: '2025-11-12',
        },
        {
          name: 'Vũ Hà Linh',
          gender: 'Nữ',
          birthYear: 2004,
          phone: '0938***303',
          cccd: '052304003036',
          addr: 'Hoài Nhơn, Bình Định',
          moveIn: '2025-12-01',
        },
      ],
    },
    {
      code: 'P.302',
      floor: 3,
      max: 4,
      contract: '#HD-2026-P302',
      holder: 'Tạ Thị Kim Liên',
      holderGender: 'Nữ',
      holderBirthYear: 2002,
      holderPhone: '0989***640',
      holderCccd: '079302006401',
      holderAddr: 'TP. Vinh, Nghệ An',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Đinh Quỳnh Anh',
          gender: 'Nữ',
          birthYear: 2002,
          phone: '0989***511',
          cccd: '040302005112',
          addr: 'Diễn Châu, Nghệ An',
          moveIn: '2026-01-15',
        },
        {
          name: 'Phan Phương Uyên',
          gender: 'Nữ',
          birthYear: 2003,
          phone: '0989***622',
          cccd: '040303006223',
          addr: 'Nam Đàn, Nghệ An',
          moveIn: '2026-02-10',
        },
        {
          name: 'Cao Thị Thúy',
          gender: 'Nữ',
          birthYear: 2003,
          phone: '0989***733',
          cccd: '040303007334',
          addr: 'Đô Lương, Nghệ An',
          moveIn: '2026-03-05',
        },
      ],
    },
    {
      code: 'P.303',
      floor: 3,
      max: 4,
      contract: '#HD-2026-P303',
      holder: 'Lương Thế Vinh',
      holderGender: 'Nam',
      holderBirthYear: 2003,
      holderPhone: '0911***285',
      holderCccd: '079203002851',
      holderAddr: 'Đà Lạt, Lâm Đồng',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Trần Hữu Thắng',
          gender: 'Nam',
          birthYear: 2003,
          phone: '0911***411',
          cccd: '068203004112',
          addr: 'Bảo Lộc, Lâm Đồng',
          moveIn: '2026-01-15',
        },
        {
          name: 'Phạm Gia Khánh',
          gender: 'Nam',
          birthYear: 2004,
          phone: '0911***522',
          cccd: '068204005223',
          addr: 'Đức Trọng, Lâm Đồng',
          moveIn: '2026-01-20',
        },
        {
          name: 'Nguyễn Tiến Đạt',
          gender: 'Nam',
          birthYear: 2003,
          phone: '0911***633',
          cccd: '068203006334',
          addr: 'Di Linh, Lâm Đồng',
          moveIn: '2026-02-01',
        },
      ],
    },
    {
      code: 'P.306',
      floor: 3,
      max: 4,
      contract: '#HD-2026-P306',
      holder: 'Hồ Anh Tuấn',
      holderGender: 'Nam',
      holderBirthYear: 2001,
      holderPhone: '0979***512',
      holderCccd: '079201005129',
      holderAddr: 'Tam Kỳ, Quảng Nam',
      moveIn: '2026-01-15',
      roommates: [
        {
          name: 'Bùi Hoàng Nam',
          gender: 'Nam',
          birthYear: 2002,
          phone: '0979***801',
          cccd: '049202008011',
          addr: 'Hội An, Quảng Nam',
          moveIn: '2026-01-15',
        },
        {
          name: 'Đặng Trung Kiên',
          gender: 'Nam',
          birthYear: 2002,
          phone: '0979***902',
          cccd: '049202009022',
          addr: 'Điện Bàn, Quảng Nam',
          moveIn: '2026-01-18',
        },
        {
          name: 'Lê Minh Quân',
          gender: 'Nam',
          birthYear: 2003,
          phone: '0979***003',
          cccd: '049203000033',
          addr: 'Duy Xuyên, Quảng Nam',
          moveIn: '2026-01-25',
        },
      ],
    },
  ];

  const rooms: ResidentRoomOption[] = roomSpecs.map((spec) => ({
    roomCode: spec.code,
    floorNumber: spec.floor,
    floorLabel: `Tầng ${spec.floor}`,
    propertyName: 'Nhà trọ Xanh',
    currentOccupants: 1 + spec.roommates.length,
    maxOccupants: spec.max,
    contractCode: spec.contract,
    holderName: spec.holder,
    holderPhone: spec.holderPhone,
  }));

  const residents: LandlordResidentItem[] = [];
  let sequence = 1;

  for (const spec of roomSpecs) {
    const holderId = `res-${sequence++}`;
    const holderInitials = spec.holder
      .split(' ')
      .slice(-2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
    const holderResidenceStatus = spec.holderResidenceStatus ?? 'registered';
    residents.push({
      id: holderId,
      fullName: spec.holder,
      initials: holderInitials,
      gender: spec.holderGender,
      birthYear: spec.holderBirthYear,
      birthDateDisplay: `15/06/${spec.holderBirthYear}`,
      phone: spec.holderPhone,
      cccdMasked: `${spec.holderCccd.slice(0, 6)}******`,
      cccdFull: spec.holderCccd,
      cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
      cccdVerificationStatus: spec.holderMissingCccd ? 'missing' : 'verified',
      cccdFrontUploaded: !spec.holderMissingCccd,
      cccdBackUploaded: !spec.holderMissingCccd,
      permanentAddress: spec.holderAddr,
      role: 'contract_holder',
      roleDescription: 'Giữ quyền tài chính & HĐ',
      roomCode: spec.code,
      floorNumber: spec.floor,
      floorLabel: `Tầng ${spec.floor}`,
      contractCode: spec.contract,
      moveInDateIso: spec.moveIn,
      isNewArrival: holderResidenceStatus !== 'registered',
      residenceStatus: holderResidenceStatus,
      reminderSentCount: 0,
      isCleanAccount: true,
    });

    for (const mate of spec.roommates) {
      const mateId = `res-${sequence++}`;
      const mateInitials = mate.name
        .split(' ')
        .slice(-2)
        .map((p) => p[0])
        .join('')
        .toUpperCase();
      const mateResStatus = mate.residenceStatus ?? 'registered';
      residents.push({
        id: mateId,
        fullName: mate.name,
        initials: mateInitials,
        gender: mate.gender,
        birthYear: mate.birthYear,
        birthDateDisplay:
          mate.name === 'Nguyễn Văn Bình' ? '14/05/2004' : `20/09/${mate.birthYear}`,
        phone: mate.phone,
        cccdMasked: `${mate.cccd.slice(0, 6)}******`,
        cccdFull: mate.cccd,
        cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
        cccdVerificationStatus: mate.missingCccd ? 'missing' : 'verified',
        cccdFrontUploaded: !mate.missingCccd,
        cccdBackUploaded: !mate.missingCccd,
        permanentAddress: mate.addr,
        role: 'roommate',
        roleDescription: `Ở cùng ${spec.holder}`,
        roomCode: spec.code,
        floorNumber: spec.floor,
        floorLabel: `Tầng ${spec.floor}`,
        contractCode: spec.contract,
        moveInDateIso: mate.moveIn,
        isNewArrival: mateResStatus !== 'registered',
        residenceStatus: mateResStatus,
        reminderSentCount: 0,
        isCleanAccount: true,
      });
    }
  }

  const candidateDirectory: ResidentCandidateAccount[] = [
    {
      id: 'cand-binh',
      fullName: 'Nguyễn Văn Bình',
      initials: 'NB',
      gender: 'Nam',
      birthYear: 2004,
      age: 20,
      birthDateDisplay: '14/05/2004',
      phone: '0918 345 774',
      cccdMasked: '079204******',
      cccdFull: '079204008123',
      cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
      permanentAddress: 'Xã Trà Đa, TP. Pleiku, Tỉnh Gia Lai',
      cccdVerified: true,
      hasTwoSidedCccd: true,
      isCleanAccount: true,
      defaultRoleLabel: 'Người ở cùng',
    },
    {
      id: 'cand-tai',
      fullName: 'Võ Tấn Tài',
      initials: 'TT',
      gender: 'Nam',
      birthYear: 2003,
      age: 23,
      birthDateDisplay: '22/08/2003',
      phone: '0935 881 204',
      cccdMasked: '079203******',
      cccdFull: '079203005512',
      cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
      permanentAddress: 'TP. Biên Hòa, Đồng Nai',
      cccdVerified: true,
      hasTwoSidedCccd: true,
      isCleanAccount: true,
      defaultRoleLabel: 'Người ở cùng',
    },
    {
      id: 'cand-anh',
      fullName: 'Phạm Minh Anh',
      initials: 'MA',
      gender: 'Nữ',
      birthYear: 2004,
      age: 22,
      birthDateDisplay: '05/03/2004',
      phone: '0907 221 889',
      cccdMasked: '079304******',
      cccdFull: '079304009911',
      cccdIssuingAuthority: 'Chưa cập nhật nơi cấp',
      permanentAddress: 'TP. Bảo Lộc, Lâm Đồng',
      cccdVerified: false,
      hasTwoSidedCccd: false,
      isCleanAccount: true,
      defaultRoleLabel: 'Người ở cùng',
    },
  ];

  return {
    propertyName,
    todayDateIso: '2026-10-28',
    summary: recomputeResidentsSummary(rooms, residents),
    rooms,
    residents,
    candidateDirectory,
  };
}

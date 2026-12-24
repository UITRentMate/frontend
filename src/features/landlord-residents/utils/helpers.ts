import type {
  AddResidentToRoomInput,
  LandlordResidentItem,
  LandlordResidentTab,
  RemoveResidentInput,
  ResidentCandidateAccount,
  ResidentFilterInput,
  ResidentRoomOption,
} from '../types';

export function shouldRetryLandlordResidentsQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }
  const statusCode =
    typeof error === 'object' && error !== null
      ? ((error as { statusCode?: number; response?: { status?: number } }).statusCode ??
        (error as { response?: { status?: number } }).response?.status)
      : undefined;

  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return true;
}

export function formatIsoToDisplayDate(dateIso: string): string {
  const parts = dateIso.split('-');
  if (parts.length !== 3) {
    return dateIso;
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function maskCccdNumber(cccdFull: string): string {
  const normalized = cccdFull.replace(/\s+/g, '');
  if (normalized.length <= 6) {
    return `${normalized}******`;
  }
  return `${normalized.slice(0, 6)}${'*'.repeat(Math.max(6, normalized.length - 6))}`;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) {
    return phone;
  }
  return `${digits.slice(0, 4)}***${digits.slice(-3)}`;
}

export function extractInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'CD';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[parts.length - 2][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function matchesResidentTab(
  resident: LandlordResidentItem,
  tab: LandlordResidentTab,
): boolean {
  if (tab === 'all') {
    return true;
  }
  if (tab === 'contract_holder' || tab === 'roommate') {
    return resident.role === tab;
  }
  if (tab === 'new_arrival') {
    return resident.residenceStatus !== 'registered';
  }
  return resident.cccdVerificationStatus === 'missing';
}

export function getResidentTabCounts(
  residents: LandlordResidentItem[],
): Record<LandlordResidentTab, number> {
  return {
    all: residents.length,
    contract_holder: residents.filter((item) => item.role === 'contract_holder').length,
    roommate: residents.filter((item) => item.role === 'roommate').length,
    new_arrival: residents.filter((item) => item.residenceStatus !== 'registered').length,
    missing_cccd: residents.filter((item) => item.cccdVerificationStatus === 'missing').length,
  };
}

export function filterLandlordResidents(
  residents: LandlordResidentItem[],
  roomsByCode: Record<string, ResidentRoomOption>,
  filters: ResidentFilterInput,
): LandlordResidentItem[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  return residents.filter((resident) => {
    if (!matchesResidentTab(resident, filters.activeTab)) {
      return false;
    }

    if (filters.floorFilter === 'vacant') {
      const room = roomsByCode[resident.roomCode];
      if (!room || room.currentOccupants >= room.maxOccupants) {
        return false;
      }
    } else if (
      filters.floorFilter !== 'all' &&
      String(resident.floorNumber) !== filters.floorFilter
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      resident.fullName,
      resident.phone,
      resident.phone.replace(/\*/g, ''),
      resident.cccdMasked,
      resident.cccdFull,
      resident.roomCode,
      resident.roomCode.replace('.', ''),
      resident.permanentAddress,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function paginateResidents<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  items: T[];
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const offset = (currentPage - 1) * safeSize;
  const sliced = items.slice(offset, offset + safeSize);

  return {
    items: sliced,
    currentPage,
    totalPages,
    startIndex: items.length === 0 ? 0 : offset + 1,
    endIndex: Math.min(items.length, offset + sliced.length),
  };
}

export function findResidentCandidate(
  candidates: ResidentCandidateAccount[],
  query: string,
): ResidentCandidateAccount | null {
  const cleanDigits = query.replace(/\D/g, '');
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return null;
  }

  return (
    candidates.find((candidate) => {
      const candidatePhoneDigits = candidate.phone.replace(/\D/g, '');
      const candidateCccdDigits = candidate.cccdFull.replace(/\D/g, '');
      if (
        cleanDigits.length >= 4 &&
        (candidatePhoneDigits.includes(cleanDigits) || candidateCccdDigits.includes(cleanDigits))
      ) {
        return true;
      }
      return candidate.fullName.toLowerCase().includes(trimmed);
    }) ?? null
  );
}

export function validateAddResidentInput(
  input: AddResidentToRoomInput,
  room: ResidentRoomOption | undefined,
): string | null {
  if (!room) {
    return 'Vui lòng chọn phòng tiếp nhận hợp lệ.';
  }
  if (room.currentOccupants >= room.maxOccupants) {
    return `Phòng ${room.roomCode} đã đạt sức chứa tối đa (${room.currentOccupants}/${room.maxOccupants} người).`;
  }
  if (!input.fullName.trim()) {
    return 'Vui lòng tìm tài khoản hoặc nhập họ tên cư dân.';
  }
  if (!input.phone.trim() || input.phone.replace(/\D/g, '').length < 9) {
    return 'Vui lòng nhập số điện thoại liên hệ hợp lệ.';
  }
  if (!input.moveInDateIso.trim()) {
    return 'Vui lòng chọn ngày bắt đầu lưu trú.';
  }
  return null;
}

export function validateRemoveResidentInput(input: RemoveResidentInput): string | null {
  if (!input.residentId.trim()) {
    return 'Không xác định được mã cư dân cần gỡ.';
  }
  if (input.reason.trim().length < 6) {
    return 'Vui lòng chọn hoặc nhập lý do gỡ khỏi phòng (tối thiểu 6 ký tự).';
  }
  return null;
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCt01CsvExport(residents: LandlordResidentItem[]): string {
  const headers = [
    'Mẫu CT01 - Họ và tên',
    'Giới tính',
    'Ngày sinh',
    'Số CCCD/Định danh',
    'Cơ quan cấp',
    'Địa chỉ thường trú',
    'Phòng lưu trú',
    'Vai trò',
    'Ngày bắt đầu tạm trú',
    'Trạng thái hồ sơ CT01',
  ];

  const rows = residents.map((item) =>
    [
      item.fullName,
      item.gender,
      item.birthDateDisplay,
      item.cccdFull || item.cccdMasked,
      item.cccdIssuingAuthority,
      item.permanentAddress,
      item.roomCode,
      item.role === 'contract_holder' ? 'Chủ hợp đồng' : 'Người ở cùng',
      formatIsoToDisplayDate(item.moveInDateIso),
      item.residenceStatus === 'registered'
        ? 'Đã khai báo'
        : item.residenceStatus === 'ready_for_batch'
          ? 'Đủ điều kiện nộp CT01'
          : 'Thiếu giấy tờ CCCD',
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\n')}`;
}

import type { ContractConfirmationDetail } from '@/features/contract-confirmation/types';
import type { ContractDetail } from '@/features/contract-detail/types';
import type { ContractListItem, ContractViewerRole } from '@/features/contracts/types';

import type {
  ContractDetailDTO,
  ContractLifecycleStatus,
  DepositReceiptDTO,
} from '../types';
import { isoDateToDmy } from './pr3bLifecycleMappers';
import { validateHandoverInput } from './validation';

const DEPOSIT_AMOUNT_REGEX = /^[0-9]{1,12}(\.[0-9]{1,2})?$/;
const ZERO_AMOUNT_REGEX = /^0+(\.0+)?$/;

export interface DepositSubmissionState {
  canSubmit: boolean;
  reason: string | null;
  latestReceipt: DepositReceiptDTO | null;
  hasPendingReceipt: boolean;
  isExpired: boolean;
}

export interface DepositAmountCheckResult {
  error: string | null;
  warning: string | null;
}

export function getDepositSubmissionState(
  contract: Pick<ContractDetailDTO, 'status' | 'depositDeadlineAt'>,
  receipts: readonly DepositReceiptDTO[],
  now: Date = new Date(),
  viewerRole: ContractViewerRole = 'PRIMARY_TENANT',
): DepositSubmissionState {
  const sorted = [...receipts].sort(
    (a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt),
  );
  const latestReceipt = sorted[0] ?? null;
  const hasPendingReceipt = sorted.some((item) => item.status === 'PENDING');

  if (viewerRole !== 'PRIMARY_TENANT') {
    return {
      canSubmit: false,
      reason:
        viewerRole === 'LANDLORD'
          ? 'Bạn đang xem với vai trò chủ trọ. Chỉ chủ hợp đồng chính mới có thể tải lên biên nhận đặt cọc.'
          : 'Bạn đang xem với vai trò chỉ đọc. Chỉ chủ hợp đồng chính mới có thể tải lên biên nhận đặt cọc.',
      latestReceipt,
      hasPendingReceipt,
      isExpired: contract.status === 'EXPIRED',
    };
  }

  if (contract.status !== 'AWAITING_DEPOSIT') {
    let reason = 'Hợp đồng hiện chưa ở trạng thái chờ nộp tiền đặt cọc.';
    if (contract.status === 'DEPOSIT_CONFIRMED') {
      reason = 'Tiền đặt cọc của hợp đồng này đã được chủ trọ xác nhận.';
    } else if (contract.status === 'ACTIVE' || contract.status === 'RENEWED') {
      reason = 'Hợp đồng đã được kích hoạt.';
    } else if (
      contract.status === 'CANCELLED' ||
      contract.status === 'EXPIRED' ||
      contract.status === 'TERMINATED'
    ) {
      reason = 'Hợp đồng đã hủy, kết thúc hoặc hết hạn giữ chỗ.';
    } else if (contract.status === 'PENDING_TENANT_CONFIRMATION') {
      reason = 'Bạn cần chấp nhận điều khoản hợp đồng trước khi nộp tiền đặt cọc.';
    }
    return {
      canSubmit: false,
      reason,
      latestReceipt,
      hasPendingReceipt,
      isExpired: contract.status === 'EXPIRED',
    };
  }

  const deadlineMs = contract.depositDeadlineAt
    ? Date.parse(contract.depositDeadlineAt)
    : Number.NaN;
  if (!Number.isFinite(deadlineMs) || deadlineMs <= now.getTime()) {
    return {
      canSubmit: false,
      reason: 'Đã quá thời hạn nộp tiền đặt cọc.',
      latestReceipt,
      hasPendingReceipt,
      isExpired: true,
    };
  }

  if (hasPendingReceipt) {
    return {
      canSubmit: false,
      reason: 'Hợp đồng đang có biên nhận chuyển khoản chờ chủ trọ xác nhận.',
      latestReceipt,
      hasPendingReceipt: true,
      isExpired: false,
    };
  }

  return {
    canSubmit: true,
    reason: null,
    latestReceipt,
    hasPendingReceipt: false,
    isExpired: false,
  };
}

export function validateDepositAmountAgainstSnapshot(
  amountRaw: string,
  depositSnapshot: number,
): DepositAmountCheckResult {
  const trimmed = amountRaw.trim();
  if (!DEPOSIT_AMOUNT_REGEX.test(trimmed) || ZERO_AMOUNT_REGEX.test(trimmed)) {
    return {
      error: 'Số tiền cọc phải là số dương hợp lệ (tối đa 2 chữ số thập phân).',
      warning: null,
    };
  }
  const numericAmount = Number(trimmed);
  if (!Number.isFinite(numericAmount) || numericAmount < depositSnapshot) {
    return {
      error: `Số tiền cọc tối thiểu phải bằng ${depositSnapshot.toLocaleString('vi-VN')} đ theo mức đã chốt.`,
      warning: null,
    };
  }
  if (numericAmount > depositSnapshot) {
    return {
      error: null,
      warning: `Số tiền nhập (${numericAmount.toLocaleString('vi-VN')} đ) cao hơn mức cọc đã chốt (${depositSnapshot.toLocaleString('vi-VN')} đ). Vui lòng kiểm tra lại trước khi gửi.`,
    };
  }
  return { error: null, warning: null };
}

export function validateHandoverLiveForm(payload: {
  electricityE0: string;
  waterW0: string;
  electricPhoto: { type: string; size: number } | null | undefined;
  waterPhoto: { type: string; size: number } | null | undefined;
}): string | null {
  return validateHandoverInput(payload);
}

export function calculateDurationMonths(startDate: string, endDate: string): number {
  const startMs = Date.parse(`${startDate}T00:00:00Z`);
  const endMs = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return 1;
  }
  const approxDays = Math.round((endMs - startMs) / 86_400_000) + 1;
  return Math.max(1, Math.round(approxDays / 30.4375));
}

export function formatContractCode(contractId: string): string {
  return `HĐ-${contractId.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

function toVietnamDateIso(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso.slice(0, 10);
  }
  const vn = new Date(parsed.getTime() + 7 * 3600_000);
  return vn.toISOString().slice(0, 10);
}

export function resolveContractViewerRole(
  dto: Pick<ContractDetailDTO, 'tenantId' | 'residents'>,
  currentUserId?: string,
  currentUserRole?: string,
): ContractViewerRole {
  const normalizedRole = currentUserRole?.toLowerCase();
  if (normalizedRole === 'landlord') {
    return 'LANDLORD';
  }
  if (currentUserId && dto.tenantId === currentUserId) {
    return 'PRIMARY_TENANT';
  }
  if (
    currentUserId &&
    dto.residents?.some((member) => member.id === currentUserId && member.role === 'CO_RESIDENT')
  ) {
    return 'CO_RESIDENT';
  }
  // Least-privilege fallback when identity or role cannot be positively verified.
  return 'CO_RESIDENT';
}

export function mapContractDtoToListItem(
  dto: ContractDetailDTO,
  currentUserId?: string,
  currentUserRole?: string,
): ContractListItem {
  const viewerRole = resolveContractViewerRole(dto, currentUserId, currentUserRole);
  const roomCode = dto.room?.roomCode ?? dto.roomId.slice(0, 8);
  const propertyName = dto.room?.property?.name ?? 'Khu trọ RentMate';
  const hasConfirmedDeposit = (dto.depositReceipts ?? []).some(
    (receipt) => receipt.status === 'CONFIRMED',
  );

  let depositSummaryMode: ContractListItem['depositSummaryMode'] = 'EXPECTED_CONFIRMATION';
  if (viewerRole === 'CO_RESIDENT') {
    depositSummaryMode = 'CO_RESIDENT_NOTE';
  } else if (dto.status === 'ACTIVE' || dto.status === 'RENEWED') {
    depositSummaryMode = 'PRESERVED_ACTIVE';
  } else if (dto.status === 'DEPOSIT_CONFIRMED') {
    depositSummaryMode = 'PRESERVED_PENDING_SIGN';
  } else if (dto.status === 'CANCELLED' || dto.status === 'EXPIRED') {
    depositSummaryMode = hasConfirmedDeposit ? 'REFUNDED_CANCELLED_NOTE' : 'CLOSED_NO_DEPOSIT';
  } else if (dto.status === 'TERMINATED' || dto.status === 'LIQUIDATING') {
    depositSummaryMode = hasConfirmedDeposit ? 'SETTLED_NOTE' : 'CLOSED_NO_DEPOSIT';
  }

  return {
    id: dto.id,
    contractCode: formatContractCode(dto.id),
    roomId: dto.roomId,
    roomTitle: `Phòng ${roomCode}`,
    address: propertyName,
    landlordName: dto.landlord?.fullName ?? 'Chủ trọ RentMate',
    viewerRole,
    status: dto.status,
    requiresTenantReview:
      dto.status === 'PENDING_TENANT_CONFIRMATION' && viewerRole === 'PRIMARY_TENANT',
    startDate: dto.startDate,
    endDate: dto.endDate,
    durationMonths: calculateDurationMonths(dto.startDate, dto.endDate),
    monthlyRent: Number(dto.rentSnapshot),
    depositAmount: Number(dto.depositSnapshot),
    depositSummaryMode,
  };
}

function buildClausesFromContract(dto: ContractDetailDTO): {
  summaryClauses: string[];
  fullClauses: string[];
} {
  const feeText =
    dto.serviceFees.length > 0
      ? dto.serviceFees
          .map((fee) => `${fee.feeName}: ${Number(fee.monthlyAmount).toLocaleString('vi-VN')} đ/tháng`)
          .join('; ')
      : 'Không có phụ phí dịch vụ cố định.';

  const summaryClauses = [
    `Giá thuê phòng cố định ${Number(dto.rentSnapshot).toLocaleString('vi-VN')} đ/tháng, tiền đặt cọc ${Number(dto.depositSnapshot).toLocaleString('vi-VN')} đ.`,
    `Đơn giá điện: ${Number(dto.electricityRate).toLocaleString('vi-VN')} đ/kWh • Đơn giá nước: ${Number(dto.waterRate).toLocaleString('vi-VN')} đ/m³.`,
    `Phí dịch vụ định kỳ: ${feeText}`,
  ];

  const fullClauses = [
    ...summaryClauses,
    `Thời hạn hợp đồng từ ${isoDateToDmy(dto.startDate)} đến ${isoDateToDmy(dto.endDate)}.`,
    'Chỉ số điện/nước ban đầu (E0/W0) được khóa theo biên bản bàn giao kèm ảnh công tơ do chủ trọ lập trước khi kích hoạt.',
    ...(dto.tenantNote ? [`Ghi chú yêu cầu chỉnh sửa gần nhất: ${dto.tenantNote}`] : []),
    ...(dto.cancellationReason ? [`Lý do hủy/đóng giữ chỗ: ${dto.cancellationReason}`] : []),
  ];

  return { summaryClauses, fullClauses };
}

export function mapContractDetailToConfirmation(
  dto: ContractDetailDTO,
  currentUserId?: string,
  currentUserRole?: string,
): ContractConfirmationDetail {
  const viewerRole = resolveContractViewerRole(dto, currentUserId, currentUserRole);
  const roomCode = dto.room?.roomCode ?? dto.roomId.slice(0, 8);
  const propertyName = dto.room?.property?.name ?? 'Khu trọ RentMate';
  const coResidentNames = (dto.residents ?? [])
    .filter((member) => member.role === 'CO_RESIDENT')
    .map((member) => member.fullName);
  const fixedServiceFeeTotal = dto.serviceFees.reduce(
    (sum, fee) => sum + Number(fee.monthlyAmount),
    0,
  );
  const { summaryClauses, fullClauses } = buildClausesFromContract(dto);

  return {
    id: dto.id,
    contractCode: formatContractCode(dto.id),
    status: dto.status,
    viewerRole,
    room: {
      id: dto.roomId,
      roomCode,
      title: `Phòng ${roomCode}`,
      address: propertyName,
      expectedHandoverDate: dto.startDate,
      readinessLabel: dto.handoverRecord ? 'Đã lập biên bản bàn giao E0/W0' : 'Chờ lập biên bản bàn giao',
    },
    landlord: {
      id: dto.landlord?.id ?? 'landlord',
      name: dto.landlord?.fullName ?? 'Chủ trọ RentMate',
    },
    primaryTenantName: dto.tenant?.fullName ?? 'Người thuê RentMate',
    leaseSummary: {
      startDate: dto.startDate,
      endDate: dto.endDate,
      durationMonths: calculateDurationMonths(dto.startDate, dto.endDate),
      registeredOccupantsCount: Math.max(1, dto.residents?.length ?? 1),
      coResidentNames,
      monthlyRent: Number(dto.rentSnapshot),
      depositAmount: Number(dto.depositSnapshot),
      depositPolicyNote: dto.depositDeadlineAt
        ? `Hạn nộp cọc: ${new Date(dto.depositDeadlineAt).toLocaleString('vi-VN')}`
        : 'Chủ trọ xác nhận biên nhận chuyển khoản cọc trong vòng 72 giờ sau khi bạn chấp nhận điều khoản.',
      fixedServiceFeeTotal,
      summaryClauses,
      fullClauses,
    },
    initialMeters: {
      electricityInitialKwh: dto.handoverRecord ? dto.handoverRecord.electricityE0 : null,
      waterInitialM3: dto.handoverRecord ? dto.handoverRecord.waterW0 : null,
      electricityRatePerKwh: Number(dto.electricityRate),
      waterRatePerM3: Number(dto.waterRate),
      meterBasisNote: dto.handoverRecord
        ? `Đã chốt lúc ${new Date(dto.handoverRecord.handoverAt).toLocaleString('vi-VN')}`
        : 'Chỉ số E0/W0 sẽ được chủ trọ chụp ảnh và ghi nhận khi bàn giao phòng.',
    },
    legalDisclaimer:
      'Đơn giá thuê, tiền cọc, điện/nước và phí dịch vụ được đóng băng theo bản hợp đồng này. Vui lòng kiểm tra kỹ trước khi chấp nhận.',
  };
}

export function mapContractDetailToView(
  dto: ContractDetailDTO,
  currentUserId?: string,
  currentUserRole?: string,
  now: Date = new Date(),
): ContractDetail {
  const viewerRole = resolveContractViewerRole(dto, currentUserId, currentUserRole);
  const roomCode = dto.room?.roomCode ?? dto.roomId.slice(0, 8);
  const propertyName = dto.room?.property?.name ?? 'Khu trọ RentMate';
  const endMs = Date.parse(`${dto.endDate}T23:59:59+07:00`);
  const daysRemaining = Number.isFinite(endMs)
    ? Math.ceil((endMs - now.getTime()) / 86_400_000)
    : null;
  const { summaryClauses, fullClauses } = buildClausesFromContract(dto);

  const primaryMember = dto.residents?.find((member) => member.role === 'PRIMARY_TENANT');
  const coResidents = (dto.residents ?? [])
    .filter((member) => member.role === 'CO_RESIDENT')
    .map((member) => ({
      id: member.id,
      name: member.fullName,
      joinedDate: isoDateToDmy(member.joinedAt ?? dto.startDate),
      relationshipLabel: 'Người ở cùng',
    }));
  const currentOccupants = 1 + coResidents.length;
  const maxOccupants = Math.max(
    currentOccupants,
    dto.room?.maxOccupants ?? currentOccupants,
  );

  const hasConfirmedDeposit = (dto.depositReceipts ?? []).some(
    (receipt) => receipt.status === 'CONFIRMED',
  );
  const depositStatus =
    dto.status === 'DEPOSIT_CONFIRMED' ||
    dto.status === 'ACTIVE' ||
    dto.status === 'RENEWED' ||
    dto.status === 'LIQUIDATING'
      ? 'COLLECTED'
      : hasConfirmedDeposit &&
          (dto.status === 'CANCELLED' ||
            dto.status === 'TERMINATED' ||
            dto.status === 'EXPIRED')
        ? 'REFUNDED'
        : 'AWAITING_DEPOSIT';

  const serviceFees = dto.serviceFees.map((fee, index) => ({
    id: `fee-${index}-${fee.feeName}`,
    name: fee.feeName,
    amount: Number(fee.monthlyAmount),
  }));

  const depositMonthsEquivalent =
    Number(dto.rentSnapshot) > 0
      ? Number((Number(dto.depositSnapshot) / Number(dto.rentSnapshot)).toFixed(1))
      : 1;

  return {
    id: dto.id,
    contractCode: formatContractCode(dto.id),
    status: dto.status,
    viewerRole,
    daysRemaining,
    renewalWindowDays: 30,
    terminationNoticeDays: 30,
    room: {
      id: dto.roomId,
      roomCode,
      title: `Phòng ${roomCode}`,
      address: propertyName,
      maxOccupants,
      currentOccupants,
    },
    landlord: {
      id: dto.landlord?.id ?? 'landlord',
      name: dto.landlord?.fullName ?? 'Chủ trọ RentMate',
      isIdentityVerified: false,
    },
    primaryTenant: {
      id: primaryMember?.id ?? dto.tenantId,
      name: primaryMember?.fullName ?? dto.tenant?.fullName ?? 'Người thuê RentMate',
      roleDescription: 'Người đại diện đứng tên hợp đồng',
      legalBadgeLabel: 'Chủ hợp đồng chính',
    },
    coResidents,
    leaseTerms: {
      startDate: isoDateToDmy(dto.startDate),
      endDate: isoDateToDmy(dto.endDate),
      durationMonths: calculateDurationMonths(dto.startDate, dto.endDate),
      paperSignedDate: dto.activatedAt ? isoDateToDmy(toVietnamDateIso(dto.activatedAt)) : null,
      billingCycleLabel: 'Thanh toán định kỳ hàng tháng',
      summaryClauses,
      fullClauses,
    },
    handoverMeters: dto.handoverRecord
      ? {
          electricityInitialKwh: dto.handoverRecord.electricityE0,
          waterInitialM3: dto.handoverRecord.waterW0,
          recordedDate: isoDateToDmy(toVietnamDateIso(dto.handoverRecord.handoverAt)),
          note: 'Đã đối soát kèm ảnh chụp công tơ điện và đồng hồ nước.',
        }
      : null,
    financials: {
      monthlyRent: Number(dto.rentSnapshot),
      serviceFees,
      serviceFeeDescription:
        serviceFees.length > 0
          ? `${serviceFees.length} khoản phí cố định theo hợp đồng`
          : 'Không phát sinh phụ phí cố định',
      depositAmount: Number(dto.depositSnapshot),
      depositMonthsEquivalent,
      depositStatus,
      depositNote: dto.cancellationReason
        ? `Lý do đóng/hủy: ${dto.cancellationReason}`
        : dto.depositDeadlineAt && depositStatus === 'AWAITING_DEPOSIT'
          ? `Hạn nộp cọc: ${new Date(dto.depositDeadlineAt).toLocaleString('vi-VN')}`
          : 'Theo biên nhận tiền đặt cọc đã lưu trên hệ thống.',
      electricityRatePerKwh: Number(dto.electricityRate),
      waterRatePerM3: Number(dto.waterRate),
    },
  };
}

export function getContractStatusLabelVi(status: ContractLifecycleStatus): string {
  switch (status) {
    case 'DRAFT':
      return 'Bản nháp';
    case 'PENDING_TENANT_CONFIRMATION':
      return 'Chờ khách xác nhận';
    case 'AWAITING_DEPOSIT':
      return 'Chờ nộp cọc';
    case 'DEPOSIT_CONFIRMED':
      return 'Đã xác nhận cọc';
    case 'ACTIVE':
      return 'Đang hiệu lực';
    case 'RENEWED':
      return 'Đã gia hạn';
    case 'LIQUIDATING':
      return 'Đang thanh lý';
    case 'TERMINATED':
      return 'Đã thanh lý';
    case 'CANCELLED':
      return 'Đã hủy';
    case 'EXPIRED':
      return 'Hết hạn giữ chỗ';
    default:
      return status;
  }
}

export function getDepositReceiptStatusLabelVi(status: DepositReceiptDTO['status']): string {
  switch (status) {
    case 'PENDING':
      return 'Chờ chủ trọ xác nhận';
    case 'CONFIRMED':
      return 'Đã xác nhận';
    case 'REJECTED':
      return 'Bị từ chối';
    default:
      return status;
  }
}

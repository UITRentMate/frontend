import type { RenewalRequestDTO } from '@/features/contract-renewals/types';
import type { ContractViewerRole } from '@/features/contracts/types';
import type {
  ResidenceReportItemDTO,
  ResidenceRequiredField,
} from '@/features/residence-reports/types';
import type {
  LiquidationDTO,
  LiquidationStatus,
} from '@/features/termination-liquidation/types';

import type { ContractLifecycleStatus } from '../types';

export function toIctDateIso(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso.slice(0, 10);
  }
  const vn = new Date(parsed.getTime() + 7 * 3600_000);
  return vn.toISOString().slice(0, 10);
}

export function getCurrentIctBillingMonth(now: Date = new Date()): string {
  return toIctDateIso(now.toISOString()).slice(0, 7);
}

export function isoDateToDmy(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function dmyToIsoDate(dmy: string): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dmy.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export interface RenewalActionState {
  canCreate: boolean;
  canRespondRenewalId: string | null;
  canCancelRenewalId: string | null;
  pendingRenewal: RenewalRequestDTO | null;
}

export function getRenewalActionState(
  contractStatus: ContractLifecycleStatus | string,
  renewals: readonly RenewalRequestDTO[],
  viewerRole: ContractViewerRole,
  currentUserId?: string,
  pendingMoveout = false,
): RenewalActionState {
  const pendingRenewal = renewals.find((item) => item.status === 'PENDING') ?? null;
  const isActorEligible = viewerRole === 'LANDLORD' || viewerRole === 'PRIMARY_TENANT';
  const isContractRenewable = contractStatus === 'ACTIVE' && !pendingMoveout;

  if (!isActorEligible || !isContractRenewable) {
    return {
      canCreate: false,
      canRespondRenewalId: null,
      canCancelRenewalId: null,
      pendingRenewal,
    };
  }

  if (pendingRenewal) {
    const isCreator = Boolean(currentUserId && pendingRenewal.requestedById === currentUserId);
    return {
      canCreate: false,
      canRespondRenewalId: currentUserId && !isCreator ? pendingRenewal.id : null,
      canCancelRenewalId: isCreator ? pendingRenewal.id : null,
      pendingRenewal,
    };
  }

  return {
    canCreate: true,
    canRespondRenewalId: null,
    canCancelRenewalId: null,
    pendingRenewal: null,
  };
}

export interface LiquidationActionState {
  canCreateNotice: boolean;
  canCreateLiquidation: boolean;
  canUpdateDisputed: boolean;
  canConfirm: boolean;
  canDispute: boolean;
  canUploadRefundProof: boolean;
  canConfirmRefund: boolean;
  canUnilateralLiquidate: boolean;
  unilateralEligibleAtIso: string | null;
  refundToTenantAmount: number;
  tenantOwesAmount: number;
}

export function canUnilateralLiquidate(
  liquidation: Pick<LiquidationDTO, 'status' | 'responseDeadline'> | null,
  now: Date = new Date(),
): boolean {
  if (!liquidation) return false;
  if (
    liquidation.status !== 'PENDING_TENANT_CONFIRMATION' &&
    liquidation.status !== 'AWAITING_PAYMENT'
  ) {
    return false;
  }
  if (!liquidation.responseDeadline) return false;
  const deadlineMs = Date.parse(liquidation.responseDeadline);
  return Number.isFinite(deadlineMs) && now.getTime() >= deadlineMs;
}

export function getLiquidationActionState(
  contractStatus: ContractLifecycleStatus | string,
  liquidation: LiquidationDTO | null,
  viewerRole: ContractViewerRole,
  now: Date = new Date(),
): LiquidationActionState {
  const balance = liquidation ? Number(liquidation.finalBalance) : 0;
  // Backend contract: finalBalance = totalCharges - depositCredit
  // negative => landlord owes refund to tenant; positive => tenant owes balance to landlord.
  const refundToTenantAmount = balance < 0 ? Math.abs(balance) : 0;
  const tenantOwesAmount = balance > 0 ? balance : 0;
  const isContractOpen =
    contractStatus === 'ACTIVE' ||
    contractStatus === 'EXPIRED' ||
    contractStatus === 'LIQUIDATING';

  if (viewerRole === 'LANDLORD') {
    return {
      canCreateNotice: contractStatus === 'ACTIVE' || contractStatus === 'EXPIRED',
      canCreateLiquidation:
        !liquidation && (contractStatus === 'ACTIVE' || contractStatus === 'EXPIRED'),
      canUpdateDisputed: liquidation?.status === 'DISPUTED',
      canConfirm: false,
      canDispute: false,
      canUploadRefundProof: liquidation?.status === 'AWAITING_REFUND',
      canConfirmRefund: false,
      canUnilateralLiquidate: isContractOpen && canUnilateralLiquidate(liquidation, now),
      unilateralEligibleAtIso: liquidation?.responseDeadline ?? null,
      refundToTenantAmount,
      tenantOwesAmount,
    };
  }

  if (viewerRole === 'PRIMARY_TENANT') {
    return {
      canCreateNotice: contractStatus === 'ACTIVE' || contractStatus === 'EXPIRED',
      canCreateLiquidation: false,
      canUpdateDisputed: false,
      canConfirm: liquidation?.status === 'PENDING_TENANT_CONFIRMATION',
      canDispute: liquidation?.status === 'PENDING_TENANT_CONFIRMATION',
      canUploadRefundProof: false,
      canConfirmRefund: liquidation?.status === 'AWAITING_REFUND_CONFIRMATION',
      canUnilateralLiquidate: false,
      unilateralEligibleAtIso: liquidation?.responseDeadline ?? null,
      refundToTenantAmount,
      tenantOwesAmount,
    };
  }

  // Least-privilege read-only for CO_RESIDENT or unknown roles.
  return {
    canCreateNotice: false,
    canCreateLiquidation: false,
    canUpdateDisputed: false,
    canConfirm: false,
    canDispute: false,
    canUploadRefundProof: false,
    canConfirmRefund: false,
    canUnilateralLiquidate: false,
    unilateralEligibleAtIso: liquidation?.responseDeadline ?? null,
    refundToTenantAmount,
    tenantOwesAmount,
  };
}

export function getRenewalStatusLabelVi(status: RenewalRequestDTO['status']): string {
  switch (status) {
    case 'PENDING':
      return 'Chờ phản hồi';
    case 'ACCEPTED':
      return 'Đã chấp thuận';
    case 'REJECTED':
      return 'Đã từ chối';
    case 'CANCELLED':
      return 'Đã hủy';
    default:
      return status;
  }
}

export function getLiquidationStatusLabelVi(status: LiquidationStatus): string {
  switch (status) {
    case 'PENDING_TENANT_CONFIRMATION':
      return 'Chờ người thuê xác nhận';
    case 'DISPUTED':
      return 'Đang tranh chấp';
    case 'AWAITING_PAYMENT':
      return 'Chờ người thuê thanh toán bù';
    case 'AWAITING_REFUND':
      return 'Chờ chủ trọ hoàn tiền cọc';
    case 'AWAITING_REFUND_CONFIRMATION':
      return 'Chờ khách xác nhận đã nhận hoàn cọc';
    case 'CONFIRMED':
      return 'Đã tất toán & hoàn tất';
    case 'UNILATERALLY_LIQUIDATED':
      return 'Đã đơn phương thanh lý';
    default:
      return status;
  }
}

export function formatResidenceMissingFieldLabel(field: ResidenceRequiredField | string): string {
  switch (field) {
    case 'idCardNumber':
      return 'Số CCCD';
    case 'idCardIssuedDate':
      return 'Ngày cấp CCCD';
    case 'idCardIssuedPlace':
      return 'Nơi cấp CCCD';
    case 'dateOfBirth':
      return 'Ngày sinh';
    case 'address':
      return 'Địa chỉ thường trú';
    default:
      return field;
  }
}

export interface Ct01PreviewData {
  fullName: string;
  phone: string;
  roomCode: string;
  roleLabel: string;
  dateOfBirth: string;
  idCardNumber: string;
  idCardIssuedDate: string;
  idCardIssuedPlace: string;
  address: string;
  moveInDate: string;
  missingLabels: string[];
  isComplete: boolean;
}

export function mapResidenceRowToCt01Preview(row: ResidenceReportItemDTO): Ct01PreviewData {
  return {
    fullName: row.fullName,
    phone: row.phone,
    roomCode: row.roomCode,
    roleLabel: row.residentRole === 'CONTRACT_HOLDER' ? 'Chủ hợp đồng' : 'Người ở cùng',
    dateOfBirth: row.dateOfBirth || 'Chưa cập nhật',
    idCardNumber: row.idCardNumber || 'Chưa cập nhật',
    idCardIssuedDate: row.idCardIssuedDate || 'Chưa cập nhật',
    idCardIssuedPlace: row.idCardIssuedPlace || 'Chưa cập nhật',
    address: row.address || 'Chưa cập nhật',
    moveInDate: row.moveInDate,
    missingLabels: row.missingFields.map(formatResidenceMissingFieldLabel),
    isComplete: row.isComplete,
  };
}

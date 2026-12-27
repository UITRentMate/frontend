import type {
  ContractLifecycleStatus,
  ContractServiceFeeItem,
  ContractViewerRole,
} from '../types';

export function calculateServiceFeesTotal(serviceFees: ContractServiceFeeItem[]): number {
  if (!Array.isArray(serviceFees)) return 0;
  return serviceFees.reduce((sum, item) => {
    const safeAmount = Number.isFinite(item?.amount) && item.amount > 0 ? item.amount : 0;
    return sum + safeAmount;
  }, 0);
}

export function calculateContractMonthlyFixedTotal(
  monthlyRent: number,
  serviceFees: ContractServiceFeeItem[]
): number {
  const safeRent = Number.isFinite(monthlyRent) && monthlyRent > 0 ? monthlyRent : 0;
  return safeRent + calculateServiceFeesTotal(serviceFees);
}

export function formatMeterIndex(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0';
  return new Intl.NumberFormat('vi-VN').format(value);
}

export function formatPartyInitials(fullName: string): string {
  const words = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'RM';
  if (words.length <= 3) {
    return words.map((word) => word[0]?.toUpperCase() ?? '').join('');
  }
  const first = words[0]?.[0]?.toUpperCase() ?? '';
  const middle = words[words.length - 2]?.[0]?.toUpperCase() ?? '';
  const last = words[words.length - 1]?.[0]?.toUpperCase() ?? '';
  return `${first}${middle}${last}`;
}

export function formatCoResidentCountLabel(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return 'Chưa có người ở cùng';
  }
  const normalized = Math.floor(count);
  const padded = normalized < 10 ? `0${normalized}` : String(normalized);
  return `${padded} người ở cùng`;
}

export function canMutateContractLifecycle(
  viewerRole: ContractViewerRole,
  status: ContractLifecycleStatus
): boolean {
  return viewerRole === 'PRIMARY_TENANT' && status === 'ACTIVE';
}

export function canRequestContractTermination(
  viewerRole: ContractViewerRole,
  status: ContractLifecycleStatus
): boolean {
  return (
    viewerRole === 'PRIMARY_TENANT' &&
    (status === 'ACTIVE' ||
      status === 'EXPIRED' ||
      status === 'LIQUIDATING' ||
      status === 'TERMINATED')
  );
}

export function isWithinRenewalWindow(
  daysRemaining: number | null,
  renewalWindowDays = 30
): boolean {
  if (daysRemaining === null || !Number.isFinite(daysRemaining)) return false;
  const safeWindow = Number.isFinite(renewalWindowDays) && renewalWindowDays > 0 ? renewalWindowDays : 30;
  return daysRemaining >= 0 && daysRemaining <= safeWindow;
}

export function canConfirmPendingContract(
  viewerRole: ContractViewerRole,
  status: ContractLifecycleStatus
): boolean {
  return viewerRole === 'PRIMARY_TENANT' && status === 'PENDING_TENANT_CONFIRMATION';
}

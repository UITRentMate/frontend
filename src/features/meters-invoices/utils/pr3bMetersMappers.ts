import type { MeterReadingDTO, MeterType } from '../types';

export function canRecordMeterType(
  role: string | undefined,
  meterType: MeterType,
): boolean {
  const normalized = role?.toLowerCase();
  if (normalized === 'landlord') {
    return meterType === 'ELECTRICITY' || meterType === 'WATER';
  }
  if (normalized === 'tenant') {
    return meterType === 'WATER';
  }
  return false;
}

export function resolveSuggestedPreviousReading(
  readings: readonly MeterReadingDTO[],
  meterType: MeterType,
  handoverRecord?: { electricityE0: number; waterW0: number } | null,
  excludeBillingMonth?: string,
): number | null {
  const candidates = readings
    .filter(
      (item) =>
        item.meterType === meterType &&
        (!excludeBillingMonth || item.billingMonth !== excludeBillingMonth),
    )
    .sort((a, b) => {
      const monthDiff = (b.billingMonth ?? '').localeCompare(a.billingMonth ?? '');
      if (monthDiff !== 0) return monthDiff;
      return Date.parse(b.recordedAt) - Date.parse(a.recordedAt);
    });

  if (candidates.length > 0) {
    return Number(candidates[0].currentValue);
  }
  if (!handoverRecord) return null;
  return meterType === 'ELECTRICITY'
    ? Number(handoverRecord.electricityE0)
    : Number(handoverRecord.waterW0);
}

export interface MonthlyMeterStatusSummary {
  hasElectricity: boolean;
  hasWater: boolean;
  electricityNote: string;
  waterNote: string;
}

export function buildMonthlyMeterStatusSummary(
  electricReading: MeterReadingDTO | null,
  waterReading: MeterReadingDTO | null,
  billingMonth: string,
): MonthlyMeterStatusSummary {
  return {
    hasElectricity: Boolean(electricReading),
    hasWater: Boolean(waterReading),
    electricityNote: electricReading
      ? `Đã chốt điện ${billingMonth}: ${electricReading.previousValue} → ${electricReading.currentValue} kWh`
      : `Chưa chốt điện tháng ${billingMonth}`,
    waterNote: waterReading
      ? `Đã chốt nước ${billingMonth}: ${waterReading.previousValue} → ${waterReading.currentValue} m³`
      : `Chưa có số nước tháng ${billingMonth} — sẽ áp dụng tạm tính 5m³ khi lập hóa đơn.`,
  };
}

import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  buildMonthlyMeterStatusSummary,
  canRecordMeterType,
  resolveSuggestedPreviousReading,
} = await import('../src/features/meters-invoices/utils/pr3bMetersMappers.ts');
const { validateRecordMeterReadingPayload } = await import(
  '../src/features/meters-invoices/utils/validation.ts'
);

test('canRecordMeterType allows landlord both and restricts tenant to WATER only', () => {
  assert.equal(canRecordMeterType('landlord', 'ELECTRICITY'), true);
  assert.equal(canRecordMeterType('landlord', 'WATER'), true);
  assert.equal(canRecordMeterType('tenant', 'WATER'), true);
  assert.equal(canRecordMeterType('tenant', 'ELECTRICITY'), false);
  assert.equal(canRecordMeterType(undefined, 'WATER'), false);
});

test('validateRecordMeterReadingPayload allows optional photo and rejects bad photo', () => {
  assert.equal(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-12',
      meterType: 'WATER',
      currentValue: '45.5',
      photo: null,
    }),
    null,
  );
  assert.equal(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-12',
      meterType: 'ELECTRICITY',
      currentValue: '1200',
    }),
    null,
  );
  assert.ok(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-12',
      meterType: 'WATER',
      currentValue: '45.5',
      photo: { type: 'application/pdf', size: 1000 },
    }),
  );
  assert.ok(
    validateRecordMeterReadingPayload({
      billingMonth: '2026-12',
      meterType: 'WATER',
      currentValue: '45.5',
      photo: { type: 'image/png', size: 6 * 1024 * 1024 },
    }),
  );
});

test('resolveSuggestedPreviousReading and status summary handle handover and 5m3 water estimate', () => {
  const handover = { electricityE0: 100, waterW0: 20 };
  assert.equal(resolveSuggestedPreviousReading([], 'ELECTRICITY', handover), 100);
  assert.equal(resolveSuggestedPreviousReading([], 'WATER', handover), 20);

  const readings = [
    {
      id: 'm1',
      invoiceId: 'i1',
      contractId: 'c1',
      billingMonth: '2026-11',
      meterType: 'WATER',
      previousValue: 20,
      currentValue: 26,
      usage: 6,
      unitPrice: 20000,
      photoUrl: null,
      recordedAt: '2026-11-30T10:00:00.000Z',
    },
  ];
  assert.equal(resolveSuggestedPreviousReading(readings, 'WATER', handover), 26);

  const summary = buildMonthlyMeterStatusSummary(null, null, '2026-12');
  assert.equal(summary.hasElectricity, false);
  assert.equal(summary.hasWater, false);
  assert.match(summary.waterNote, /5m³/);
});

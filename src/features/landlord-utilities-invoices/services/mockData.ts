import type {
  BatchInvoiceDraftItem,
  InvoicePaymentStatus,
  LandlordPeriodicInvoice,
  LandlordUtilitiesInvoicesOverview,
  LandlordUtilitiesSummary,
  RoomMeterReadingRow,
} from '../types';
import { computeMeterBatchMetrics } from '../utils/helpers';

export function recomputeUtilitiesSummary(
  meterReadings: RoomMeterReadingRow[],
  batchQueue: BatchInvoiceDraftItem[],
  invoices: LandlordPeriodicInvoice[],
  metersFinalized: boolean,
): LandlordUtilitiesSummary {
  const meterStats = computeMeterBatchMetrics(meterReadings);
  const totalInvoiceAmountVnd = invoices.reduce((sum, inv) => sum + inv.totalAmountVnd, 0);
  const pendingApprovalCount = invoices.filter((inv) => inv.status === 'pending_approval').length;
  const overdueCount = invoices.filter((inv) => inv.status === 'overdue').length;

  const batchRentAndServiceTotalVnd = batchQueue.reduce(
    (sum, item) => sum + item.rentVnd + item.serviceVnd,
    0,
  );
  const batchUtilitiesTotalVnd = batchQueue.reduce(
    (sum, item) => sum + item.electricCostVnd + item.waterCostVnd,
    0,
  );
  const batchSurchargeAndDebtTotalVnd = batchQueue.reduce(
    (sum, item) => sum + item.priorDebtAndSurchargeVnd,
    0,
  );

  return {
    totalRoomsCount: 24,
    occupiedRoomsCount: 19,
    metersFinalizedCount: metersFinalized ? meterStats.totalRooms : meterStats.validOrSpikeCount,
    totalInvoiceAmountVnd,
    pendingApprovalCount,
    overdueCount,
    batchRentAndServiceTotalVnd,
    batchUtilitiesTotalVnd,
    batchSurchargeAndDebtTotalVnd,
  };
}

export function createMockLandlordUtilitiesOverview(): LandlordUtilitiesInvoicesOverview {
  const meterReadings: RoomMeterReadingRow[] = [
    {
      roomCode: 'P.102',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      contractCode: 'HĐ-2025-P102',
      tenantName: 'Trần Hữu Nam',
      tenantPhone: '0982***192',
      occupantsCount: 2,
      monthlyRentVnd: 3500000,
      fixedServiceVnd: 150000,
      electricRateVnd: 3500,
      electricOld: 1024,
      electricNew: 1166,
      electricAvgConsumptionKwh: 130,
      waterMode: 'fixed_per_person',
      waterPerPersonVnd: 50000,
      waterRateVnd: 15000,
      waterOld: null,
      waterNew: null,
      ocrScanned: true,
      meterPhotoUrl: '/assets/5d031.png',
      isLocked: false,
    },
    {
      roomCode: 'P.202',
      floorNumber: 2,
      floorLabel: 'Tầng 2',
      contractCode: 'HĐ-2025-P202',
      tenantName: 'Đặng Thu Hà',
      tenantPhone: '0977***662',
      occupantsCount: 2,
      monthlyRentVnd: 3800000,
      fixedServiceVnd: 150000,
      electricRateVnd: 3500,
      electricOld: 810,
      electricNew: 895,
      electricAvgConsumptionKwh: 100,
      waterMode: 'metered',
      waterPerPersonVnd: 50000,
      waterRateVnd: 15000,
      waterOld: 45,
      waterNew: 59,
      ocrScanned: true,
      meterPhotoUrl: '/assets/5d031.png',
      waterPhotoUrl: '/assets/955a8.png',
      isLocked: false,
    },
    {
      roomCode: 'P.304',
      floorNumber: 3,
      floorLabel: 'Tầng 3',
      contractCode: 'HĐ-2026-P304',
      tenantName: 'Lê Hoài Phương',
      tenantPhone: '0933***889',
      occupantsCount: 1,
      monthlyRentVnd: 3650000,
      fixedServiceVnd: 150000,
      electricRateVnd: 3500,
      electricOld: 1250,
      electricNew: 1230,
      electricAvgConsumptionKwh: 110,
      waterMode: 'fixed_per_person',
      waterPerPersonVnd: 50000,
      waterRateVnd: 15000,
      waterOld: null,
      waterNew: null,
      ocrScanned: false,
      meterPhotoUrl: '/assets/56e1d.png',
      isLocked: false,
    },
    {
      roomCode: 'P.104',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      contractCode: 'HĐ-2025-P104',
      tenantName: 'Hoàng Văn Thái',
      tenantPhone: '0977***331',
      occupantsCount: 1,
      monthlyRentVnd: 3200000,
      fixedServiceVnd: 120000,
      electricRateVnd: 3500,
      electricOld: 320,
      electricNew: 650,
      electricAvgConsumptionKwh: 110,
      waterMode: 'fixed_per_person',
      waterPerPersonVnd: 50000,
      waterRateVnd: 15000,
      waterOld: null,
      waterNew: null,
      ocrScanned: true,
      meterPhotoUrl: '/assets/a9e42.png',
      isLocked: false,
    },
    {
      roomCode: 'P.201',
      floorNumber: 2,
      floorLabel: 'Tầng 2',
      contractCode: 'HĐ-2026-P201',
      tenantName: 'Phan Gia Đạt',
      tenantPhone: '0909***123',
      occupantsCount: 2,
      monthlyRentVnd: 3350000,
      fixedServiceVnd: 150000,
      electricRateVnd: 3500,
      electricOld: 1420,
      electricNew: null,
      electricAvgConsumptionKwh: 120,
      waterMode: 'fixed_per_person',
      waterPerPersonVnd: 50000,
      waterRateVnd: 15000,
      waterOld: null,
      waterNew: null,
      ocrScanned: false,
      meterPhotoUrl: '/assets/25cb2.png',
      isLocked: false,
    },
  ];

  const remainingRoomSpecs: Array<{
    code: string;
    floor: number;
    name: string;
    phone: string;
    occ: number;
    eOld: number;
    eUsed: number;
    wMetered?: [number, number];
  }> = [
    { code: 'P.101', floor: 1, name: 'Nguyễn Quốc Anh', phone: '0914***201', occ: 2, eOld: 510, eUsed: 120 },
    { code: 'P.103', floor: 1, name: 'Võ Thị Bích Ngọc', phone: '0932***814', occ: 2, eOld: 620, eUsed: 115 },
    { code: 'P.105', floor: 1, name: 'Huỳnh Tấn Phát', phone: '0971***550', occ: 1, eOld: 700, eUsed: 95 },
    { code: 'P.106', floor: 1, name: 'Lý Gia Hân', phone: '0909***302', occ: 1, eOld: 440, eUsed: 105 },
    { code: 'P.107', floor: 1, name: 'Trương Hoàng Long', phone: '0983***617', occ: 2, eOld: 880, eUsed: 130 },
    { code: 'P.203', floor: 2, name: 'Đỗ Ngọc Diệp', phone: '0966***195', occ: 2, eOld: 930, eUsed: 110, wMetered: [30, 44] },
    { code: 'P.204', floor: 2, name: 'Đặng Minh Khôi', phone: '0908***712', occ: 1, eOld: 310, eUsed: 90, wMetered: [22, 34] },
    { code: 'P.205', floor: 2, name: 'Phan Văn Kiệt', phone: '0918***733', occ: 2, eOld: 1120, eUsed: 125, wMetered: [60, 76] },
    { code: 'P.206', floor: 2, name: 'Mai Phương Thảo', phone: '0937***904', occ: 1, eOld: 650, eUsed: 100, wMetered: [18, 30] },
    { code: 'P.301', floor: 3, name: 'Phạm Thảo Vy', phone: '0938***419', occ: 2, eOld: 1040, eUsed: 135 },
    { code: 'P.302', floor: 3, name: 'Tạ Thị Kim Liên', phone: '0989***640', occ: 2, eOld: 780, eUsed: 120 },
    { code: 'P.303', floor: 3, name: 'Lương Thế Vinh', phone: '0911***285', occ: 2, eOld: 540, eUsed: 115 },
    { code: 'P.305', floor: 3, name: 'Nguyễn Thị Hoa', phone: '0934***888', occ: 1, eOld: 1300, eUsed: 110 },
    { code: 'P.306', floor: 3, name: 'Hồ Anh Tuấn', phone: '0979***512', occ: 2, eOld: 890, eUsed: 125 },
  ];

  for (const spec of remainingRoomSpecs) {
    meterReadings.push({
      roomCode: spec.code,
      floorNumber: spec.floor,
      floorLabel: `Tầng ${spec.floor}`,
      contractCode: `HĐ-2026-${spec.code.replace('.', '')}`,
      tenantName: spec.name,
      tenantPhone: spec.phone,
      occupantsCount: spec.occ,
      monthlyRentVnd: 3500000,
      fixedServiceVnd: 150000,
      electricRateVnd: 3500,
      electricOld: spec.eOld,
      electricNew: spec.eOld + spec.eUsed,
      electricAvgConsumptionKwh: 130,
      waterMode: spec.wMetered ? 'metered' : 'fixed_per_person',
      waterPerPersonVnd: 50000,
      waterRateVnd: 15000,
      waterOld: spec.wMetered ? spec.wMetered[0] : null,
      waterNew: spec.wMetered ? spec.wMetered[1] : null,
      ocrScanned: true,
      meterPhotoUrl: '/assets/5d031.png',
      waterPhotoUrl: spec.wMetered ? '/assets/955a8.png' : undefined,
      isLocked: false,
    });
  }

  // Featured 5 + 14 invoices summing cleanly to 84,650,000 VND
  const invoices: LandlordPeriodicInvoice[] = [
    {
      id: 'inv-202610-p102',
      invoiceCode: 'HD-202610-P102',
      billingPeriod: '10/2026',
      billingCycleLabel: '01/10/2026 – 31/10/2026',
      dueDateLabel: '25/10/2026',
      roomCode: 'P.102',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      contractCode: 'HĐ-2025-P102',
      tenantName: 'Trần Hữu Nam',
      tenantPhone: '0982***192',
      occupantsSummary: 'Ở ghép 2 người (Nguyễn Văn Bình)',
      electricOld: 1024,
      electricNew: 1166,
      electricUsedKwh: 142,
      electricCostVnd: 497000,
      electricRateVnd: 3500,
      electricMeterPhotoUrl: '/assets/5d031.png',
      waterMode: 'fixed_per_person',
      waterOccupants: 2,
      waterCostVnd: 100000,
      rentAmountVnd: 3500000,
      fixedServiceVnd: 150000,
      priorDebtVnd: 0,
      surchargeVnd: 0,
      latePenaltyVnd: 0,
      discountVnd: 0,
      totalAmountVnd: 4247000,
      paidAmountVnd: 4247000,
      status: 'pending_approval',
      summaryDetailsLines: [
        'Phòng: 3.500k + Điện: 497k',
        'Nước: 100k + Dịch vụ: 150k',
      ],
      lineItems: [
        {
          id: 'li-p102-rent',
          kind: 'rent',
          title: 'Tiền thuê phòng tháng 10',
          subtitle: 'Theo hợp đồng dài hạn',
          basisLabel: 'Tròn tháng (30 ngày)',
          unitPriceLabel: '3.500.000 đ',
          amountVnd: 3500000,
        },
        {
          id: 'li-p102-elec',
          kind: 'electric',
          title: 'Tiền điện sinh hoạt',
          subtitle: 'Công tơ DDSI101',
          basisLabel: '1024 → 1166 (142 kWh)',
          unitPriceLabel: '3.500 đ/kWh',
          amountVnd: 497000,
          ocrVerified: true,
          photoUrl: '/assets/5d031.png',
        },
        {
          id: 'li-p102-water',
          kind: 'water',
          title: 'Tiền nước sinh hoạt',
          subtitle: 'Định mức theo cư dân',
          basisLabel: 'Khoán 2 người cư trú',
          unitPriceLabel: '50.000 đ/người',
          amountVnd: 100000,
        },
        {
          id: 'li-p102-svc',
          kind: 'service',
          title: 'Dịch vụ chung & Vệ sinh',
          subtitle: 'Wifi tốc độ cao, rác thải',
          basisLabel: 'Gói trọn gói / phòng',
          unitPriceLabel: '150.000 đ/gói',
          amountVnd: 150000,
        },
      ],
      transferProof: {
        bankName: 'VIETCOMBANK',
        senderBankShort: 'Vietcombank (VCB)',
        recipientName: 'NGUYEN VAN CHU',
        recipientBank: 'MB BANK',
        transferContent: 'HD P102 Thang 10',
        transactionCode: 'FT262938810294',
        amountVnd: 4247000,
        submittedAtLabel: 'Hôm nay, 08:30',
        matchedExact: true,
      },
      reminderCount: 0,
    },
    {
      id: 'inv-202610-p104',
      invoiceCode: 'HD-202610-P104',
      billingPeriod: '10/2026',
      billingCycleLabel: '01/10/2026 – 31/10/2026',
      dueDateLabel: '25/10/2026',
      roomCode: 'P.104',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      contractCode: 'HĐ-2025-P104',
      tenantName: 'Hoàng Văn Thái',
      tenantPhone: '0977***331',
      occupantsSummary: 'Ở 1 người',
      electricOld: 810,
      electricNew: 895,
      electricUsedKwh: 85,
      electricCostVnd: 297500,
      electricRateVnd: 3500,
      electricMeterPhotoUrl: '/assets/a9e42.png',
      waterMode: 'fixed_per_person',
      waterOccupants: 1,
      waterCostVnd: 50000,
      rentAmountVnd: 3200000,
      fixedServiceVnd: 120000,
      priorDebtVnd: 0,
      surchargeVnd: 0,
      latePenaltyVnd: 0,
      discountVnd: 0,
      totalAmountVnd: 3667500,
      paidAmountVnd: 0,
      status: 'unpaid',
      summaryDetailsLines: [
        'Phòng: 3.200k + Điện: 297,5k',
        'Nước: 50k + Dịch vụ: 120k',
      ],
      lineItems: [
        {
          id: 'li-p104-rent',
          kind: 'rent',
          title: 'Tiền thuê phòng tháng 10',
          subtitle: 'Theo hợp đồng dài hạn',
          basisLabel: 'Tròn tháng (30 ngày)',
          unitPriceLabel: '3.200.000 đ',
          amountVnd: 3200000,
        },
        {
          id: 'li-p104-elec',
          kind: 'electric',
          title: 'Tiền điện sinh hoạt',
          subtitle: 'Công tơ P.104',
          basisLabel: '810 → 895 (85 kWh)',
          unitPriceLabel: '3.500 đ/kWh',
          amountVnd: 297500,
          ocrVerified: true,
          photoUrl: '/assets/a9e42.png',
        },
        {
          id: 'li-p104-water',
          kind: 'water',
          title: 'Tiền nước sinh hoạt',
          subtitle: 'Khoán 1 người',
          basisLabel: '1 người cư trú',
          unitPriceLabel: '50.000 đ/người',
          amountVnd: 50000,
        },
        {
          id: 'li-p104-svc',
          kind: 'service',
          title: 'Dịch vụ chung & Vệ sinh',
          subtitle: 'Wifi & Vệ sinh',
          basisLabel: 'Gói trọn gói',
          unitPriceLabel: '120.000 đ/gói',
          amountVnd: 120000,
        },
      ],
      reminderCount: 0,
    },
    {
      id: 'inv-202610-p202',
      invoiceCode: 'HD-202610-P202',
      billingPeriod: '10/2026',
      billingCycleLabel: '01/10/2026 – 31/10/2026',
      dueDateLabel: '25/10/2026',
      roomCode: 'P.202',
      floorNumber: 2,
      floorLabel: 'Tầng 2',
      contractCode: 'HĐ-2025-P202',
      tenantName: 'Đặng Thu Hà',
      tenantPhone: '0977***662',
      occupantsSummary: 'Hợp đồng 12T (2 người)',
      electricOld: 910,
      electricNew: 1070,
      electricUsedKwh: 160,
      electricCostVnd: 560000,
      electricRateVnd: 3500,
      electricMeterPhotoUrl: '/assets/5d031.png',
      waterMode: 'metered',
      waterOccupants: 2,
      waterOld: 45,
      waterNew: 59,
      waterUsedM3: 14,
      waterCostVnd: 210000,
      rentAmountVnd: 3800000,
      fixedServiceVnd: 150000,
      priorDebtVnd: 0,
      surchargeVnd: 0,
      latePenaltyVnd: 0,
      discountVnd: 0,
      totalAmountVnd: 4720000,
      paidAmountVnd: 2500000,
      status: 'partial',
      summaryDetailsLines: [
        'Phòng: 3.800k + Điện: 560k',
        'Nước: 210k + Dịch vụ: 150k',
      ],
      lineItems: [
        {
          id: 'li-p202-rent',
          kind: 'rent',
          title: 'Tiền thuê phòng tháng 10',
          subtitle: 'Hợp đồng 12 tháng',
          basisLabel: 'Tròn tháng',
          unitPriceLabel: '3.800.000 đ',
          amountVnd: 3800000,
        },
        {
          id: 'li-p202-elec',
          kind: 'electric',
          title: 'Tiền điện sinh hoạt',
          subtitle: 'Công tơ điện P.202',
          basisLabel: '910 → 1070 (160 kWh)',
          unitPriceLabel: '3.500 đ/kWh',
          amountVnd: 560000,
          ocrVerified: true,
          photoUrl: '/assets/5d031.png',
        },
        {
          id: 'li-p202-water',
          kind: 'water',
          title: 'Tiền nước đồng hồ',
          subtitle: 'Đồng hồ Sanwa',
          basisLabel: '45 → 59 (14 m³)',
          unitPriceLabel: '15.000 đ/m³',
          amountVnd: 210000,
        },
        {
          id: 'li-p202-svc',
          kind: 'service',
          title: 'Dịch vụ chung & Vệ sinh',
          subtitle: 'Wifi & Rác',
          basisLabel: 'Gói cố định',
          unitPriceLabel: '150.000 đ',
          amountVnd: 150000,
        },
      ],
      reminderCount: 0,
    },
    {
      id: 'inv-202610-p304',
      invoiceCode: 'HD-202610-P304',
      billingPeriod: '10/2026',
      billingCycleLabel: '01/10/2026 – 31/10/2026',
      dueDateLabel: '20/10/2026',
      roomCode: 'P.304',
      floorNumber: 3,
      floorLabel: 'Tầng 3',
      contractCode: 'HĐ-2026-P304',
      tenantName: 'Lê Hoài Phương',
      tenantPhone: '0933***889',
      occupantsSummary: '1 người cư trú',
      electricOld: 1120,
      electricNew: 1230,
      electricUsedKwh: 110,
      electricCostVnd: 385000,
      electricRateVnd: 3500,
      electricMeterPhotoUrl: '/assets/56e1d.png',
      waterMode: 'fixed_per_person',
      waterOccupants: 1,
      waterCostVnd: 50000,
      rentAmountVnd: 3365000,
      fixedServiceVnd: 0,
      priorDebtVnd: 0,
      surchargeVnd: 0,
      latePenaltyVnd: 60000,
      discountVnd: 0,
      totalAmountVnd: 3860000,
      paidAmountVnd: 0,
      status: 'overdue',
      summaryDetailsLines: [
        'Phòng & DV: 3.800.000 đ',
        'Phạt trễ 3 ngày: +60.000 đ',
      ],
      lineItems: [
        {
          id: 'li-p304-rent',
          kind: 'rent',
          title: 'Tiền phòng, điện nước & DV tháng 10',
          subtitle: 'Gói cơ bản + 110 kWh điện',
          basisLabel: 'Tròn kỳ',
          unitPriceLabel: '3.800.000 đ',
          amountVnd: 3800000,
        },
        {
          id: 'li-p304-penalty',
          kind: 'penalty',
          title: 'Phạt chậm thanh toán (3 ngày)',
          subtitle: 'Theo Điều 4 HĐĐT',
          basisLabel: '20.000 đ × 3 ngày',
          unitPriceLabel: '20.000 đ/ngày',
          amountVnd: 60000,
        },
      ],
      reminderCount: 1,
    },
    {
      id: 'inv-202610-p201',
      invoiceCode: 'HD-202610-P201',
      billingPeriod: '10/2026',
      billingCycleLabel: '01/10/2026 – 31/10/2026',
      dueDateLabel: '25/10/2026',
      roomCode: 'P.201',
      floorNumber: 2,
      floorLabel: 'Tầng 2',
      contractCode: 'HĐ-2026-P201',
      tenantName: 'Phan Gia Đạt',
      tenantPhone: '0909***123',
      occupantsSummary: '2 cư dân',
      electricOld: 1300,
      electricNew: 1420,
      electricUsedKwh: 120,
      electricCostVnd: 420000,
      electricRateVnd: 3500,
      electricMeterPhotoUrl: '/assets/25cb2.png',
      waterMode: 'fixed_per_person',
      waterOccupants: 2,
      waterCostVnd: 100000,
      rentAmountVnd: 3500000,
      fixedServiceVnd: 80000,
      priorDebtVnd: 0,
      surchargeVnd: 0,
      latePenaltyVnd: 0,
      discountVnd: 0,
      totalAmountVnd: 4100000,
      paidAmountVnd: 4100000,
      status: 'paid',
      summaryDetailsLines: [
        'Tiền phòng: 3.500.000 đ',
        'Điện nước & DV: 600.000 đ',
      ],
      lineItems: [
        {
          id: 'li-p201-rent',
          kind: 'rent',
          title: 'Tiền thuê phòng tháng 10',
          subtitle: 'Hợp đồng dài hạn',
          basisLabel: 'Tròn tháng',
          unitPriceLabel: '3.500.000 đ',
          amountVnd: 3500000,
        },
        {
          id: 'li-p201-util',
          kind: 'electric',
          title: 'Điện nước & Dịch vụ cố định',
          subtitle: '120 kWh điện + Khoán 2 người nước',
          basisLabel: '120 kWh + 2 suất',
          unitPriceLabel: '600.000 đ',
          amountVnd: 600000,
        },
      ],
      reminderCount: 0,
    },
  ];

  // Remaining 14 invoices across 4 pending_approval, 5 unpaid, 4 paid, 1 overdue
  // Total needed: 64,055,500 VND (13 * 4,500,000 + 1 * 5,555,500)
  const extraStatuses: InvoicePaymentStatus[] = [
    'pending_approval',
    'pending_approval',
    'pending_approval',
    'pending_approval',
    'unpaid',
    'unpaid',
    'unpaid',
    'unpaid',
    'unpaid',
    'paid',
    'paid',
    'paid',
    'paid',
    'overdue',
  ];

  remainingRoomSpecs.forEach((spec, idx) => {
    const status = extraStatuses[idx];
    const total = idx === 13 ? 5555500 : 4500000;
    const paid = status === 'paid' || status === 'pending_approval' ? total : 0;
    const eCost = spec.eUsed * 3500;
    const wCost = spec.wMetered ? (spec.wMetered[1] - spec.wMetered[0]) * 15000 : spec.occ * 50000;
    const svc = 150000;
    const rent = total - eCost - wCost - svc;

    invoices.push({
      id: `inv-202610-${spec.code.replace('.', '').toLowerCase()}`,
      invoiceCode: `HD-202610-${spec.code.replace('.', '')}`,
      billingPeriod: '10/2026',
      billingCycleLabel: '01/10/2026 – 31/10/2026',
      dueDateLabel: status === 'overdue' ? '20/10/2026' : '25/10/2026',
      roomCode: spec.code,
      floorNumber: spec.floor,
      floorLabel: `Tầng ${spec.floor}`,
      contractCode: `HĐ-2026-${spec.code.replace('.', '')}`,
      tenantName: spec.name,
      tenantPhone: spec.phone,
      occupantsSummary: `${spec.occ} cư dân`,
      electricOld: spec.eOld,
      electricNew: spec.eOld + spec.eUsed,
      electricUsedKwh: spec.eUsed,
      electricCostVnd: eCost,
      electricRateVnd: 3500,
      electricMeterPhotoUrl: '/assets/5d031.png',
      waterMode: spec.wMetered ? 'metered' : 'fixed_per_person',
      waterOccupants: spec.occ,
      waterOld: spec.wMetered?.[0],
      waterNew: spec.wMetered?.[1],
      waterUsedM3: spec.wMetered ? spec.wMetered[1] - spec.wMetered[0] : undefined,
      waterCostVnd: wCost,
      rentAmountVnd: rent,
      fixedServiceVnd: svc,
      priorDebtVnd: 0,
      surchargeVnd: 0,
      latePenaltyVnd: 0,
      discountVnd: 0,
      totalAmountVnd: total,
      paidAmountVnd: paid,
      status,
      summaryDetailsLines: [
        `Phòng: ${rent.toLocaleString('vi-VN')} đ`,
        `Điện nước & DV: ${(eCost + wCost + svc).toLocaleString('vi-VN')} đ`,
      ],
      lineItems: [
        {
          id: `li-${spec.code}-rent`,
          kind: 'rent',
          title: 'Tiền thuê phòng tháng 10',
          subtitle: 'Hợp đồng dài hạn',
          basisLabel: 'Tròn tháng',
          unitPriceLabel: `${rent.toLocaleString('vi-VN')} đ`,
          amountVnd: rent,
        },
        {
          id: `li-${spec.code}-util`,
          kind: 'electric',
          title: 'Điện nước & Dịch vụ',
          subtitle: `${spec.eUsed} kWh điện`,
          basisLabel: `${spec.eUsed} kWh + Nước + DV`,
          unitPriceLabel: `${(eCost + wCost + svc).toLocaleString('vi-VN')} đ`,
          amountVnd: eCost + wCost + svc,
        },
      ],
      transferProof:
        status === 'pending_approval' || status === 'paid'
          ? {
              bankName: 'VIETCOMBANK',
              senderBankShort: 'Vietcombank (VCB)',
              recipientName: 'NGUYEN VAN CHU',
              recipientBank: 'MB BANK',
              transferContent: `RENTMATE ${spec.code.replace('.', '')}`,
              transactionCode: `FT26293881${1000 + idx}`,
              amountVnd: total,
              submittedAtLabel: 'Hôm nay, 09:15',
              matchedExact: true,
            }
          : undefined,
      reminderCount: 0,
    });
  });

  // Build batch queue (19 items) calibrated to Image #2:
  // Rent & fixed service = 64,200,000; Utilities = 14,850,000; Surcharge & Debt = 5,600,000 -> Total = 84,650,000
  const batchQueue: BatchInvoiceDraftItem[] = meterReadings.map((meter, idx) => {
    const isCarryoverRoom = meter.roomCode === 'P.304';
    const eUsed =
      meter.electricNew !== null && meter.electricNew >= meter.electricOld
        ? meter.electricNew - meter.electricOld
        : 110;
    const wUsed =
      meter.waterMode === 'metered' && meter.waterNew !== null && meter.waterOld !== null
        ? Math.max(0, meter.waterNew - meter.waterOld)
        : undefined;

    const rentExact = idx < 5 ? [3500000, 3800000, 3650000, 3200000, 3350000][idx] : 3120000;
    const svcExact = idx < 5 ? [150000, 150000, 150000, 120000, 150000][idx] : 150000;

    return {
      id: `draft-202610-${meter.roomCode.replace('.', '').toLowerCase()}`,
      draftCode: `HD-202610-${meter.roomCode.replace('.', '')}`,
      roomCode: meter.roomCode,
      floorNumber: meter.floorNumber,
      floorLabel: meter.floorLabel,
      contractCode: meter.contractCode,
      tenantName: meter.tenantName,
      tenantPhone: meter.tenantPhone,
      tenantSubLabel:
        idx === 0
          ? 'Chủ HĐ • 2 cư dân'
          : idx === 1
            ? 'Hợp đồng 12T'
            : idx === 2
              ? 'Kế toán SV'
              : idx === 3
                ? '1 cư dân'
                : '2 cư dân',
      rentVnd: rentExact,
      serviceVnd: svcExact,
      electricUsedKwh: eUsed,
      electricCostVnd: eUsed * 3500,
      waterUsedM3: wUsed,
      waterCostVnd: wUsed !== undefined ? wUsed * 15000 : meter.occupantsCount * 50000,
      priorDebtAndSurchargeVnd: isCarryoverRoom ? 210000 : 0,
      surchargeReason: isCarryoverRoom ? 'Nợ kỳ trước chuyển sang' : undefined,
      totalAmountVnd:
        rentExact +
        svcExact +
        eUsed * 3500 +
        (wUsed !== undefined ? wUsed * 15000 : meter.occupantsCount * 50000) +
        (isCarryoverRoom ? 210000 : 0),
      controlStatus: isCarryoverRoom ? 'carryover' : 'eligible',
    };
  });

  // Calibrate batchQueue tail rows so initial summary matches Image #2 totals cleanly
  // Target: Rent+Svc = 64,200,000 | Utilities = 14,850,000 | Debt/Surcharge = 5,600,000
  const currentRentSvc = batchQueue.reduce((s, r) => s + r.rentVnd + r.serviceVnd, 0);
  const currentUtil = batchQueue.reduce((s, r) => s + r.electricCostVnd + r.waterCostVnd, 0);
  const currentDebt = batchQueue.reduce((s, r) => s + r.priorDebtAndSurchargeVnd, 0);
  batchQueue[18].rentVnd += 64200000 - currentRentSvc;
  batchQueue[18].electricCostVnd += 14850000 - currentUtil;
  batchQueue[18].priorDebtAndSurchargeVnd += 5600000 - currentDebt;
  batchQueue[18].totalAmountVnd =
    batchQueue[18].rentVnd +
    batchQueue[18].serviceVnd +
    batchQueue[18].electricCostVnd +
    batchQueue[18].waterCostVnd +
    batchQueue[18].priorDebtAndSurchargeVnd;

  // Put Image #2 featured 5 rooms first (P.102, P.104, P.202, P.304, P.201)
  const p102 = batchQueue[0];
  const p202 = batchQueue[1];
  const p304 = batchQueue[2];
  const p104 = batchQueue[3];
  const p201 = batchQueue[4];
  const restQueue = batchQueue.slice(5);
  const orderedBatchQueue = [p102, p104, p202, p304, p201, ...restQueue];

  return {
    propertyName: 'Nhà trọ Xanh - Cơ sở Làng Đại học',
    activeBillingPeriod: '10/2026',
    billingCycleLabel: '01/10/2026 – 31/10/2026',
    dueDateLabel: '25/10/2026',
    landlordBankAccount: {
      bankName: 'MB BANK',
      accountNumber: '0988 888 888',
      accountHolder: 'NGUYEN VAN CHU',
    },
    metersFinalized: false,
    summary: recomputeUtilitiesSummary(meterReadings, orderedBatchQueue, invoices, false),
    meterReadings,
    batchQueue: orderedBatchQueue,
    invoices,
  };
}

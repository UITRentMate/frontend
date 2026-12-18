import type {
  HandoverChecklistItem,
  LandlordContractItem,
  LandlordContractsOverview,
  LandlordContractsSummary,
} from '../types';

function createDefaultChecklist(): HandoverChecklistItem[] {
  return [
    {
      id: 'eq-1',
      order: 1,
      name: 'Điều hòa Daikin 1.5 HP (Kèm remote)',
      note: 'Kiểm tra làm lạnh tốt, remote đầy đủ pin',
      status: 'normal',
      repairCostVnd: 0,
    },
    {
      id: 'eq-2',
      order: 2,
      name: 'Gác lửng đúc & Cầu thang sắt',
      note: 'Khung chắc chắn, lan can an toàn',
      status: 'normal',
      repairCostVnd: 0,
    },
    {
      id: 'eq-3',
      order: 3,
      name: 'Cửa kính ban công & Khóa chốt',
      note: 'Cửa đóng mở êm, kính nguyên vẹn',
      status: 'normal',
      repairCostVnd: 0,
    },
    {
      id: 'eq-4',
      order: 4,
      name: 'Thiết bị nhà vệ sinh (Vòi sen, bồn cầu, lavabo)',
      note: 'Hoạt động bình thường, không rò rỉ nước',
      status: 'normal',
      repairCostVnd: 0,
    },
    {
      id: 'eq-5',
      order: 5,
      name: 'Chìa khóa phòng & Thẻ từ vân tay cổng (02 bộ)',
      note: 'Đủ 02 chìa cơ và 02 thẻ từ RFID',
      status: 'normal',
      repairCostVnd: 0,
    },
    {
      id: 'eq-6',
      order: 6,
      name: 'Tình trạng vệ sinh & Sơn tường',
      note: 'Phòng được dọn sạch sẽ cơ bản, tường không tróc',
      status: 'normal',
      repairCostVnd: 0,
    },
  ];
}

function createP104Checklist(): HandoverChecklistItem[] {
  const base = createDefaultChecklist();
  base[2] = {
    ...base[2],
    status: 'damaged',
    note: 'Ghi nhận: Nứt góc kính cửa lùa ban công, tay nắm cửa bị rơ.',
    damageSummary: 'Vết nứt kính ban công (P.104)',
    repairCostVnd: 350000,
    evidenceCount: 2,
  };
  base[4] = {
    ...base[4],
    status: 'lost',
    note: 'Ghi nhận: Khách làm mất 01 thẻ từ ra vào cổng chung.',
    damageSummary: 'Cấp lại thẻ từ an ninh cổng',
    repairCostVnd: 50000,
    regulationRef: 'Quy định số: 04/2025/QĐ-NTX',
  };
  return base;
}

function createDefaultContractDefaults(
  id: string,
  roomCode: string,
  contractCode: string,
  tenantName: string,
  depositVnd: number,
  monthlyRentVnd: number,
): Pick<
  LandlordContractItem,
  | 'electricityRateVnd'
  | 'waterRateVnd'
  | 'serviceFeesLabel'
  | 'paymentDueDayLabel'
  | 'initialElectricReading'
  | 'initialWaterReading'
  | 'electricMeterPhotoUrl'
  | 'waterMeterPhotoUrl'
  | 'includePropertyRules'
  | 'extraAgreement'
  | 'isDraft'
  | 'landlordSignerName'
  | 'signedByLandlordLabel'
  | 'signedHash'
  | 'changeLogs'
  | 'handover'
  | 'settlement'
  | 'unilateralTermination'
  | 'renewalDraft'
> {
  return {
    electricityRateVnd: 3500,
    waterRateVnd: 20000,
    serviceFeesLabel: 'Rác (30k) • Wifi (50k) • 01 Xe máy (100k)',
    paymentDueDayLabel: 'Ngày 05 hàng tháng',
    initialElectricReading: 1340,
    initialWaterReading: 82,
    electricMeterPhotoUrl: '/assets/5d031.png',
    waterMeterPhotoUrl: '/assets/955a8.png',
    includePropertyRules: true,
    extraAgreement:
      'Bên B cam kết giữ vệ sinh ban công và sảnh hành lang chung; thông báo trước 30 ngày nếu có nguyện vọng gia hạn hoặc trả phòng.',
    isDraft: false,
    landlordSignerName: 'Nguyễn Văn Chủ',
    signedByLandlordLabel: 'RentMate Digital Signed • 01/12 14:30',
    signedHash: `7f8b9c4d21e0a8b9f42c1-${id}`,
    changeLogs: [
      {
        id: `${id}-log-1`,
        timestamp: '01/12/2025 14:30',
        actor: 'Nguyễn Văn Chủ (Chủ trọ)',
        summary: `Khởi tạo & ký số hợp đồng ${contractCode} cho phòng ${roomCode}.`,
      },
      {
        id: `${id}-log-2`,
        timestamp: '01/12/2025 14:42',
        actor: `${tenantName} (Người thuê)`,
        summary: 'Xác thực CCCD gắn chip & hoàn tất đặt cọc VietQR 100%.',
      },
    ],
    handover: {
      moveOutDateLabel: '30/10/2026',
      noticeRuleLabel: 'Đã báo trước 30 ngày đúng quy định',
      electricPrevReading: 1340,
      electricNewReading: 1420,
      electricPhotoLabel: 'Ảnh chụp công tơ DDSI101 • 09:15 30/10/2026',
      electricPhotoUrl: '/assets/5d031.png',
      waterPrevReading: 82,
      waterNewReading: 88,
      waterPhotoLabel: 'Đồng hồ nước Sanwa • 09:16 30/10/2026',
      waterPhotoUrl: '/assets/955a8.png',
      checklist: createDefaultChecklist(),
      tenantConfirmed: false,
    },
    settlement: {
      settlementCode: `#STL-202610-${roomCode.replace('.', '')}`,
      cycleLabel: '01/10/2026 — 25/10/2026',
      handoverStatusLabel: 'Biên bản bàn giao đã ký',
      proRatedRentLabel: `(25/30 ngày × ${monthlyRentVnd.toLocaleString('vi-VN')} đ)`,
      proRatedRentAmountVnd: Math.round((monthlyRentVnd * 25) / 30 / 1000) * 1000,
      finalElectricLabel: 'Chỉ số: 1.420 - 1.340 = 80 kWh × 3.500 đ',
      finalElectricPhotoLabel: 'Ảnh công tơ: 1.420',
      finalElectricAmountVnd: 280000,
      finalWaterLabel: 'Chỉ số: 88 - 82 = 6 m³ × 20.000 đ',
      finalWaterPhotoLabel: 'Ảnh đồng hồ: 88 m³',
      finalWaterAmountVnd: 120000,
      fixedServiceLabel: 'Wifi tốc độ cao 50.000 đ + Vệ sinh chung 30.000 đ',
      fixedServiceAmountVnd: 80000,
      priorDebtAmountVnd: 0,
      damageItems: [],
      receiptAttached: true,
      receiptTransactionCode: 'FT263019842109',
      receiptTimestampLabel: '14:15:22 • 28/10/2026',
      receiptAmountVnd: Math.max(0, depositVnd - 1680000),
      releaseStatus: 'vacant',
      bothPartiesAgreed: false,
    },
    unilateralTermination: {
      clauseRef: 'Điều 5 HĐĐT',
      overdueDays: 18,
      liquidationInvoiceOverdueDays: 5,
      legalBasisBullets: [
        'Khách thuê vi phạm nghĩa vụ tài chính: Nợ quá hạn 18 ngày, hệ thống đã gửi thông báo đòi nợ lần 3 không phản hồi.',
        'Hóa đơn thanh lý vi phạm: Đã phát hành quá 05 ngày nhưng khách cố tình im lặng, không đối soát.',
        'Quyền hợp pháp Bên Cho Thuê: Đủ điều kiện đơn phương chấm dứt HĐ, cấn trừ cọc và thu hồi mặt bằng theo Điều 5 HĐĐT đã ký.',
      ],
      inspectionPdfName: `Bien_ban_kiem_tra_${roomCode.replace('.', '')}.pdf`,
      inspectionPdfUploaded: true,
      inspectionPdfSignerNote: 'Có ký bởi ban quản lý tòa nhà',
      roomConditionPhotos: ['/assets/5d031.png', '/assets/955a8.png'],
      contactAttemptLogs: [
        {
          id: 'log-zalo',
          channel: 'Zalo OA RentMate',
          sentAt: '12/10/2026 09:00',
          summary: 'Nhắc thanh toán lần 1 hóa đơn kỳ tháng 10 & tiền điện nước.',
          result: 'Đã xem, không phản hồi',
        },
        {
          id: 'log-sms',
          channel: 'SMS Brandname',
          sentAt: '15/10/2026 14:20',
          summary: 'Thông báo quá hạn thanh toán & cảnh báo điều khoản vi phạm Điều 5.',
          result: 'Đã gửi thành công',
        },
        {
          id: 'log-call',
          channel: 'Gọi điện thoại trực tiếp',
          sentAt: '18/10/2026 19:05',
          summary: 'Gọi 3 cuộc liên tiếp để đối soát công nợ & lịch kiểm phòng.',
          result: 'Thuê bao không nhấc máy',
        },
      ],
      contactConfirmed: true,
      landlordDeclared: false,
    },
    renewalDraft: {
      termOption: '12m',
      customEndDateIso: '2027-11-05',
      newMonthlyRentVnd: monthlyRentVnd,
      newDepositVnd: depositVnd,
      extraAgreement:
        'Chủ trọ hỗ trợ bảo dưỡng và vệ sinh máy lạnh miễn phí trước khi bước vào chu kỳ hợp đồng mới. Giữ nguyên danh sách 02 thành viên cư trú hiện tại.',
    },
  };
}

export function recomputeContractsSummary(
  contracts: LandlordContractItem[],
): LandlordContractsSummary {
  const activeContracts = contracts.filter((item) => item.status === 'active');
  const expiringSoonCount = contracts.filter((item) => item.status === 'expiring_soon').length;
  const handoverAndSettlingCount = contracts.filter(
    (item) => item.status === 'pending_handover' || item.status === 'settling_deposit',
  ).length;
  const overdueViolationCount = contracts.filter(
    (item) => item.status === 'overdue_violation',
  ).length;

  const totalDepositHeldVnd = activeContracts.reduce((sum, item) => sum + item.depositVnd, 0);

  return {
    totalActiveCount: activeContracts.length,
    totalDepositHeldVnd,
    expiringSoonCount,
    handoverAndSettlingCount,
    overdueViolationCount,
    totalContractsCount: contracts.length,
  };
}

export function createMockLandlordContractsOverview(): LandlordContractsOverview {
  const featured: LandlordContractItem[] = [
    {
      id: 'hd-202512-p102',
      contractCode: '#HD-202512-P102',
      roomCode: 'P.102',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      areaM2: 24,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: 'Ký ngày: 01/12/2025',
      subLabel: 'Đã xác thực VietQR 100%',
      tenant: {
        name: 'Trần Hữu Nam',
        gender: 'Nam',
        initials: 'HN',
        avatarUrl: '/assets/25cb2.png',
        cccdMasked: '079203******',
        cccdVerified: true,
        phone: '0982***192',
        email: 'nam.tran@student.uit.edu.vn',
        occupantsCount: 1,
        occupationTag: 'SV ĐHQG TP.HCM',
        bankAccount: {
          bankName: 'Techcombank (CN Thủ Đức)',
          accountNumber: '1903 4421 8810',
          accountHolder: 'TRAN HUU NAM',
          transferNote: 'RENTMATE STL P102',
        },
      },
      startDateIso: '2025-12-01',
      endDateIso: '2026-11-30',
      durationMonths: 12,
      progressPercent: 85,
      daysRemainingLabel: 'Còn 1 tháng 15 ngày',
      scheduleSummary: 'Đã qua 85% kỳ hạn',
      monthlyRentVnd: 3200000,
      depositVnd: 3200000,
      depositTagLabel: '(VietQR 100%)',
      debtAccumulatedVnd: 0,
      status: 'active',
      ...createDefaultContractDefaults(
        'hd-202512-p102',
        'P.102',
        '#HD-202512-P102',
        'Trần Hữu Nam',
        3200000,
        3200000,
      ),
    },
    {
      id: 'hd-202511-p202',
      contractCode: '#HD-202511-P202',
      roomCode: 'P.202',
      floorNumber: 2,
      floorLabel: 'Tầng 2',
      areaM2: 26,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: 'Kỳ hạn 12 tháng',
      subLabel: 'Đến hạn 05/11/2026',
      tenant: {
        name: 'Lê Minh Tú',
        gender: 'Nữ',
        initials: 'MT',
        avatarUrl: '/assets/0ad3e.png',
        cccdMasked: '079199******',
        cccdVerified: true,
        phone: '0912***456',
        email: 'tu.leminh@gmail.com',
        occupantsCount: 2,
        occupationTag: 'Nhân viên văn phòng',
        bankAccount: {
          bankName: 'ACB (CN Linh Trung)',
          accountNumber: '8821 9012 441',
          accountHolder: 'LE MINH TU',
          transferNote: 'RENTMATE STL P202',
        },
      },
      startDateIso: '2025-11-05',
      endDateIso: '2026-11-05',
      durationMonths: 12,
      progressPercent: 94,
      daysRemainingLabel: 'Còn 20 ngày',
      scheduleSummary: 'Còn 20 ngày • Cần xác nhận',
      scheduleAlertText: 'Cần xác nhận',
      monthlyRentVnd: 3600000,
      depositVnd: 3600000,
      depositTagLabel: 'Cọc bảo lưu',
      debtAccumulatedVnd: 0,
      status: 'expiring_soon',
      ...createDefaultContractDefaults(
        'hd-202511-p202',
        'P.202',
        '#HD-202511-P202',
        'Lê Minh Tú',
        3600000,
        3600000,
      ),
    },
    {
      id: 'hd-202510-p104',
      contractCode: '#HD-202510-P104',
      roomCode: 'P.104',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      areaM2: 22,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: 'Đã thông báo trả trước 30 ngày',
      subLabel: 'Hẹn trả đúng hạn',
      tenant: {
        name: 'Hoàng Văn Thái',
        gender: 'Nam',
        initials: 'VT',
        avatarUrl: '/assets/a9e42.png',
        cccdMasked: '075201******',
        cccdVerified: true,
        phone: '0977***331',
        email: 'thai.hoang@gmail.com',
        occupantsCount: 2,
        occupationTag: 'Kỹ sư phần mềm',
        statusTag: 'Hẹn trả đúng hạn',
        bankAccount: {
          bankName: 'MB Bank (CN Thủ Đức)',
          accountNumber: '0977 1122 331',
          accountHolder: 'HOANG VAN THAI',
          transferNote: 'RENTMATE STL P104',
        },
      },
      startDateIso: '2025-10-30',
      endDateIso: '2026-10-30',
      durationMonths: 12,
      progressPercent: 98,
      daysRemainingLabel: 'Hẹn dọn đi: 30/10/2026',
      scheduleSummary:
        'Khách đã chấp thuận quy trình kiểm tra & ký biên bản bàn giao thiết bị phòng.',
      monthlyRentVnd: 3000000,
      depositVnd: 3000000,
      depositTagLabel: 'Cọc đang giữ',
      debtAccumulatedVnd: 0,
      status: 'pending_handover',
      ...createDefaultContractDefaults(
        'hd-202510-p104',
        'P.104',
        '#HD-202510-P104',
        'Hoàng Văn Thái',
        3000000,
        3000000,
      ),
      handover: {
        moveOutDateLabel: '30/10/2026',
        noticeRuleLabel: 'Đã báo trước 30 ngày đúng quy định',
        electricPrevReading: 1340,
        electricNewReading: 1420,
        electricPhotoLabel: 'Ảnh chụp công tơ DDSI101 • 09:15 30/10/2026',
        electricPhotoUrl: '/assets/5d031.png',
        waterPrevReading: 82,
        waterNewReading: 88,
        waterPhotoLabel: 'Đồng hồ nước Sanwa • 09:16 30/10/2026',
        waterPhotoUrl: '/assets/955a8.png',
        checklist: createP104Checklist(),
        tenantConfirmed: true,
      },
    },
    {
      id: 'hd-202509-p305',
      contractCode: '#HD-202509-P305',
      roomCode: 'P.305',
      floorNumber: 3,
      floorLabel: 'Tầng 3',
      areaM2: 28,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: 'Biên bản bàn giao đã duyệt',
      subLabel: 'Đã trả đủ chìa khóa',
      tenant: {
        name: 'Nguyễn Thị Hoa',
        gender: 'Nữ',
        initials: 'TH',
        avatarUrl: '/assets/56e1d.png',
        cccdMasked: '079198******',
        cccdVerified: true,
        phone: '0934***888',
        email: 'hoa.nguyen@gmail.com',
        occupantsCount: 1,
        occupationTag: 'Đã dọn đi 25/10',
        statusTag: 'Đã trả đủ chìa khóa',
        bankAccount: {
          bankName: 'Vietcombank (Chi nhánh TP.HCM)',
          accountNumber: '1029 3847 56',
          accountHolder: 'NGUYEN THI HOA',
          transferNote: 'RENTMATE STL P305',
        },
      },
      startDateIso: '2025-10-01',
      endDateIso: '2026-10-25',
      durationMonths: 12,
      progressPercent: 100,
      daysRemainingLabel: 'Chấm dứt lưu trú',
      scheduleSummary:
        'Chỉ số điện cuối: 1.420 kWh • Nước: 88 m³ • Khấu trừ điện nước & hư hao: -2.250.000 đ',
      scheduleAlertText: 'Khấu trừ điện nước & hư hao: -2.250.000 đ',
      monthlyRentVnd: 3500000,
      depositVnd: 3500000,
      depositTagLabel: 'Số dư thực hoàn khách: 1.250.000 đ',
      debtAccumulatedVnd: 0,
      status: 'settling_deposit',
      ...createDefaultContractDefaults(
        'hd-202509-p305',
        'P.305',
        '#HD-202509-P305',
        'Nguyễn Thị Hoa',
        3500000,
        3500000,
      ),
      settlement: {
        settlementCode: '#STL-202610-P305',
        cycleLabel: '01/10/2026 — 25/10/2026',
        handoverStatusLabel: 'Biên bản bàn giao đã ký',
        proRatedRentLabel: '(Từ 01/10 đến 25/10/2026 • 25/30 ngày)',
        proRatedRentAmountVnd: 1200000,
        finalElectricLabel: 'Chỉ số: 1.420 - 1.340 = 80 kWh × 3.500 đ',
        finalElectricPhotoLabel: 'Ảnh công tơ: 1.420',
        finalElectricAmountVnd: 280000,
        finalWaterLabel: 'Chỉ số: 88 - 82 = 6 m³ × 20.000 đ',
        finalWaterPhotoLabel: 'Ảnh đồng hồ: 88 m³',
        finalWaterAmountVnd: 120000,
        fixedServiceLabel: 'Wifi tốc độ cao 50.000 đ + Vệ sinh chung 30.000 đ',
        fixedServiceAmountVnd: 80000,
        priorDebtAmountVnd: 0,
        damageItems: [
          {
            id: 'dmg-1',
            label: 'Khắc phục xước kính cửa lùa',
            amountVnd: 350000,
          },
          {
            id: 'dmg-2',
            label: 'Làm lại 01 thẻ từ ra vào bị mất',
            amountVnd: 70000,
          },
          {
            id: 'dmg-3',
            label: 'Dọn dẹp rác cồng kềnh phòng',
            amountVnd: 150000,
          },
        ],
        receiptAttached: true,
        receiptTransactionCode: 'FT263019842109',
        receiptTimestampLabel: '14:15:22 • 28/10/2026',
        receiptAmountVnd: 1250000,
        releaseStatus: 'vacant',
        bothPartiesAgreed: true,
      },
    },
    {
      id: 'hd-202508-p108',
      contractCode: '#HD-202508-P108',
      roomCode: 'P.108',
      floorNumber: 1,
      floorLabel: 'Tầng 1',
      areaM2: 24,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: 'Đã gửi thông báo lần 3',
      subLabel: 'Không phản hồi liên lạc',
      tenant: {
        name: 'Vũ Đình Trọng',
        gender: 'Nam',
        initials: 'ĐT',
        avatarUrl: '/assets/1128b.png',
        cccdMasked: '079200******',
        cccdVerified: true,
        phone: '0965***221',
        email: 'trong.vudinh@gmail.com',
        occupantsCount: 1,
        occupationTag: 'Nợ quá hạn 2 tháng',
        statusTag: 'Không phản hồi liên lạc',
        bankAccount: {
          bankName: 'VPBank (CN TP.HCM)',
          accountNumber: '2291 0041 921',
          accountHolder: 'VU DINH TRONG',
          transferNote: 'RENTMATE STL P108',
        },
      },
      startDateIso: '2025-08-01',
      endDateIso: '2026-07-31',
      durationMonths: 12,
      progressPercent: 100,
      daysRemainingLabel: 'Quá hạn thanh toán 18 ngày',
      scheduleSummary:
        'Đã phát hành hóa đơn thanh lý quá 5 ngày nhưng khách im lặng không phản hồi.',
      scheduleAlertText:
        'Đã phát hành hóa đơn thanh lý quá 5 ngày nhưng khách im lặng không phản hồi.',
      monthlyRentVnd: 3200000,
      depositVnd: 3200000,
      depositTagLabel: 'Âm cọc bảo lưu',
      debtAccumulatedVnd: 6800000,
      status: 'overdue_violation',
      ...createDefaultContractDefaults(
        'hd-202508-p108',
        'P.108',
        '#HD-202508-P108',
        'Vũ Đình Trọng',
        3200000,
        3200000,
      ),
    },
  ];

  const extraExpiring: LandlordContractItem[] = [
    { room: 'P.204', floor: 2, name: 'Đặng Minh Khôi', phone: '0908***712', rent: 3400000, days: 12 },
    { room: 'P.301', floor: 3, name: 'Phạm Thảo Vy', phone: '0938***419', rent: 3700000, days: 16 },
  ].map((entry, idx) => {
    const id = `hd-202511-${entry.room.replace('.', '').toLowerCase()}`;
    const code = `#HD-202511-${entry.room.replace('.', '')}`;
    return {
      id,
      contractCode: code,
      roomCode: entry.room,
      floorNumber: entry.floor,
      floorLabel: `Tầng ${entry.floor}`,
      areaM2: 25,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: idx === 0 ? 'Kỳ hạn 6 tháng' : 'Kỳ hạn 12 tháng',
      subLabel: 'Sắp đến hạn gia hạn',
      tenant: {
        name: entry.name,
        gender: idx === 0 ? 'Nam' : 'Nữ',
        initials: entry.name.split(' ').slice(-2).map((p) => p[0]).join(''),
        cccdMasked: '079204******',
        cccdVerified: true,
        phone: entry.phone,
        email: `tenant.${idx + 6}@uit.edu.vn`,
        occupantsCount: 1,
        occupationTag: 'SV ĐHQG TP.HCM',
        bankAccount: {
          bankName: 'VietinBank',
          accountNumber: `1088 0021 99${idx}`,
          accountHolder: entry.name.toUpperCase(),
          transferNote: `RENTMATE STL ${entry.room.replace('.', '')}`,
        },
      },
      startDateIso: '2025-11-10',
      endDateIso: '2026-11-10',
      durationMonths: idx === 0 ? 6 : 12,
      progressPercent: 93,
      daysRemainingLabel: `Còn ${entry.days} ngày`,
      scheduleSummary: `Còn ${entry.days} ngày • Chờ gia hạn`,
      scheduleAlertText: 'Cần xác nhận',
      monthlyRentVnd: entry.rent,
      depositVnd: entry.rent,
      depositTagLabel: 'Cọc bảo lưu',
      debtAccumulatedVnd: 0,
      status: 'expiring_soon',
      ...createDefaultContractDefaults(id, entry.room, code, entry.name, entry.rent, entry.rent),
    };
  });

  const activeTenants = [
    { room: 'P.101', floor: 1, name: 'Nguyễn Quốc Anh', phone: '0914***201', rent: 3600000, months: 12 },
    { room: 'P.103', floor: 1, name: 'Võ Thị Bích Ngọc', phone: '0932***814', rent: 3600000, months: 12 },
    { room: 'P.105', floor: 1, name: 'Huỳnh Tấn Phát', phone: '0971***550', rent: 3600000, months: 6 },
    { room: 'P.106', floor: 1, name: 'Lý Gia Hân', phone: '0909***302', rent: 3600000, months: 12 },
    { room: 'P.107', floor: 1, name: 'Trương Hoàng Long', phone: '0983***617', rent: 3600000, months: 12 },
    { room: 'P.201', floor: 2, name: 'Bùi Thanh Tùng', phone: '0945***882', rent: 3600000, months: 12 },
    { room: 'P.203', floor: 2, name: 'Đỗ Ngọc Diệp', phone: '0966***195', rent: 3600000, months: 6 },
    { room: 'P.205', floor: 2, name: 'Phan Văn Kiệt', phone: '0918***733', rent: 3600000, months: 12 },
    { room: 'P.206', floor: 2, name: 'Mai Phương Thảo', phone: '0937***904', rent: 3600000, months: 12 },
    { room: 'P.207', floor: 2, name: 'Ngô Bảo Châu', phone: '0975***421', rent: 3600000, months: 12 },
    { room: 'P.208', floor: 2, name: 'Dương Minh Nhật', phone: '0903***118', rent: 3600000, months: 9 },
    { room: 'P.302', floor: 3, name: 'Tạ Thị Kim Liên', phone: '0989***640', rent: 3600000, months: 12 },
    { room: 'P.303', floor: 3, name: 'Lương Thế Vinh', phone: '0911***285', rent: 3600000, months: 12 },
    { room: 'P.304', floor: 3, name: 'Lê Hoài Phương', phone: '0933***889', rent: 3800000, months: 12 },
    { room: 'P.306', floor: 3, name: 'Hồ Anh Tuấn', phone: '0979***512', rent: 3600000, months: 12 },
    { room: 'P.307', floor: 3, name: 'Đoàn Bảo Trâm', phone: '0906***977', rent: 3600000, months: 6 },
    { room: 'P.308', floor: 3, name: 'Vương Gia Huy', phone: '0981***334', rent: 3800000, months: 12 },
    { room: 'P.402', floor: 4, name: 'Châu Khánh Linh', phone: '0939***726', rent: 3600000, months: 12 },
  ];

  const extraActive: LandlordContractItem[] = activeTenants.map((entry, idx) => {
    const id = `hd-202601-${entry.room.replace('.', '').toLowerCase()}`;
    const code = `#HD-202601-${entry.room.replace('.', '')}`;
    const progress = 35 + ((idx * 7) % 45);
    return {
      id,
      contractCode: code,
      roomCode: entry.room,
      floorNumber: entry.floor,
      floorLabel: `Tầng ${entry.floor}`,
      areaM2: 25,
      propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
      signedDateLabel: 'Ký ngày: 15/01/2026',
      subLabel: 'Đã xác thực VietQR 100%',
      tenant: {
        name: entry.name,
        gender: idx % 2 === 0 ? 'Nam' : 'Nữ',
        initials: entry.name.split(' ').slice(-2).map((p) => p[0]).join(''),
        cccdMasked: '079198******',
        cccdVerified: true,
        phone: entry.phone,
        email: `cu.dan.${idx + 1}@gmail.com`,
        occupantsCount: (idx % 2) + 1,
        occupationTag: idx % 3 === 0 ? 'SV ĐHQG TP.HCM' : 'Nhân viên văn phòng',
        bankAccount: {
          bankName: 'Techcombank',
          accountNumber: `1902 8810 ${4400 + idx}`,
          accountHolder: entry.name.toUpperCase(),
          transferNote: `RENTMATE STL ${entry.room.replace('.', '')}`,
        },
      },
      startDateIso: '2026-01-15',
      endDateIso: entry.months === 6 ? '2026-07-15' : '2027-01-14',
      durationMonths: entry.months,
      progressPercent: progress,
      daysRemainingLabel: `Còn ${Math.max(2, 12 - Math.floor(progress / 10))} tháng`,
      scheduleSummary: `Đã qua ${progress}% kỳ hạn`,
      monthlyRentVnd: entry.rent,
      depositVnd: entry.rent,
      depositTagLabel: '(VietQR 100%)',
      debtAccumulatedVnd: 0,
      status: 'active',
      ...createDefaultContractDefaults(id, entry.room, code, entry.name, entry.rent, entry.rent),
    };
  });

  const contracts = [...featured, ...extraExpiring, ...extraActive];

  return {
    propertyName: 'Nhà trọ Xanh - Khu B ĐHQG TP.HCM',
    landlordName: 'Nguyễn Văn Chủ',
    landlordCccdMasked: '079085******',
    todayDateIso: '2026-10-28',
    summary: recomputeContractsSummary(contracts),
    contracts,
  };
}

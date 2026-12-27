import type { AdminKycApplication, AdminPortalOverview } from '../types';

function createBaseApplication(
  overrides: Pick<
    AdminKycApplication,
    | 'id'
    | 'kycCode'
    | 'referenceCode'
    | 'fullName'
    | 'phoneMasked'
    | 'phoneFull'
    | 'email'
    | 'propertyName'
    | 'regionId'
    | 'regionLabel'
    | 'address'
    | 'roomCount'
    | 'submittedAtLabel'
    | 'slaLabel'
    | 'isOverdue'
    | 'status'
    | 'documentTags'
  > & {
    idNumber: string;
    birthYear: string;
    dateOfBirth: string;
    gender: string;
    originPlace: string;
    residencePlace: string;
    serialNumber: string;
    bookEntryNumber: string;
    licenseKind: 'hkd' | 'authorization';
    licenseNumber: string;
    taxCode: string;
    capitalVnd: number;
    capitalWords: string;
    isMissingOwnership?: boolean;
    missingNote?: string;
    checklist?: AdminKycApplication['checklist'];
    rejectionReason?: string;
    internalNote?: string;
    trustScore?: number;
    accountHistory?: string;
  },
): AdminKycApplication {
  const shortCode = overrides.kycCode.replace('#', '');
  const idParts = overrides.idNumber;
  const upperName = overrides.fullName.toUpperCase();

  return {
    id: overrides.id,
    kycCode: overrides.kycCode,
    referenceCode: overrides.referenceCode,
    fullName: overrides.fullName,
    phoneMasked: overrides.phoneMasked,
    phoneFull: overrides.phoneFull,
    email: overrides.email,
    linkedSinceLabel: '14/03/2024',
    otpVerifiedLabel: 'OTP Viettel',
    accountHistory: overrides.accountHistory ?? 'Khách thuê tích cực (19 tháng)',
    violationCount: 0,
    trustScore: overrides.trustScore ?? 4.9,
    propertyName: overrides.propertyName,
    regionId: overrides.regionId,
    regionLabel: overrides.regionLabel,
    address: overrides.address,
    roomCount: overrides.roomCount,
    submittedAtLabel: overrides.submittedAtLabel,
    slaLabel: overrides.slaLabel,
    isOverdue: overrides.isOverdue,
    status: overrides.status,
    reviewerName: 'Nguyễn Minh Tuấn (Admin)',
    documentTags: overrides.documentTags,
    checklist: overrides.checklist ?? {
      idCardAuthentic: overrides.status === 'approved',
      identityMatchesAccount: overrides.status === 'approved',
      ownershipValid: overrides.status === 'approved',
    },
    internalNote: overrides.internalNote ?? '',
    rejectionReason: overrides.rejectionReason,
    crossChecks: [
      {
        id: `${shortCode}-name`,
        label: 'Khai báo: Họ và tên',
        value: upperName,
        badgeText: 'Khớp CCCD 100%',
        matched: true,
      },
      {
        id: `${shortCode}-cccd`,
        label: 'Khai báo: Số CCCD 12 chữ số',
        value: idParts,
        badgeText: 'Hợp lệ QLHC',
        matched: true,
      },
      {
        id: `${shortCode}-ownership`,
        label: 'Pháp lý: Giấy chứng nhận QSDĐ',
        value: overrides.isMissingOwnership
          ? 'Chưa tải đủ tài liệu'
          : `Số hồng ${overrides.serialNumber}`,
        badgeText: overrides.isMissingOwnership ? 'Cần bổ sung' : 'Khớp địa chỉ',
        matched: !overrides.isMissingOwnership,
      },
      {
        id: `${shortCode}-phone`,
        label: 'Thuê bao: Nhà mạng Viettel',
        value: `Chính chủ ${overrides.fullName}`,
        badgeText: 'Đã khớp CSDL',
        matched: true,
      },
    ],
    idCard: {
      number: idParts,
      fullName: upperName,
      dateOfBirth: overrides.dateOfBirth,
      gender: overrides.gender,
      originPlace: overrides.originPlace,
      residencePlace: overrides.residencePlace,
      issueDate: '15/04/2022',
      expiryDate: `12/08/${Number(overrides.birthYear) + 40}`,
      identifyingFeature: 'Nốt ruồi C.2cm dưới mép phải',
      issuedBy: 'Cục Cảnh sát QLHC về TTXH',
      mrzLine1: `IDVNM${idParts.slice(-9)}7<<<<<<<<<<<<<<<`,
      mrzLine2: `${overrides.birthYear.slice(-2)}08122F2804153VNM<<<<<<<<<<<8`,
      mrzLine3: `${upperName.replace(/\s+/g, '<<')}<<<<<<<<<<<<<<<<<<<<<`.slice(0, 30),
    },
    ownershipCert: {
      isMissing: Boolean(overrides.isMissingOwnership),
      missingNote: overrides.missingNote,
      serialNumber: overrides.serialNumber,
      bookEntryNumber: overrides.bookEntryNumber,
      ownerName: upperName,
      ownerBirthYear: overrides.birthYear,
      ownerIdNumber: idParts,
      ownerAddress: overrides.residencePlace,
      plotNumber: '248',
      mapSheetNumber: '14',
      address: overrides.address,
      areaM2: 260.5,
      areaWords: 'Hai trăm sáu mươi phẩy năm mét vuông',
      usageForm: 'Sử dụng riêng (260.5 m²)',
      landPurpose: 'Đất ở tại đô thị (ODT)',
      usageTerm: 'Lâu dài — Công nhận QSDĐ như giao đất có thu tiền',
      houseType: 'Nhà ở riêng lẻ / Nhà trọ 3 tầng',
      constructionAreaM2: 185,
      floorAreaM2: 555,
      floorsLabel: '03 tầng lầu',
      structure: 'Bê tông cốt thép, tường gạch',
      grade: 'Cấp III đô thị',
      issuedPlace: overrides.regionId === 'cau-giay' ? 'TP. Hà Nội' : 'Tỉnh Bình Dương / TP.HCM',
      issuedDate: '18/04/2021',
      pageCount: 2,
    },
    businessLicense: {
      documentKind: overrides.licenseKind,
      title:
        overrides.licenseKind === 'hkd'
          ? 'GIẤY CHỨNG NHẬN ĐĂNG KÝ HỘ KINH DOANH'
          : 'HỢP ĐỒNG ỦY QUYỀN QUẢN LÝ & CHO THUÊ',
      licenseNumber: overrides.licenseNumber,
      registeredDate: '15/09/2022',
      taxCode: overrides.taxCode,
      businessName:
        overrides.licenseKind === 'hkd'
          ? `HỘ KINH DOANH ${overrides.propertyName.toUpperCase()}`
          : `ỦY QUYỀN VẬN HÀNH — ${overrides.propertyName.toUpperCase()}`,
      businessAddress: overrides.address,
      businessPhone: overrides.phoneFull,
      businessEmail: overrides.email,
      industryText:
        overrides.licenseKind === 'hkd'
          ? 'Dịch vụ lưu trú ngắn hạn; Cho thuê nhà trọ, phòng trọ sinh viên'
          : 'Đại diện quản lý, ký hợp đồng thuê và thu hộ tiền phòng định kỳ',
      industryCodes:
        overrides.licenseKind === 'hkd'
          ? '5510 (Lưu trú ngắn ngày), 6810 (Kinh doanh bất động sản, nhà cho thuê)'
          : 'Công chứng VP số 14 • Hiệu lực đến 15/09/2028',
      capitalVnd: overrides.capitalVnd,
      capitalWords: overrides.capitalWords,
      representativeName: upperName,
      representativeBirthYear: overrides.birthYear,
      representativeIdNumber: idParts,
      representativeIssueDate: '15/04/2022',
      representativeIssuedBy: 'Cục CS QLHC về TTXH',
      issuingAuthority:
        overrides.licenseKind === 'hkd'
          ? 'Phòng Tài chính – Kế hoạch địa phương'
          : 'Văn phòng Công chứng khu vực',
    },
    reviewHistory: [
      {
        id: `${shortCode}-hist-1`,
        timeLabel: overrides.submittedAtLabel,
        actorName: overrides.fullName,
        summary: 'Nộp bộ hồ sơ xác thực danh tính & quyền quản lý nhà trọ.',
      },
      {
        id: `${shortCode}-hist-2`,
        timeLabel: 'Tự động • Sau 2 phút',
        actorName: 'Hệ thống RentMate',
        summary: overrides.isMissingOwnership
          ? 'Cảnh báo tự động: Chưa phát hiện tệp Sổ hồng / Giấy ủy quyền.'
          : 'Đối chiếu OCR CCCD & số điện thoại OTP hoàn tất.',
      },
    ],
  };
}

export function createMockAdminPortalOverview(): AdminPortalOverview {
  const kycApplications: AdminKycApplication[] = [
    createBaseApplication({
      id: 'kyc-8492',
      kycCode: '#KYC-8492',
      referenceCode: 'RM-VERIFY-8492-HCM',
      fullName: 'Trần Thị Mai',
      phoneMasked: '0982 ••• 412',
      phoneFull: '0982 345 412',
      email: 'mai.tran1988@gmail.com',
      propertyName: 'Nhà trọ Mai Khôi',
      regionId: 'thu-duc',
      regionLabel: 'TP. Thủ Đức (Khu ĐHQG)',
      address: 'Số 18, Đường 12, KTX Khu B ĐHQG, TP. Dĩ An, Bình Dương',
      roomCount: 18,
      submittedAtLabel: '13/10/2026 • 14:32',
      slaLabel: 'Hạn SLA: 18h',
      isOverdue: false,
      status: 'pending',
      idNumber: '079198004512',
      birthYear: '1988',
      dateOfBirth: '12/08/1988',
      gender: 'Nữ',
      originPlace: 'Bình An, Dĩ An, Bình Dương',
      residencePlace: '18/4 Đường 12, P. Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh',
      serialNumber: 'CS-883921',
      bookEntryNumber: 'CH01482',
      licenseKind: 'hkd',
      licenseNumber: '37A-8019245',
      taxCode: '3702981452',
      capitalVnd: 850000000,
      capitalWords: 'Tám trăm năm mươi triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (2 mặt)', tone: 'brand' },
        { label: 'Sổ hồng (2 trang)', tone: 'eco' },
        { label: 'GPKD HKD', tone: 'neutral' },
      ],
      checklist: {
        idCardAuthentic: true,
        identityMatchesAccount: true,
        ownershipValid: false,
      },
    }),
    createBaseApplication({
      id: 'kyc-8491',
      kycCode: '#KYC-8491',
      referenceCode: 'RM-VERIFY-8491-HN',
      fullName: 'Lê Hoàng Phong',
      phoneMasked: '0912 ••• 884',
      phoneFull: '0912 664 884',
      email: 'phong.le1985@gmail.com',
      propertyName: 'KTX Dịch Vọng',
      regionId: 'cau-giay',
      regionLabel: 'Cầu Giấy (ĐHQGHN)',
      address: 'Ngõ 45 Trần Thái Tông, Q. Cầu Giấy, Hà Nội',
      roomCount: 24,
      submittedAtLabel: '13/10/2026 • 11:15',
      slaLabel: 'Hạn SLA: 21h',
      isOverdue: false,
      status: 'pending',
      idNumber: '001085012934',
      birthYear: '1985',
      dateOfBirth: '22/03/1985',
      gender: 'Nam',
      originPlace: 'Dịch Vọng, Cầu Giấy, Hà Nội',
      residencePlace: '45/12 Trần Thái Tông, P. Dịch Vọng, Q. Cầu Giấy, Hà Nội',
      serialNumber: 'BN-441028',
      bookEntryNumber: 'CH00891',
      licenseKind: 'authorization',
      licenseNumber: 'UQ-2026-0912',
      taxCode: '0109283746',
      capitalVnd: 1200000000,
      capitalWords: 'Một tỷ hai trăm triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (2 mặt)', tone: 'brand' },
        { label: 'HĐ Ủy quyền (1)', tone: 'neutral' },
      ],
    }),
    createBaseApplication({
      id: 'kyc-8490',
      kycCode: '#KYC-8490',
      referenceCode: 'RM-VERIFY-8490-HCM',
      fullName: 'Vũ Thị Mai Hương',
      phoneMasked: '0983 ••• 451',
      phoneFull: '0983 204 451',
      email: 'huong.vu1990@gmail.com',
      propertyName: 'Homestay SV Bách Khoa',
      regionId: 'q10',
      regionLabel: 'Quận 10 (ĐH Bách Khoa)',
      address: '268 Lý Thường Kiệt, P.14, Q.10, TP.HCM',
      roomCount: 16,
      submittedAtLabel: '12/10/2026 • 18:40',
      slaLabel: 'Hạn SLA: 4h',
      isOverdue: false,
      status: 'pending',
      idNumber: '079190007721',
      birthYear: '1990',
      dateOfBirth: '04/11/1990',
      gender: 'Nữ',
      originPlace: 'Phường 14, Quận 10, TP.HCM',
      residencePlace: '268/14 Lý Thường Kiệt, P.14, Q.10, TP.HCM',
      serialNumber: 'CS-772104',
      bookEntryNumber: 'CH02119',
      licenseKind: 'hkd',
      licenseNumber: '41J-8015221',
      taxCode: '0316549821',
      capitalVnd: 600000000,
      capitalWords: 'Sáu trăm triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (2 mặt)', tone: 'brand' },
        { label: 'Sổ hồng (2 trang)', tone: 'eco' },
      ],
    }),
    createBaseApplication({
      id: 'kyc-8488',
      kycCode: '#KYC-8488',
      referenceCode: 'RM-VERIFY-8488-HCM',
      fullName: 'Trần Đình Khang',
      phoneMasked: '0903 ••• 762',
      phoneFull: '0903 881 762',
      email: 'khang.tran1982@gmail.com',
      propertyName: 'Nhà trọ 36 ĐHQG',
      regionId: 'thu-duc',
      regionLabel: 'TP. Thủ Đức (Khu ĐHQG)',
      address: '36 Đường số 8, P. Linh Trung, TP. Thủ Đức, TP.HCM',
      roomCount: 32,
      submittedAtLabel: '12/10/2026 • 15:20',
      slaLabel: 'Hạn SLA: 1h',
      isOverdue: false,
      status: 'pending',
      idNumber: '079082003618',
      birthYear: '1982',
      dateOfBirth: '19/06/1982',
      gender: 'Nam',
      originPlace: 'Linh Trung, Thủ Đức, TP.HCM',
      residencePlace: '36 Đường số 8, P. Linh Trung, TP. Thủ Đức, TP.HCM',
      serialNumber: 'CS-661209',
      bookEntryNumber: 'CH03014',
      licenseKind: 'hkd',
      licenseNumber: '41T-8036100',
      taxCode: '0314209811',
      capitalVnd: 1500000000,
      capitalWords: 'Một tỷ năm trăm triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (2 mặt)', tone: 'brand' },
        { label: 'GPKD Nhà trọ', tone: 'neutral' },
      ],
    }),
    createBaseApplication({
      id: 'kyc-8479',
      kycCode: '#KYC-8479',
      referenceCode: 'RM-VERIFY-8479-HCM',
      fullName: 'Nguyễn Văn Đạt',
      phoneMasked: '0977 ••• 203',
      phoneFull: '0977 502 203',
      email: 'dat.nguyen1992@gmail.com',
      propertyName: 'Căn hộ mini Tân Hưng',
      regionId: 'q7',
      regionLabel: 'Quận 7 (RMIT – TĐT)',
      address: '112 Đường số 15, P. Tân Hưng, Q.7, TP.HCM',
      roomCount: 8,
      submittedAtLabel: '11/10/2026 • 09:10',
      slaLabel: 'Quá hạn SLA 6h',
      isOverdue: true,
      status: 'needs_supplement',
      idNumber: '079092008812',
      birthYear: '1992',
      dateOfBirth: '09/02/1992',
      gender: 'Nam',
      originPlace: 'Tân Hưng, Quận 7, TP.HCM',
      residencePlace: '112 Đường số 15, P. Tân Hưng, Q.7, TP.HCM',
      serialNumber: 'Chưa nộp',
      bookEntryNumber: '—',
      isMissingOwnership: true,
      missingNote:
        'Ứng viên chưa tải lên Sổ hồng hoặc Hợp đồng ủy quyền hợp lệ. Cần gửi yêu cầu bổ sung trước khi nâng cấp tài khoản.',
      licenseKind: 'hkd',
      licenseNumber: '41Q-8009124',
      taxCode: '0318874123',
      capitalVnd: 400000000,
      capitalWords: 'Bốn trăm triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (2 mặt)', tone: 'brand' },
        { label: 'Thiếu Sổ hồng', tone: 'danger' },
      ],
      trustScore: 4.4,
      accountHistory: 'Tài khoản mới (6 tháng)',
    }),
    createBaseApplication({
      id: 'kyc-8472',
      kycCode: '#KYC-8472',
      referenceCode: 'RM-VERIFY-8472-HCM',
      fullName: 'Phạm Minh Châu',
      phoneMasked: '0909 ••• 615',
      phoneFull: '0909 412 615',
      email: 'chau.pham1987@gmail.com',
      propertyName: 'Nhà trọ Phú Mỹ Hưng',
      regionId: 'q7',
      regionLabel: 'Quận 7 (RMIT – TĐT)',
      address: '42 Nguyễn Hữu Thọ, P. Tân Phong, Q.7, TP.HCM',
      roomCount: 14,
      submittedAtLabel: '10/10/2026 • 10:05',
      slaLabel: 'Đã hoàn tất trong 42 phút',
      isOverdue: false,
      status: 'approved',
      idNumber: '079187006541',
      birthYear: '1987',
      dateOfBirth: '17/05/1987',
      gender: 'Nữ',
      originPlace: 'Tân Phong, Quận 7, TP.HCM',
      residencePlace: '42 Nguyễn Hữu Thọ, P. Tân Phong, Q.7, TP.HCM',
      serialNumber: 'CS-910234',
      bookEntryNumber: 'CH05102',
      licenseKind: 'hkd',
      licenseNumber: '41Q-8011188',
      taxCode: '0315112098',
      capitalVnd: 950000000,
      capitalWords: 'Chín trăm năm mươi triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (2 mặt)', tone: 'brand' },
        { label: 'Sổ hồng (2 trang)', tone: 'eco' },
        { label: 'GPKD HKD', tone: 'neutral' },
      ],
      internalNote: 'Đã đối soát hoàn chỉnh bản scan và thông tin chủ sở hữu.',
      trustScore: 5.0,
    }),
    createBaseApplication({
      id: 'kyc-8465',
      kycCode: '#KYC-8465',
      referenceCode: 'RM-VERIFY-8465-HN',
      fullName: 'Đỗ Quốc Việt',
      phoneMasked: '0966 ••• 318',
      phoneFull: '0966 190 318',
      email: 'viet.do1994@gmail.com',
      propertyName: 'Phòng trọ Xuân Thủy',
      regionId: 'cau-giay',
      regionLabel: 'Cầu Giấy (ĐHQGHN)',
      address: '128 Xuân Thủy, Q. Cầu Giấy, Hà Nội',
      roomCount: 10,
      submittedAtLabel: '09/10/2026 • 16:45',
      slaLabel: 'Đã xử lý',
      isOverdue: false,
      status: 'rejected',
      idNumber: '001094009871',
      birthYear: '1994',
      dateOfBirth: '30/09/1994',
      gender: 'Nam',
      originPlace: 'Cầu Giấy, Hà Nội',
      residencePlace: '128 Xuân Thủy, Q. Cầu Giấy, Hà Nội',
      serialNumber: 'BN-129044',
      bookEntryNumber: 'CH00412',
      licenseKind: 'authorization',
      licenseNumber: 'UQ-2026-0411',
      taxCode: '0108112299',
      capitalVnd: 320000000,
      capitalWords: 'Ba trăm hai mươi triệu đồng chẵn',
      documentTags: [
        { label: 'CCCD (mờ góc)', tone: 'danger' },
        { label: 'HĐ Ủy quyền', tone: 'neutral' },
      ],
      rejectionReason:
        'Ảnh CCCD mặt sau bị cắt mất dải MRZ và thông tin ngày cấp không trùng khớp.',
      internalNote: 'Đã thông báo qua email để ứng viên nộp lại hồ sơ mới.',
      trustScore: 3.9,
    }),
  ];

  return {
    lastSyncedLabel: 'Vừa cập nhật',
    kpis: {
      totalUsers: 42850,
      tenantUsers: 36200,
      landlordUsers: 6650,
      userGrowthPercent: 8.4,
      totalRooms: 18420,
      propertyClusters: 1280,
      occupancyRate: 88.5,
      monthlyTransactions: 418,
      newContractsCount: 189,
      safetyCasesCount: 36,
      urgentCasesCount: 3,
      resolutionRatePercent: 91.6,
      avgProcessingMinutes: 38,
      approvalRatePercent: 91.4,
      urgentDisputesCount: 3,
    },
    trendsByRange: {
      '7d': [
        { dateLabel: '07/10', tenants: 420, verifiedLandlords: 118 },
        { dateLabel: '08/10', tenants: 465, verifiedLandlords: 126 },
        { dateLabel: '09/10', tenants: 510, verifiedLandlords: 141 },
        { dateLabel: '10/10', tenants: 492, verifiedLandlords: 152 },
        { dateLabel: '11/10', tenants: 560, verifiedLandlords: 168 },
        { dateLabel: '12/10', tenants: 618, verifiedLandlords: 184 },
        { dateLabel: '13/10', tenants: 654, verifiedLandlords: 196 },
      ],
      '30d': [
        { dateLabel: '01/10', tenants: 240, verifiedLandlords: 95 },
        { dateLabel: '08/10', tenants: 380, verifiedLandlords: 155 },
        { dateLabel: '15/10', tenants: 540, verifiedLandlords: 245 },
        { dateLabel: '22/10', tenants: 690, verifiedLandlords: 335 },
        { dateLabel: '30/10', tenants: 810, verifiedLandlords: 420 },
      ],
      month: [
        { dateLabel: 'Tuần 1', tenants: 1120, verifiedLandlords: 310 },
        { dateLabel: 'Tuần 2', tenants: 1480, verifiedLandlords: 435 },
        { dateLabel: 'Tuần 3', tenants: 1790, verifiedLandlords: 520 },
        { dateLabel: 'Tuần 4', tenants: 2150, verifiedLandlords: 640 },
      ],
    },
    regionOccupancy: [
      {
        regionId: 'q10',
        regionLabel: 'Quận 10',
        universityCluster: 'ĐH Bách Khoa – Y Dược',
        occupancyPercent: 94,
        totalRooms: 4820,
        growthPercent: 6.2,
        trendFactor: 0.28,
      },
      {
        regionId: 'thu-duc',
        regionLabel: 'TP. Thủ Đức',
        universityCluster: 'Khu ĐHQG',
        occupancyPercent: 92,
        totalRooms: 5640,
        growthPercent: 9.8,
        trendFactor: 0.34,
      },
      {
        regionId: 'q7',
        regionLabel: 'Quận 7',
        universityCluster: 'Cụm RMIT – Tôn Đức Thắng',
        occupancyPercent: 89,
        totalRooms: 3890,
        growthPercent: 5.1,
        trendFactor: 0.2,
      },
      {
        regionId: 'cau-giay',
        regionLabel: 'Cầu Giấy',
        universityCluster: 'Cụm Sư Phạm – ĐHQGHN',
        occupancyPercent: 88,
        totalRooms: 4070,
        growthPercent: 4.5,
        trendFactor: 0.18,
      },
    ],
    safetyBreakdown: [
      {
        id: 'contract-deposit',
        label: 'Hợp đồng & Cọc tiền',
        count: 20,
        percent: 55,
        colorHex: '#F59E0B',
      },
      {
        id: 'fraud',
        label: 'Gian lận / Mạo danh',
        count: 9,
        percent: 25,
        colorHex: '#EF4444',
      },
      {
        id: 'property-damage',
        label: 'Hư hại cơ sở vật chất',
        count: 7,
        percent: 20,
        colorHex: '#1B2CC1',
      },
    ],
    auditLogs: [
      {
        id: 'log-1',
        timeLabel: '14:32 Hôm nay',
        actorCode: 'SA',
        actorName: 'Admin Tuấn',
        actionTitle: 'Khóa tài khoản vi phạm',
        actionDetail: 'Đăng tin ảo thu cọc',
        targetLabel: 'UID #84912 (Lê V. Nam)',
        status: 'danger',
        statusLabel: 'Đã khóa',
      },
      {
        id: 'log-2',
        timeLabel: '13:48 Hôm nay',
        actorCode: 'MOD',
        actorName: 'Duyệt viên 04',
        actionTitle: 'Duyệt KYC Chủ trọ',
        actionDetail: 'CCCD & Sổ hồng CS-910234',
        targetLabel: 'Phạm Minh Châu (Quận 7)',
        status: 'success',
        statusLabel: 'Thành công',
      },
      {
        id: 'log-3',
        timeLabel: '11:15 Hôm nay',
        actorCode: 'BOT',
        actorName: 'Hệ thống kiểm soát',
        actionTitle: 'Đóng băng quỹ cọc',
        actionDetail: 'Khiếu nại phòng không đúng ảnh',
        targetLabel: '#HD-2026-891 (P.302, Q10)',
        status: 'warning',
        statusLabel: 'Cần rà soát',
      },
      {
        id: 'log-4',
        timeLabel: '09:05 Hôm nay',
        actorCode: 'SA',
        actorName: 'Admin Tuấn',
        actionTitle: 'Cấp quyền Quản trị viên',
        actionDetail: 'Bổ sung trực ban ca ngày',
        targetLabel: 'Hoàng Quốc Huy (Cầu Giấy)',
        status: 'success',
        statusLabel: 'Thành công',
      },
    ],
    kycApplications,
  };
}

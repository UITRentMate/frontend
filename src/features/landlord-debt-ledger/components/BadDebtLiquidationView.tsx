import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileText,
  Gavel,
  Printer,
  Scale,
  ShieldCheck,
  Upload,
} from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import { MAX_EVIDENCE_PHOTOS_REQUIRED } from '../constants';
import type { BadDebtLiquidationViewProps } from '../types';
import {
  calculateLiquidationSettlement,
  formatVnd,
  readFileAsDataUrl,
  validateLiquidationExecution,
} from '../utils/helpers';

export const BadDebtLiquidationView: React.FC<BadDebtLiquidationViewProps> = ({
  record,
  isPending,
  localError,
  onClearError,
  onBackToDashboard,
  onUpdateEvidencePhoto,
  onConfirmLiquidation,
}) => {
  const liquidationCase = record.liquidationCase;
  const [confirmedNotice, setConfirmedNotice] = useState(
    Boolean(liquidationCase?.isExecuted),
  );
  const [confirmedLiability, setConfirmedLiability] = useState(
    Boolean(liquidationCase?.isExecuted),
  );
  const [showPdfPreviewModal, setShowPdfPreviewModal] = useState(false);
  const [validationError, setValidationError] = useState('');

  if (!liquidationCase) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-border-subtle bg-white p-6 text-center space-y-3">
          <p className="font-heading text-base font-bold text-text-primary">
            Hồ sơ này chưa đủ điều kiện đơn phương thanh lý
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onBackToDashboard}>
            Quay lại Sổ công nợ
          </Button>
        </div>
      </div>
    );
  }

  const settlement = calculateLiquidationSettlement(record, liquidationCase);
  const isReadyToExecute =
    !liquidationCase.isExecuted &&
    confirmedNotice &&
    confirmedLiability &&
    liquidationCase.evidencePhotos.length >= MAX_EVIDENCE_PHOTOS_REQUIRED;

  const handlePhotoUpload = async (
    evidenceId: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onClearError();
      setValidationError('');
      onUpdateEvidencePhoto({
        recordId: record.id,
        evidenceId,
        fileName: file.name,
        imageUrl: dataUrl,
      });
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Không thể đọc ảnh hiện trường.');
    }
  };

  const handleExecuteLiquidation = () => {
    onClearError();
    const payload = {
      recordId: record.id,
      confirmedNotice,
      confirmedLiability,
    };
    const error = validateLiquidationExecution(payload, liquidationCase);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError('');
    onConfirmLiquidation(payload);
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs print:hidden">
        <div className="flex flex-wrap items-center gap-1.5 text-text-muted">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Sổ công nợ
          </button>
          <span>/</span>
          <span>Đơn phương thanh lý</span>
          <span>/</span>
          <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-600">
            {record.contractCode}
          </span>
        </div>
        <span className="font-mono text-text-muted">
          Mã tra cứu: <strong className="text-text-primary">{liquidationCase.lookupCode}</strong>
        </span>
      </div>

      {/* Alert Header Banner */}
      <header className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/75 p-4 shadow-soft-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <Gavel className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-heading text-lg font-bold text-text-primary">
              Hồ Sơ Đơn Phương Thanh Lý Hợp Đồng &amp; Thu Hồi Phòng {record.roomCode}
            </h1>
            <p className="mt-0.5 text-xs text-text-secondary">
              Quy trình giải phóng mặt bằng &amp; cấn trừ tiền cọc theo Khoản 3 Điều 8 hợp đồng thuê
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-bold text-rose-700 whitespace-nowrap sm:self-center">
          <span className="h-2 w-2 rounded-full bg-rose-600" aria-hidden="true" />
          {liquidationCase.isExecuted
            ? 'ĐÃ THANH LÝ & MỞ TRỐNG'
            : `NỢ XẤU CẤP 3 • QUÁ HẠN ${record.overdueDays} NGÀY`}
        </span>
      </header>

      {(validationError || localError) && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 print:hidden"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError || localError}</span>
        </div>
      )}

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Contract Details + Settlement Deduction Table */}
        <div className="space-y-5 lg:col-span-7">
          {/* Tenant & Legal Basis */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wide text-brand-600">
                <FileText className="h-4 w-4" aria-hidden="true" />
                Thông tin khách thuê &amp; Hợp đồng liên kết
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 whitespace-nowrap">
                Quá 05 ngày cảnh báo (Không phản hồi)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-text-muted">Bên thuê (Chủ hợp đồng):</p>
                <p className="mt-0.5 font-heading text-sm font-bold text-text-primary">
                  {record.tenantName}{' '}
                  <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-text-secondary">
                    Cá nhân
                  </span>
                </p>
                <p className="mt-1 text-text-secondary">
                  CCCD: <strong className="text-text-primary">{liquidationCase.tenantIdNumberMasked}</strong> •
                  SĐT: <strong className="text-text-primary">{record.tenantPhone}</strong>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-text-muted">Mặt bằng &amp; Thời hạn hợp đồng:</p>
                <p className="mt-0.5 font-heading text-sm font-bold text-brand-600">
                  Phòng {record.roomCode} ({record.floorLabel}) • {record.contractCode}
                </p>
                <p className="mt-1 text-text-secondary">
                  Thời hạn: {liquidationCase.contractTermLabel}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-brand-100 bg-brand-50/55 p-3.5 text-xs leading-relaxed text-text-secondary">
              <strong className="text-brand-600">Căn cứ pháp lý: </strong>
              {liquidationCase.legalBasis}
            </div>
          </section>

          {/* Settlement Table */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wide text-text-primary">
                <Scale className="h-4 w-4 text-brand-500" aria-hidden="true" />
                Bảng quyết toán cấn trừ và dư nợ tồn động
              </h2>
              <span className="text-[11px] font-medium text-text-muted">Đơn vị: VNĐ</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
                <div>
                  <p className="font-semibold text-text-primary">Tiền cọc bảo đảm đang lưu giữ</p>
                  <p className="text-[11px] text-text-muted">
                    Giữ từ ngày ký hợp đồng • Đã khóa trong ví cọc
                  </p>
                </div>
                <span className="whitespace-nowrap font-heading text-sm font-bold tabular-nums text-emerald-700">
                  +{formatVnd(settlement.depositHeldVnd)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-border-subtle/70 px-4 py-2.5">
                <div>
                  <p className="font-semibold text-text-primary">
                    Nợ gốc hóa đơn kỳ {record.billingPeriod} (Mã: {record.invoiceCode})
                  </p>
                  <p className="text-[11px] text-text-muted">{record.noteSummary}</p>
                </div>
                <span className="whitespace-nowrap font-bold tabular-nums text-rose-600">
                  -{formatVnd(settlement.principalDebtVnd)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-border-subtle/70 px-4 py-2.5">
                <div>
                  <p className="font-semibold text-text-primary">Phạt trễ hạn tích lũy</p>
                  <p className="text-[11px] text-text-muted">
                    {record.overdueDays} ngày ×{' '}
                    {record.dailyPenaltyRateVnd.toLocaleString('vi-VN')} đ/ngày
                  </p>
                </div>
                <span className="whitespace-nowrap font-bold tabular-nums text-rose-600">
                  -{formatVnd(settlement.latePenaltyVnd)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-text-primary">
                    Chi phí vệ sinh &amp; khử khuẩn mặt bằng phòng {record.roomCode}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-text-muted">
                    Định mức tiêu chuẩn
                  </span>
                </div>
                <span className="whitespace-nowrap font-bold tabular-nums text-rose-600">
                  -{formatVnd(settlement.cleaningFeeVnd)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50/75 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-700">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dư nợ xấu tồn động (sau khi cấn trừ hết 100% tiền cọc):</span>
              </div>
              <div className="text-right">
                <p className="whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-rose-700">
                  {settlement.netBalanceVnd < 0
                    ? `-${formatVnd(settlement.outstandingBadDebtVnd)}`
                    : formatVnd(settlement.remainingDepositVnd)}
                </p>
                <p className="text-[11px] text-rose-700/80">
                  Khấu trừ tiền cọc: {formatVnd(settlement.remainingDepositVnd)} còn lại
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Evidence + Landlord Declaration */}
        <aside className="space-y-5 lg:col-span-5">
          {/* Evidence Gallery */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-text-primary">
                <Camera className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Hồ sơ kiểm tra phòng &amp; Bằng chứng
              </h2>
              <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 whitespace-nowrap">
                {liquidationCase.evidencePhotos.length}/{MAX_EVIDENCE_PHOTOS_REQUIRED} Ảnh bắt buộc
              </span>
            </div>

            <p className="text-xs text-text-muted">
              Bắt buộc lưu trữ ảnh chụp hiện trường để bảo đảm tính minh bạch, phòng ngừa tranh
              chấp khiếu nại.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {liquidationCase.evidencePhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-xl border border-border-subtle bg-slate-50"
                >
                  <div className="relative h-28 w-full bg-slate-200">
                    <img
                      src={photo.imageUrl}
                      alt={photo.fileName}
                      className="h-full w-full object-cover"
                    />
                    {!liquidationCase.isExecuted && (
                      <label className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-[10px] font-semibold text-text-primary shadow-soft-xs hover:bg-brand-50 cursor-pointer print:hidden">
                        <Upload className="h-3 w-3 text-brand-500" aria-hidden="true" />
                        Đổi ảnh
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => void handlePhotoUpload(photo.id, e)}
                        />
                      </label>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-text-primary">{photo.fileName}</p>
                      <p className="truncate text-[11px] text-text-muted">{photo.caption}</p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-slate-50/75 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[10px] font-bold text-rose-600 border border-rose-200">
                  PDF
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-text-primary">
                    {liquidationCase.inspectionPdfName}
                  </p>
                  <p className="truncate text-[11px] text-text-muted">
                    {liquidationCase.inspectionPdfMeta}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPdfPreviewModal(true)}
                className="whitespace-nowrap print:hidden"
              >
                Xem lại
              </Button>
            </div>
          </section>

          {/* Landlord Legal Commitments & Execute */}
          <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm space-y-4">
            <h2 className="inline-flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wide text-text-primary">
              <ShieldCheck className="h-4 w-4 text-brand-500" aria-hidden="true" />
              Cam kết chủ trọ &amp; Lệnh thực thi
            </h2>

            <div className="space-y-3 text-xs text-text-secondary">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedNotice}
                  disabled={liquidationCase.isExecuted}
                  onChange={(e) => setConfirmedNotice(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
                />
                <span>
                  Tôi cam đoan đã thông báo thanh lý qua SMS, Cuộc gọi và Zalo nhưng khách thuê{' '}
                  <strong className="text-text-primary">không phản hồi sau 05 ngày</strong>.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedLiability}
                  disabled={liquidationCase.isExecuted}
                  onChange={(e) => setConfirmedLiability(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
                />
                <span>
                  Tôi chịu toàn bộ trách nhiệm dân sự đối với độ xác thực của hình ảnh hiện trường
                  và số liệu quyết toán dư nợ.
                </span>
              </label>
            </div>

            {liquidationCase.isExecuted ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-3 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Hợp đồng {record.contractCode} đã được đơn phương thanh lý &amp; mở trống phòng
              </div>
            ) : (
              <button
                type="button"
                disabled={!isReadyToExecute || isPending}
                onClick={handleExecuteLiquidation}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-soft-sm transition hover:bg-rose-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 print:hidden"
              >
                <Gavel className="h-4 w-4" aria-hidden="true" />
                {isPending
                  ? 'Đang xử lý lệnh thanh lý...'
                  : `Xác nhận đơn phương thanh lý & mở trống phòng ${record.roomCode}`}
              </button>
            )}
          </section>
        </aside>
      </div>

      {/* Bottom Action Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-white px-5 py-3 shadow-soft-xs print:hidden">
        <span className="text-xs text-text-muted">
          Hồ sơ quyết toán lưu vết tự động trong sổ cái công nợ kỳ {record.billingPeriod}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="whitespace-nowrap"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            In biên bản bàn giao
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onBackToDashboard}>
            Hủy bỏ &amp; Quay lại
          </Button>
        </div>
      </footer>

      {/* Shared Modal Reuse for PDF Preview */}
      <Modal
        isOpen={showPdfPreviewModal}
        onClose={() => setShowPdfPreviewModal(false)}
        title={liquidationCase.inspectionPdfName}
        description={liquidationCase.inspectionPdfMeta}
        size="lg"
        footer={
          <Button type="button" variant="primary" size="sm" onClick={() => setShowPdfPreviewModal(false)}>
            Đóng xem trước
          </Button>
        }
      >
        <div className="space-y-3 rounded-xl border border-border-subtle bg-slate-50 p-4 text-xs leading-relaxed text-text-secondary">
          <p className="font-heading text-sm font-bold text-text-primary">
            BIÊN BẢN KIỂM TRA HIỆN TRƯỜNG &amp; NIÊM PHONG PHÒNG {record.roomCode}
          </p>
          <p>
            Hợp đồng liên kết: <strong>{record.contractCode}</strong> • Chủ hợp đồng:{' '}
            <strong>{record.tenantName}</strong> ({liquidationCase.tenantIdNumberMasked})
          </p>
          <p>
            Ghi nhận thực tế: Đã tiến hành kiểm tra mặt bằng phòng {record.roomCode} với sự chứng
            kiến của Tổ trưởng khu phố 4 sau khi quá 05 ngày cảnh báo thanh toán không phản hồi.
          </p>
          <p>
            Tổng nợ cấn trừ tiền cọc: Tiền cọc {formatVnd(settlement.depositHeldVnd)} trừ công nợ &amp;
            chi phí {formatVnd(settlement.totalDeductionsVnd)}, dư nợ xấu còn lại:{' '}
            <strong className="text-rose-700">-{formatVnd(settlement.outstandingBadDebtVnd)}</strong>.
          </p>
        </div>
      </Modal>
    </div>
  );
};

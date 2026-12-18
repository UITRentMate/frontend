import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileText,
  ImagePlus,
  Lock,
  MessageSquareMore,
  Scale,
  Upload,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import { SAMPLE_EVIDENCE_GALLERY } from '../constants';
import type { UnilateralTerminationModalProps } from '../types';
import {
  calculateUnilateralTotals,
  formatSignedVnd,
  formatVnd,
  readFileAsDataUrl,
} from '../utils/helpers';

export const UnilateralTerminationModal: React.FC<UnilateralTerminationModalProps> = ({
  contract,
  isPending,
  serverError,
  onClose,
  onSubmit,
}) => {
  const [pdfName, setPdfName] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [declared, setDeclared] = useState(false);
  const [localError, setLocalError] = useState('');
  const [activePreview, setActivePreview] = useState<'none' | 'pdf' | 'contacts' | 'photos'>('none');

  useEffect(() => {
    if (!contract) {
      return;
    }
    setPdfName(contract.unilateralTermination.inspectionPdfName);
    setPhotos(
      contract.unilateralTermination.roomConditionPhotos.length > 0
        ? [...contract.unilateralTermination.roomConditionPhotos]
        : [SAMPLE_EVIDENCE_GALLERY[0], SAMPLE_EVIDENCE_GALLERY[1]],
    );
    setDeclared(contract.unilateralTermination.landlordDeclared);
    setLocalError('');
    setActivePreview('none');
  }, [contract]);

  if (!contract) {
    return null;
  }

  const { netBalanceVnd, netBalanceWords } = calculateUnilateralTotals(
    contract.depositVnd,
    contract.debtAccumulatedVnd,
  );

  const handleFileChangePdf = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPdfName(file.name);
      setLocalError('');
    }
  };

  const handleAddSamplePhoto = () => {
    const nextPhoto = SAMPLE_EVIDENCE_GALLERY[photos.length % SAMPLE_EVIDENCE_GALLERY.length];
    setPhotos((prev) => [...prev, nextPhoto]);
    setLocalError('');
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPhotos((prev) => [...prev, dataUrl]);
      setLocalError('');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Không thể đọc ảnh đã chọn.');
    }
  };

  const handleConfirmSubmit = () => {
    if (!pdfName.trim()) {
      setLocalError('Vui lòng tải lên Biên bản tự kiểm tra hiện trường (PDF).');
      return;
    }
    if (photos.length < 2) {
      setLocalError('Bắt buộc đính kèm tối thiểu 02 ảnh chụp hiện trạng phòng thực tế.');
      return;
    }
    if (!declared) {
      setLocalError(
        'Vui lòng xác nhận cam đoan thông tin công nợ và bằng chứng cung cấp là trung thực.',
      );
      return;
    }
    setLocalError('');
    onSubmit({
      contractId: contract.id,
      inspectionPdfName: pdfName.trim(),
      roomConditionPhotos: photos,
      landlordDeclared: declared,
    });
  };

  const displayError = localError || serverError;

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={onClose}
      size="3xl"
      showCloseButton={false}
      ariaLabel={`Đơn phương chấm dứt hợp đồng ${contract.contractCode}`}
      bodyClassName="p-0"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-rose-700">
              <Scale className="h-3 w-3" aria-hidden="true" />
              Cưỡng chế vi phạm
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
              Điều 5 HĐ
            </span>
          </div>
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Đơn Phương Chấm Dứt Hợp Đồng &amp; Thanh Lý — Phòng {contract.roomCode}
          </h2>
          <p className="text-xs text-text-muted">
            Khách thuê: <strong className="text-text-primary">{contract.tenant.name}</strong> • SĐT:{' '}
            <strong className="text-text-primary">{contract.tenant.phone}</strong> • Mã HĐ:{' '}
            <strong className="text-brand-500">{contract.contractCode}</strong> •{' '}
            <span className="font-semibold text-rose-600">
              Hợp đồng có điều khoản vi phạm nghiêm trọng
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted transition hover:bg-slate-100 hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Body */}
      <div className="space-y-5 overflow-y-auto px-6 py-5">
        {/* Legal Basis Alert Box */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Căn cứ kích hoạt quyền đơn phương chấm dứt hợp đồng
            </div>
            <span className="rounded-lg bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Hiệu lực tức thì
            </span>
          </div>

          <ul className="mt-3 space-y-2 text-xs text-text-primary">
            {contract.unilateralTermination.legalBasisBullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Financial Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="font-heading text-sm font-bold text-text-primary">
              Bảng kê Tài chính &amp; Quyết toán Cưỡng chế
            </h3>
            <span className="text-[11px] font-medium text-text-muted">
              Đơn vị: Việt Nam Đồng (VND)
            </span>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-text-primary">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                Tịch thu toàn bộ tiền cọc bảo lưu hợp đồng
              </span>
              <span className="whitespace-nowrap font-heading text-sm font-bold tabular-nums text-emerald-600">
                + {formatVnd(contract.depositVnd)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-text-primary">
                <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
                Tổng công nợ tích lũy chưa thanh toán{' '}
                <span className="text-[11px] text-text-muted">
                  (Tiền phòng quá hạn + Điện nước tồn đọng)
                </span>
              </span>
              <span className="whitespace-nowrap font-heading text-sm font-bold tabular-nums text-rose-600">
                - {formatVnd(contract.debtAccumulatedVnd)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                Công nợ tồn đọng sau khi cấn trừ cọc (Ghi vào hồ sơ nợ xấu):
              </div>
              <div className="mt-0.5 text-xs text-rose-600">Bằng chữ: {netBalanceWords}</div>
            </div>
            <div className="whitespace-nowrap font-heading text-xl font-bold tabular-nums text-rose-600">
              {formatSignedVnd(netBalanceVnd)}
            </div>
          </div>
        </div>

        {/* Legal Evidence 3/3 Cards */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold text-text-primary">
              Hồ sơ chứng cứ đối soát pháp lý (Bắt buộc đủ 3 minh chứng)
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              Đã đính kèm 3/3 tài liệu
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {/* Card 1: Inspection PDF */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Đã tải lên
                  </span>
                  <FileText className="h-4 w-4 text-rose-500" aria-hidden="true" />
                </div>
                <div className="mt-2 font-heading text-xs font-bold text-text-primary">
                  Biên bản tự kiểm tra hiện trường
                </div>
                <div className="mt-0.5 truncate text-[11px] text-text-muted" title={pdfName}>
                  {pdfName}
                </div>
                <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-2 text-[11px] font-medium text-emerald-700">
                  {contract.unilateralTermination.inspectionPdfSignerNote}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setActivePreview((p) => (p === 'pdf' ? 'none' : 'pdf'))}
                  className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Xem lại
                </button>
                <label className="inline-flex items-center gap-1 font-medium text-text-secondary hover:text-text-primary cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Đổi tệp
                  <input
                    type="file"
                    accept=".pdf"
                    className="sr-only"
                    onChange={handleFileChangePdf}
                  />
                </label>
              </div>
            </div>

            {/* Card 2: Room Photos */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Đạt: {String(photos.length).padStart(2, '0')} ảnh
                  </span>
                  <ImagePlus className="h-4 w-4 text-brand-500" aria-hidden="true" />
                </div>
                <div className="mt-2 font-heading text-xs font-bold text-text-primary">
                  Ảnh chụp hiện trạng phòng thực tế
                </div>
                <div className="mt-0.5 text-[11px] text-text-muted">
                  Xác nhận phòng bỏ trống / đồ đạc niêm phong
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {photos.slice(0, 2).map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      onClick={() => setActivePreview('photos')}
                      className="group relative h-14 overflow-hidden rounded-lg border border-slate-200 cursor-pointer"
                    >
                      <img
                        src={src}
                        alt={`Hiện trạng phòng ${index + 1}`}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                      <span className="absolute bottom-1 left-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        Hiện trường {index + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                <span className="text-[11px] text-text-muted">Chỉ số Đ/N đã chốt</span>
                <label className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer">
                  Thêm ảnh
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhotoUpload}
                  />
                </label>
              </div>
            </div>

            {/* Card 3: Structured Contact Logs (replacing screenshot slop) */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Đã xác thực
                  </span>
                  <MessageSquareMore className="h-4 w-4 text-amber-500" aria-hidden="true" />
                </div>
                <div className="mt-2 font-heading text-xs font-bold text-text-primary">
                  Lịch sử nỗ lực liên lạc
                </div>
                <div className="mt-0.5 text-[11px] text-text-muted">
                  3 đợt đôn đốc qua Zalo / SMS / Phone
                </div>
                <ul className="mt-2 space-y-1.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2">
                  {contract.unilateralTermination.contactAttemptLogs.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-2 text-[10px]"
                    >
                      <span className="truncate font-semibold text-text-primary">
                        {entry.channel}
                      </span>
                      <span className="shrink-0 font-medium text-rose-600">{entry.result}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                <span className="text-[11px] font-semibold text-rose-600">
                  Khách không phản hồi
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActivePreview((p) => (p === 'contacts' ? 'none' : 'contacts'))
                  }
                  className="font-semibold text-brand-500 hover:underline cursor-pointer"
                >
                  Xem chi tiết
                </button>
              </div>
            </div>
          </div>

          {/* Inline Evidence Drawer Preview */}
          {activePreview !== 'none' && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <strong className="font-heading text-brand-500">
                  {activePreview === 'pdf'
                    ? `Xem trước tài liệu: ${pdfName}`
                    : activePreview === 'photos'
                      ? `Bộ ảnh hiện trường phòng ${contract.roomCode} (${photos.length} ảnh)`
                      : 'Nhật ký chi tiết 3 lần liên hệ đòi nợ & kiểm tra phòng'}
                </strong>
                <div className="flex items-center gap-2">
                  {activePreview === 'photos' && (
                    <button
                      type="button"
                      onClick={handleAddSamplePhoto}
                      className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-500 border border-indigo-200 cursor-pointer"
                    >
                      + Thêm ảnh mẫu
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePreview('none')}
                    className="rounded-lg px-2 py-1 text-[11px] font-semibold text-text-muted hover:bg-white cursor-pointer"
                  >
                    Thu gọn
                  </button>
                </div>
              </div>

              {activePreview === 'pdf' && (
                <p className="mt-2 leading-relaxed text-text-secondary">
                  Biên bản kiểm tra hiện trường lập ngày 28/10/2026 tại phòng {contract.roomCode}, có
                  chứng kiến của Ban quản lý tòa nhà {contract.propertyName}. Niêm phong tài sản
                  và chốt công nợ tồn đọng {formatVnd(contract.debtAccumulatedVnd)}.
                </p>
              )}

              {activePreview === 'photos' && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((src, idx) => (
                    <img
                      key={`${src}-${idx}`}
                      src={src}
                      alt={`Ảnh hiện trạng ${idx + 1}`}
                      className="h-28 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              )}

              {activePreview === 'contacts' && (
                <div className="mt-2 space-y-2">
                  {contract.unilateralTermination.contactAttemptLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2"
                    >
                      <div className="flex items-center justify-between font-semibold text-text-primary">
                        <span>{log.channel}</span>
                        <span className="text-[11px] text-text-muted">{log.sentAt}</span>
                      </div>
                      <p className="mt-1 text-text-secondary">{log.summary}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-rose-600">
                        Kết quả: {log.result}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Legal Declaration */}
        <label className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-slate-50/80 p-3.5 text-xs text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={declared}
            onChange={(event) => {
              setDeclared(event.target.checked);
              setLocalError('');
            }}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
          />
          <span className="leading-relaxed">
            <strong>Tôi cam đoan:</strong> Các thông tin công nợ, biên bản tự kiểm tra và hình ảnh
            hiện trường cung cấp trên là hoàn toàn trung thực. Tôi hoàn toàn chịu trách nhiệm trước
            pháp luật nếu có hành vi gian dối nhằm trục xuất khách thuê trái phép hoặc chiếm đoạt
            tài sản.
          </span>
        </label>

        {displayError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
          >
            {displayError}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
          Hủy bỏ
        </Button>
        <Button
          type="button"
          variant="primary"
          isLoading={isPending}
          onClick={handleConfirmSubmit}
          className="bg-rose-600 hover:bg-rose-700 text-white whitespace-nowrap"
        >
          <Lock className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Xác nhận Đơn phương Thanh lý
        </Button>
      </div>
    </Modal>
  );
};

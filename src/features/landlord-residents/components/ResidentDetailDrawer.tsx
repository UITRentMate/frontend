import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  Info,
  MapPin,
  QrCode,
  ShieldCheck,
  User,
  UserMinus,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/paths';

import { REMOVE_RESIDENT_REASONS } from '../constants';
import type { ResidentDetailDrawerProps } from '../types';
import { formatIsoToDisplayDate } from '../utils/helpers';

export const ResidentDetailDrawer: React.FC<ResidentDetailDrawerProps> = ({
  resident,
  room,
  isPending,
  serverError,
  onClose,
  onMarkRegistered,
  onRemindCccd,
  onConfirmRemove,
}) => {
  const [revealCccd, setRevealCccd] = useState(false);
  const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);
  const [removeReason, setRemoveReason] = useState(REMOVE_RESIDENT_REASONS[0]);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!resident) {
      return;
    }
    setRevealCccd(false);
    setIsConfirmingRemove(false);
    setRemoveReason(REMOVE_RESIDENT_REASONS[0]);
    setLocalError('');
  }, [resident]);

  useEffect(() => {
    if (!resident) {
      return;
    }
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPending) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (opener?.isConnected) {
        opener.focus();
      }
    };
  }, [resident, isPending, onClose]);

  if (!resident) {
    return null;
  }

  const isContractHolder = resident.role === 'contract_holder';
  const capacityFull = Boolean(room && room.currentOccupants >= room.maxOccupants);
  const displayError = localError || serverError;

  const handleConfirmRemoveClick = () => {
    if (removeReason.trim().length < 6) {
      setLocalError('Vui lòng chọn hoặc nhập lý do gỡ khỏi phòng (tối thiểu 6 ký tự).');
      return;
    }
    setLocalError('');
    onConfirmRemove({
      residentId: resident.id,
      reason: removeReason.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chi tiết cư dân ${resident.fullName}`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-900/40 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!isPending) {
            onClose();
          }
        }}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[480px] flex-col bg-slate-50 shadow-soft-lg border-l border-slate-200 animate-scaleUp">
        {/* Drawer Header */}
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-text-muted">
              <Building2 className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              PHÒNG {resident.roomCode} • {resident.floorLabel.toUpperCase()}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng ngăn chi tiết"
              className="rounded-xl p-1.5 text-text-muted transition hover:bg-slate-100 hover:text-text-primary cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 font-heading text-sm font-bold text-white">
              {resident.initials}
              {resident.cccdVerificationStatus === 'verified' && (
                <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
              )}
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-text-primary">
                {resident.fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-600">
                  {isContractHolder ? 'Chủ hợp đồng' : 'Người ở cùng'}
                </span>
                <span className="font-medium text-text-muted">{resident.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* Card 1: Personal Info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-wider text-text-muted">
                <User className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                Thông tin nhân thân
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  resident.cccdVerificationStatus === 'verified'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {resident.cccdVerificationStatus === 'verified'
                  ? 'Đã xác thực chip'
                  : 'Chưa xác thực CCCD'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[11px] text-text-muted">Ngày sinh</div>
                <div className="mt-0.5 font-semibold text-text-primary">
                  {resident.birthDateDisplay}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-text-muted">Giới tính</div>
                <div className="mt-0.5 font-semibold text-text-primary">{resident.gender}</div>
              </div>
              <div>
                <div className="text-[11px] text-text-muted">Số CCCD định danh</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-text-primary">
                  <span>{revealCccd ? resident.cccdFull : resident.cccdMasked}</span>
                  <button
                    type="button"
                    onClick={() => setRevealCccd((prev) => !prev)}
                    aria-label={revealCccd ? 'Ẩn số CCCD' : 'Hiện đầy đủ số CCCD'}
                    className="rounded p-0.5 text-text-muted hover:bg-slate-100 hover:text-brand-500 cursor-pointer"
                  >
                    {revealCccd ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-text-muted">Nơi cấp</div>
                <div className="mt-0.5 font-semibold text-text-primary">
                  {resident.cccdIssuingAuthority}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2.5 text-xs">
              <div className="text-[11px] text-text-muted">Địa chỉ thường trú</div>
              <div className="mt-0.5 flex items-start gap-1.5 font-semibold text-text-primary">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                <span>{resident.permanentAddress}</span>
              </div>
            </div>
          </section>

          {/* Card 2: Residency & Contract Info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-soft-sm">
            <div className="inline-flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-wider text-text-muted">
              <Building2 className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              Thông tin lưu trú &amp; Phòng trọ
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-muted">Phòng đang ở</span>
                <div className="flex items-center gap-2">
                  <strong className="text-text-primary">
                    {resident.roomCode} ({resident.floorLabel})
                  </strong>
                  {room && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        capacityFull
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-brand-50 text-brand-600'
                      }`}
                    >
                      {room.currentOccupants}/{room.maxOccupants} người{' '}
                      {capacityFull ? '- Đã đủ chỗ' : '- Còn chỗ'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-text-muted">Ngày dọn vào ở</span>
                <strong className="text-text-primary">
                  {formatIsoToDisplayDate(resident.moveInDateIso)}
                </strong>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-text-muted">Hợp đồng liên kết</span>
                <Link
                  to={`${ROUTES.LANDLORD_DASHBOARD}?action=contracts`}
                  className="inline-flex items-center gap-1 font-heading font-bold text-brand-500 hover:underline"
                >
                  {resident.contractCode}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              {room && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-text-muted">Chủ hợp đồng phụ trách</span>
                  <span className="font-semibold text-text-primary">
                    {room.holderName}{' '}
                    <span className="text-text-muted">({room.holderPhone})</span>
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-brand-50/40 p-3 text-[11px] leading-relaxed">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
              <div>
                <div className="font-bold text-text-primary">
                  {isContractHolder
                    ? 'Chủ hợp đồng chính thức'
                    : 'Chỉ xem hóa đơn & báo sự cố'}
                </div>
                <p className="mt-0.5 text-text-muted">
                  {isContractHolder
                    ? 'Chủ hợp đồng có toàn quyền ký phụ lục, gia hạn và nhận quyết toán tiền cọc.'
                    : 'Người ở cùng không có quyền ký tá hợp đồng hoặc thao tác dòng tiền theo quy chế quản lý RentMate.'}
                </p>
              </div>
            </div>
          </section>

          {/* Card 3: Temporary Residence Status & 2-sided CCCD */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-soft-sm">
            <div className="inline-flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-wider text-text-muted">
              <FileCheck2 className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              Tình trạng tạm trú &amp; Giấy tờ tùy thân
            </div>

            {resident.residenceStatus === 'registered' ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>✓ Đã hoàn tất khai báo tạm trú Công an (Hồ sơ hợp lệ)</span>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs">
                <div className="font-semibold text-amber-900">
                  {resident.cccdVerificationStatus === 'missing'
                    ? 'Cư dân chưa hoàn tất tải ảnh CCCD 2 mặt lên hệ thống.'
                    : 'Hồ sơ CT01 đã sẵn sàng — chờ xác nhận đã nộp Công an khu vực.'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {resident.cccdVerificationStatus === 'missing' ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => onRemindCccd(resident.id)}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer"
                    >
                      Gửi nhắc nộp CCCD ngay
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => onMarkRegistered(resident.id)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Đánh dấu đã khai báo CT01
                    </button>
                  )}
                </div>
              </div>
            )}

            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Ảnh chụp bản quét CCCD (2 mặt)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
                  <CreditCard className="h-6 w-6 text-slate-400" aria-hidden="true" />
                  <div className="mt-1.5 text-[11px] font-medium text-text-secondary">
                    Mặt trước CCCD
                  </div>
                  <div className="text-[10px] text-emerald-600 font-semibold">
                    {resident.cccdFrontUploaded ? 'Đã lưu trữ' : 'Chưa tải lên'}
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
                  <QrCode className="h-6 w-6 text-slate-400" aria-hidden="true" />
                  <div className="mt-1.5 text-[11px] font-medium text-text-secondary">
                    Mặt sau (Mã QR)
                  </div>
                  <div className="text-[10px] text-emerald-600 font-semibold">
                    {resident.cccdBackUploaded ? 'Đã lưu trữ' : 'Chưa tải lên'}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Inline Remove Confirmation Card */}
          {isConfirmingRemove && (
            <section
              aria-label="Xác nhận gỡ cư dân khỏi phòng"
              className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 space-y-3 text-xs"
            >
              <div className="flex items-start gap-2 font-heading font-bold text-rose-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <span>
                  {isContractHolder
                    ? 'Không thể gỡ trực tiếp Chủ hợp đồng'
                    : `Xác nhận gỡ ${resident.fullName} khỏi phòng ${resident.roomCode}`}
                </span>
              </div>

              {isContractHolder ? (
                <p className="text-rose-700 leading-relaxed">
                  Chủ hợp đồng giữ quyền tài chính và tiền cọc. Vui lòng thực hiện thủ tục{' '}
                  <strong>Thanh lý / Chuyển nhượng hợp đồng</strong> tại{' '}
                  <Link to={ROUTES.LANDLORD_DASHBOARD} className="underline font-semibold">
                    Bảng điều khiển Chủ trọ
                  </Link>
                  .
                </p>
              ) : (
                <div className="space-y-2.5">
                  <label
                    htmlFor="remove-resident-reason"
                    className="block font-semibold text-rose-900"
                  >
                    Lý do gỡ cư dân khỏi phòng:
                  </label>
                  <select
                    id="remove-resident-reason"
                    value={removeReason}
                    onChange={(event) => {
                      setRemoveReason(event.target.value);
                      setLocalError('');
                    }}
                    className="h-9 w-full rounded-xl border border-rose-200 bg-white px-2.5 text-xs text-text-primary focus:border-rose-500 focus:outline-none"
                  >
                    {REMOVE_RESIDENT_REASONS.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsConfirmingRemove(false)}
                      disabled={isPending}
                    >
                      Hủy
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={isPending}
                      onClick={handleConfirmRemoveClick}
                      className="bg-rose-600 hover:bg-rose-700 text-white"
                    >
                      Xác nhận gỡ khỏi phòng
                    </Button>
                  </div>
                </div>
              )}
            </section>
          )}

          {displayError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
            >
              {displayError}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4">
          <button
            type="button"
            disabled={isPending}
            onClick={() => setIsConfirmingRemove((prev) => !prev)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            <UserMinus className="h-4 w-4" aria-hidden="true" />
            Gỡ khỏi phòng
          </button>

          <Button
            type="button"
            variant="primary"
            onClick={onClose}
            className="h-10 rounded-xl bg-brand-500 px-6 text-xs font-semibold text-white hover:bg-brand-600 whitespace-nowrap"
          >
            Đóng
          </Button>
        </div>
      </aside>
    </div>
  );
};

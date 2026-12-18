import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  Info,
  QrCode,
  Search,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import type { AddResidentModalProps } from '../types';
import {
  findResidentCandidate,
  validateAddResidentInput,
} from '../utils/helpers';

export const AddResidentModal: React.FC<AddResidentModalProps> = ({
  isOpen,
  initialRoomCode,
  rooms,
  candidates,
  isPending,
  serverError,
  onClose,
  onSubmit,
}) => {
  const defaultRoomCode = useMemo(() => {
    if (initialRoomCode && rooms.some((r) => r.roomCode === initialRoomCode)) {
      return initialRoomCode;
    }
    const firstVacant = rooms.find((r) => r.currentOccupants < r.maxOccupants);
    return firstVacant?.roomCode ?? rooms[0]?.roomCode ?? 'P.104';
  }, [initialRoomCode, rooms]);

  const [roomCode, setRoomCode] = useState(defaultRoomCode);
  const [searchQuery, setSearchQuery] = useState('0918 345 774');
  const [manualMode, setManualMode] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualCccd, setManualCccd] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [moveInDateIso, setMoveInDateIso] = useState('2026-10-20');
  const [showQrPanel, setShowQrPanel] = useState(false);
  const [showCccdImages, setShowCccdImages] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setRoomCode(defaultRoomCode);
    setSearchQuery('0918 345 774');
    setManualMode(false);
    setManualName('');
    setManualPhone('');
    setManualCccd('');
    setManualAddress('');
    setMoveInDateIso('2026-10-20');
    setShowQrPanel(false);
    setShowCccdImages(false);
    setLocalError('');
  }, [isOpen, defaultRoomCode]);

  const selectedRoom = useMemo(
    () => rooms.find((item) => item.roomCode === roomCode),
    [rooms, roomCode],
  );

  const matchedCandidate = useMemo(
    () => (manualMode ? null : findResidentCandidate(candidates, searchQuery)),
    [manualMode, candidates, searchQuery],
  );

  const remainingSlots = selectedRoom
    ? Math.max(0, selectedRoom.maxOccupants - selectedRoom.currentOccupants)
    : 0;
  const isRoomFull = Boolean(selectedRoom && selectedRoom.currentOccupants >= selectedRoom.maxOccupants);

  const handleConfirmSubmit = () => {
    const payload = matchedCandidate
      ? {
          roomCode,
          candidateId: matchedCandidate.id,
          phone: matchedCandidate.phone,
          fullName: matchedCandidate.fullName,
          gender: matchedCandidate.gender,
          birthDateDisplay: matchedCandidate.birthDateDisplay,
          cccdFull: matchedCandidate.cccdFull,
          cccdIssuingAuthority: matchedCandidate.cccdIssuingAuthority,
          permanentAddress: matchedCandidate.permanentAddress,
          hasTwoSidedCccd: matchedCandidate.hasTwoSidedCccd,
          moveInDateIso,
        }
      : {
          roomCode,
          phone: manualMode ? manualPhone : searchQuery,
          fullName: manualName,
          gender: 'Nam',
          birthDateDisplay: '01/01/2004',
          cccdFull: manualCccd,
          cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
          permanentAddress: manualAddress,
          hasTwoSidedCccd: manualCccd.replace(/\D/g, '').length >= 9,
          moveInDateIso,
        };

    const validationError = validateAddResidentInput(payload, selectedRoom);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError('');
    onSubmit(payload);
  };

  const displayError = localError || serverError;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="2xl"
      showCloseButton={false}
      ariaLabel="Thêm cư dân vào phòng"
      bodyClassName="p-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 bg-white px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-lg font-bold text-text-primary">
            Thêm Cư Dân Vào Phòng
          </h2>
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
      <div className="space-y-4 overflow-y-auto px-6 py-5">
        {/* Room Selector & Live Capacity */}
        <div className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-brand-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="add-resident-room"
              className="block text-[11px] font-semibold uppercase tracking-wide text-text-muted"
            >
              Phòng tiếp nhận
            </label>
            <select
              id="add-resident-room"
              value={roomCode}
              onChange={(event) => {
                setRoomCode(event.target.value);
                setLocalError('');
              }}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-text-primary focus:border-brand-500 focus:outline-none cursor-pointer"
            >
              {rooms.map((room) => (
                <option key={room.roomCode} value={room.roomCode}>
                  Phòng {room.roomCode} • {room.floorLabel} ({room.propertyName}) —{' '}
                  {room.currentOccupants}/{room.maxOccupants} người
                </option>
              ))}
            </select>
          </div>

          {selectedRoom && (
            <div className="text-left sm:text-right space-y-1.5 shrink-0">
              <div className="text-xs text-text-muted">
                Sức chứa phòng:{' '}
                <strong className="font-heading text-text-primary">
                  {selectedRoom.currentOccupants}/{selectedRoom.maxOccupants} →{' '}
                  {Math.min(selectedRoom.maxOccupants, selectedRoom.currentOccupants + 1)}/
                  {selectedRoom.maxOccupants} người
                </strong>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  isRoomFull
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isRoomFull ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                />
                {isRoomFull
                  ? 'Phòng đã đạt sức chứa tối đa'
                  : `Còn ${String(remainingSlots).padStart(2, '0')} chỗ trống (Hợp lệ)`}
              </span>
            </div>
          )}
        </div>

        {/* Account Search Header + QR Helper */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="add-resident-search"
              className="text-xs font-bold text-text-primary"
            >
              Tìm kiếm tài khoản RentMate của người ở cùng
            </label>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setManualMode((prev) => !prev);
                  setLocalError('');
                }}
                className="font-semibold text-text-secondary hover:text-brand-500 cursor-pointer"
              >
                {manualMode ? 'Tìm theo tài khoản RentMate' : 'Nhập hồ sơ thủ công'}
              </button>
              <button
                type="button"
                onClick={() => setShowQrPanel((prev) => !prev)}
                className="inline-flex items-center gap-1 font-semibold text-brand-500 hover:underline cursor-pointer"
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {showQrPanel ? 'Ẩn mã QR' : 'Gửi mã QR tải App'}
              </button>
            </div>
          </div>

          {!manualMode && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                id="add-resident-search"
                type="text"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setLocalError('');
                }}
                placeholder="Nhập SĐT, số CCCD hoặc họ tên (ví dụ: 0918 345 774)..."
                className="h-11 w-full rounded-xl border-2 border-brand-400 bg-white pl-10 pr-28 text-sm font-medium text-text-primary focus:border-brand-500 focus:outline-none"
              />
              {matchedCandidate && (
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-500">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Đã tìm thấy
                </span>
              )}
            </div>
          )}

          {showQrPanel && (
            <div className="flex items-center gap-4 rounded-xl border border-brand-200 bg-brand-50/40 p-3 text-xs">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5">
                <svg viewBox="0 0 48 48" className="h-full w-full text-slate-900" aria-label="QR tải RentMate">
                  <rect x="2" y="2" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="3" />
                  <rect x="6" y="6" width="6" height="6" fill="currentColor" />
                  <rect x="32" y="2" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="3" />
                  <rect x="36" y="6" width="6" height="6" fill="currentColor" />
                  <rect x="2" y="32" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="3" />
                  <rect x="6" y="36" width="6" height="6" fill="currentColor" />
                  <rect x="20" y="20" width="8" height="8" rx="1.5" fill="#1B2CC1" />
                  <rect x="32" y="32" width="12" height="6" fill="#10B981" />
                </svg>
              </div>
              <div className="space-y-1">
                <div className="font-heading font-bold text-text-primary">
                  Mời cư dân tải App RentMate &amp; xác thực eKYC CCCD gắn chip
                </div>
                <p className="text-[11px] text-text-muted">
                  Sau khi quét QR, thông tin nhân thân &amp; ảnh CCCD 2 mặt sẽ đồng bộ tự động vào
                  danh sách cư dân phòng {roomCode}.
                </p>
              </div>
            </div>
          )}

          {/* Matched candidate card OR Manual entry form */}
          {!manualMode && matchedCandidate ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 font-heading text-sm font-bold text-brand-600">
                  {matchedCandidate.initials}
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-sm font-bold text-text-primary">
                      {matchedCandidate.fullName}
                    </span>
                    <span className="rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-600">
                      {matchedCandidate.cccdVerified ? 'CCCD Chip' : 'Chưa eKYC'}
                    </span>
                  </div>
                  <div className="text-xs text-text-muted">
                    {matchedCandidate.gender} • {matchedCandidate.birthYear} ({matchedCandidate.age}{' '}
                    tuổi) • CCCD:{' '}
                    <span className="font-mono font-semibold text-text-primary">
                      {matchedCandidate.cccdMasked}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start gap-1.5 sm:items-end">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Tài khoản sạch (Không nợ xấu)
                </span>
                <span className="rounded-md bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600">
                  Vai trò: {matchedCandidate.defaultRoleLabel}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-3 text-xs">
              {!manualMode && (
                <div className="flex items-center gap-2 text-amber-700 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Chưa tìm thấy tài khoản khớp từ khóa. Bạn có thể nhập nhanh hồ sơ bên dưới (thử
                    tìm &quot;0918 345 774&quot; hoặc &quot;0935 881 204&quot;).
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="manual-res-name" className="block text-[11px] font-semibold text-text-muted mb-1">
                    Họ tên cư dân *
                  </label>
                  <input
                    id="manual-res-name"
                    type="text"
                    value={manualName}
                    onChange={(event) => setManualName(event.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-res-phone" className="block text-[11px] font-semibold text-text-muted mb-1">
                    Số điện thoại *
                  </label>
                  <input
                    id="manual-res-phone"
                    type="text"
                    value={manualMode ? manualPhone : searchQuery}
                    onChange={(event) =>
                      manualMode ? setManualPhone(event.target.value) : setSearchQuery(event.target.value)
                    }
                    placeholder="0918345774"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-res-cccd" className="block text-[11px] font-semibold text-text-muted mb-1">
                    Số CCCD (tùy chọn khi tạo mới)
                  </label>
                  <input
                    id="manual-res-cccd"
                    type="text"
                    value={manualCccd}
                    onChange={(event) => setManualCccd(event.target.value)}
                    placeholder="079204..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-res-address" className="block text-[11px] font-semibold text-text-muted mb-1">
                    Địa chỉ thường trú
                  </label>
                  <input
                    id="manual-res-address"
                    type="text"
                    value={manualAddress}
                    onChange={(event) => setManualAddress(event.target.value)}
                    placeholder="Tỉnh/Thành phố thường trú"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Move-in Date & Legal Document Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="add-resident-move-in" className="block text-xs font-bold text-text-primary">
              Ngày bắt đầu lưu trú <span className="text-rose-500">*</span>
            </label>
            <input
              id="add-resident-move-in"
              type="date"
              value={moveInDateIso}
              onChange={(event) => setMoveInDateIso(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-text-primary">Tình trạng giấy tờ pháp lý</div>
            <div className="flex h-10 items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {matchedCandidate?.hasTwoSidedCccd
                  ? 'Đã có ảnh 2 mặt CCCD'
                  : 'Chưa đủ ảnh 2 mặt CCCD'}
              </span>
              {matchedCandidate?.hasTwoSidedCccd && (
                <button
                  type="button"
                  onClick={() => setShowCccdImages((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-bold text-brand-500 hover:underline whitespace-nowrap cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {showCccdImages ? 'Ẩn ảnh' : 'Xem ảnh'}
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-700">
              <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              Sẵn sàng xuất mẫu khai báo tạm trú trực tuyến (CT01)
            </div>
          </div>
        </div>

        {showCccdImages && matchedCandidate && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
              <div className="text-[10px] font-bold uppercase text-brand-500">
                Mặt trước CCCD gắn chip
              </div>
              <div className="font-heading font-bold text-text-primary">
                {matchedCandidate.fullName}
              </div>
              <div className="font-mono text-[11px] text-text-secondary">
                Số: {matchedCandidate.cccdFull}
              </div>
              <div className="text-[11px] text-text-muted">
                Quê quán: {matchedCandidate.permanentAddress}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
              <div className="text-[10px] font-bold uppercase text-emerald-700">
                Mặt sau &amp; Dữ liệu QR
              </div>
              <div className="text-[11px] text-text-primary font-semibold">
                {matchedCandidate.cccdIssuingAuthority}
              </div>
              <div className="text-[11px] text-emerald-600">✓ Đã đối soát chip NFC hợp lệ</div>
            </div>
          </div>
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

      {/* Footer */}
      <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <Info className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          {selectedRoom ? (
            <span>
              Sau khi lưu, phòng <strong>{selectedRoom.roomCode}</strong> sẽ có{' '}
              <strong>
                {Math.min(selectedRoom.maxOccupants, selectedRoom.currentOccupants + 1)}/
                {selectedRoom.maxOccupants}
              </strong>{' '}
              cư dân.
            </span>
          ) : (
            <span>Chọn phòng hợp lệ để tiếp nhận cư dân mới.</span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isPending}
            className="whitespace-nowrap"
          >
            Hủy bỏ
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            disabled={isRoomFull}
            onClick={handleConfirmSubmit}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            + Xác nhận thêm cư dân
          </Button>
        </div>
      </div>
    </Modal>
  );
};

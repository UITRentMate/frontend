import React, { useEffect, useState } from 'react';
import { FilePlus2, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

import type { AddSurchargeModalProps } from '../types';
import { validateSurchargeInput } from '../utils/helpers';

export const AddSurchargeModal: React.FC<AddSurchargeModalProps> = ({
  isOpen,
  initialRoomCode,
  rooms,
  isPending,
  serverError,
  onClose,
  onSubmit,
}) => {
  const [roomCode, setRoomCode] = useState(initialRoomCode || rooms[0]?.roomCode || 'P.102');
  const [title, setTitle] = useState('Phụ phí giữ xe máy phát sinh');
  const [amountVnd, setAmountVnd] = useState(100000);
  const [isDiscount, setIsDiscount] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setRoomCode(initialRoomCode || rooms[0]?.roomCode || 'P.102');
    setTitle('Phụ phí giữ xe máy phát sinh');
    setAmountVnd(100000);
    setIsDiscount(false);
    setLocalError('');
  }, [isOpen, initialRoomCode, rooms]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      roomCode,
      title,
      amountVnd: Number.isFinite(amountVnd) ? amountVnd : 0,
      isDiscount,
    };
    const error = validateSurchargeInput(payload);
    if (error) {
      setLocalError(error);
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
      size="md"
      showCloseButton={false}
      ariaLabel="Thêm phụ phí hoặc điều chỉnh khoản thu"
      bodyClassName="p-0"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <FilePlus2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-base font-bold text-text-primary">
            Điều chỉnh Khoản thu / Phụ phí
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5 text-xs">
        <div>
          <label htmlFor="surcharge-room" className="block font-semibold text-text-primary mb-1">
            Phòng áp dụng
          </label>
          <select
            id="surcharge-room"
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
          >
            {rooms.map((room) => (
              <option key={room.roomCode} value={room.roomCode}>
                {room.roomCode} — {room.tenantName}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsDiscount(false)}
            className={`h-9 rounded-xl border font-semibold cursor-pointer ${
              !isDiscount
                ? 'border-brand-500 bg-brand-50 text-brand-600'
                : 'border-slate-200 bg-white text-text-secondary'
            }`}
          >
            + Cộng thêm phụ phí
          </button>
          <button
            type="button"
            onClick={() => setIsDiscount(true)}
            className={`h-9 rounded-xl border font-semibold cursor-pointer ${
              isDiscount
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-text-secondary'
            }`}
          >
            − Chiết khấu / Giảm trừ
          </button>
        </div>

        <div>
          <label htmlFor="surcharge-title" className="block font-semibold text-text-primary mb-1">
            Nội dung khoản thu / giảm trừ
          </label>
          <input
            id="surcharge-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ví dụ: Phí làm lại thẻ từ / Hỗ trợ sự cố nước"
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-text-primary focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="surcharge-amount" className="block font-semibold text-text-primary mb-1">
            Số tiền (VND)
          </label>
          <input
            id="surcharge-amount"
            type="number"
            min={1000}
            step={10000}
            value={amountVnd}
            onChange={(event) => setAmountVnd(Number(event.target.value))}
            className="h-10 w-full rounded-xl border border-slate-200 px-3 font-heading text-sm font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
          />
        </div>

        {displayError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 font-medium text-rose-700"
          >
            {displayError}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isPending}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            Lưu điều chỉnh vào hóa đơn
          </Button>
        </div>
      </form>
    </Modal>
  );
};

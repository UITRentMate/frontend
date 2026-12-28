import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, X } from 'lucide-react';

import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { isValidVnPhone } from '@/utils/contractValidators';

import { useAvailableTourSlots, useBookRoomTour } from '../hooks';
import {
  generateDynamicDateOptions,
  validateSlotSelection,
  validateTourDate,
} from '../utils/validation';

const MAX_TOUR_SLOTS = 3;
const PARTIAL_DATE_PATTERN = /^\d{0,2}(\/\d{0,2}(\/\d{0,4})?)?$/;

export interface ScheduleTourModalProps {
  roomId: string;
  roomCode: string;
  propertyName: string;
  onClose: () => void;
}

export function ScheduleTourModal({
  roomId,
  roomCode,
  propertyName,
  onClose,
}: ScheduleTourModalProps) {
  const { user } = useAuth();
  const toast = useToast();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const hasEditedPhoneRef = useRef(false);

  const dynamicDateOptions = useMemo(() => generateDynamicDateOptions(), []);
  const initialDate = dynamicDateOptions[0]?.dateValue ?? '';

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [customDate, setCustomDate] = useState('');
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const [contactPhone, setContactPhone] = useState(user?.phoneNumber ?? '');
  const [note, setNote] = useState('');

  const [dateError, setDateError] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    date: string;
    slotCount: number;
  } | null>(null);

  useEffect(() => {
    if (!hasEditedPhoneRef.current && user?.phoneNumber) {
      setContactPhone(user.phoneNumber);
    }
  }, [user?.phoneNumber]);

  const { mutate: bookTour, isPending: isBooking } = useBookRoomTour();
  const isBookingRef = useRef(false);
  useEffect(() => {
    isBookingRef.current = isBooking;
  }, [isBooking]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!isBookingRef.current) {
          onClose();
        }
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (active === first || active === dialogRef.current || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const { data: slots = [], isLoading: isLoadingSlots } = useAvailableTourSlots(
    roomId,
    selectedDate,
  );

  const handleSelectQuickDate = (dateValue: string) => {
    setSelectedDate(dateValue);
    setShowCustomDate(false);
    setCustomDate('');
    setSelectedSlotIds([]);
    setDateError(null);
    setSlotError(null);
    setSubmitError(null);
  };

  const handleCustomDateChange = (raw: string) => {
    setCustomDate(raw);
    setSelectedDate(raw);
    setSelectedSlotIds([]);
    setSlotError(null);
    setSubmitError(null);
    const trimmed = raw.trim();
    if (!trimmed) {
      setDateError(validateTourDate(raw));
    } else if (!PARTIAL_DATE_PATTERN.test(trimmed) || trimmed.length >= 8) {
      setDateError(validateTourDate(raw));
    } else {
      setDateError(null);
    }
  };

  const handleToggleSlot = (slotId: string) => {
    setSlotError(null);
    setSubmitError(null);
    setSelectedSlotIds((prev) => {
      if (prev.includes(slotId)) {
        return prev.filter((id) => id !== slotId);
      }
      if (prev.length >= MAX_TOUR_SLOTS) {
        setSlotError(`Bạn chỉ có thể chọn tối đa ${MAX_TOUR_SLOTS} khung giờ.`);
        return prev;
      }
      return [...prev, slotId];
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBooking) return;

    const vDateErr = validateTourDate(selectedDate);
    const vSlotErr = validateSlotSelection(selectedSlotIds);
    const trimmedPhone = contactPhone.trim();
    const vPhoneErr =
      trimmedPhone.length === 0
        ? 'Vui lòng nhập số điện thoại liên hệ.'
        : !isValidVnPhone(trimmedPhone)
          ? 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.'
          : null;

    setDateError(vDateErr);
    setSlotError(vSlotErr);
    setPhoneError(vPhoneErr);

    if (vDateErr || vSlotErr || vPhoneErr) {
      return;
    }

    setSubmitError(null);
    bookTour(
      {
        roomId,
        proposedSlots: selectedSlotIds,
        contactPhone: trimmedPhone,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSubmittedInfo({
            date: selectedDate,
            slotCount: selectedSlotIds.length,
          });
          toast.success('Đã gửi yêu cầu đặt lịch xem phòng.');
        },
        onError: (err) => {
          setSubmitError(err.message || 'Không thể gửi lịch xem phòng, vui lòng thử lại.');
        },
      },
    );
  };

  const canSubmit =
    selectedSlotIds.length > 0 && !dateError && !isBooking && Boolean(selectedDate.trim());

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBooking) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-tour-modal-title"
        tabIndex={-1}
        className="relative max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isBooking}
          aria-label="Đóng"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50"
        >
          <X className="size-4" />
        </button>

        {submittedInfo ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-6" />
            </div>
            <div className="space-y-1">
              <h2
                id="schedule-tour-modal-title"
                className="font-heading text-lg font-bold tracking-tight text-ink"
              >
                Đã gửi lịch hẹn xem phòng
              </h2>
              <p className="text-sm text-muted">
                Phòng {roomCode} · {propertyName}
              </p>
            </div>
            <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs leading-relaxed text-zinc-700">
              Ngày <strong>{submittedInfo.date}</strong> với{' '}
              <strong>{submittedInfo.slotCount} khung giờ đề xuất</strong>. Chủ trọ sẽ sớm xác nhận
              1 ca phù hợp qua thông báo.
            </p>
            <div className="grid gap-2 pt-1">
              <Link
                to={`${ROUTES.MY_REQUESTS}?tab=viewings`}
                onClick={onClose}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-[#14229c]"
              >
                Xem lịch sử đặt lịch
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-ink transition hover:bg-zinc-50"
              >
                Đóng
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <h2
                id="schedule-tour-modal-title"
                className="font-heading text-xl font-bold tracking-tight text-ink"
              >
                Đặt lịch xem phòng
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Phòng {roomCode} · {propertyName}
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
              >
                {submitError}
              </div>
            )}

            {/* 1. Chọn ngày xem */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-ink">
                  Chọn ngày <span className="text-danger">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowCustomDate((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-brand hover:underline"
                >
                  <Calendar className="size-3.5" aria-hidden="true" />
                  {showCustomDate ? 'Chọn nhanh' : 'Ngày khác'}
                </button>
              </div>

              {showCustomDate ? (
                <input
                  type="text"
                  value={customDate}
                  onChange={(e) => handleCustomDateChange(e.target.value)}
                  onBlur={() => setDateError(validateTourDate(customDate))}
                  placeholder="DD/MM/YYYY"
                  aria-label="Nhập ngày xem phòng (DD/MM/YYYY)"
                  className={`h-10 w-full rounded-xl border bg-white px-3 text-sm tabular-nums text-ink focus:border-brand focus:outline-none ${
                    dateError ? 'border-danger' : 'border-zinc-200'
                  }`}
                />
              ) : (
                <div className="grid grid-cols-4 gap-1.5">
                  {dynamicDateOptions.map((opt) => {
                    const isSelected = selectedDate === opt.dateValue;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectQuickDate(opt.dateValue)}
                        className={`cursor-pointer rounded-xl border px-2 py-2 text-center transition ${
                          isSelected
                            ? 'border-brand bg-brand text-white'
                            : 'border-zinc-200 bg-white text-ink hover:border-zinc-300 hover:bg-zinc-50'
                        }`}
                      >
                        <span className="block text-[11px] font-semibold leading-tight">
                          {opt.label}
                        </span>
                        <span
                          className={`mt-0.5 block text-[10px] tabular-nums ${
                            isSelected ? 'text-white/85' : 'text-muted'
                          }`}
                        >
                          {opt.dateValue.slice(0, 5)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {dateError && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {dateError}
                </p>
              )}
            </div>

            {/* 2. Chọn khung giờ (tối đa 3 ca) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-ink">
                  Chọn khung giờ <span className="text-danger">*</span>
                </label>
                <span className="text-xs text-muted tabular-nums">
                  {selectedSlotIds.length}/{MAX_TOUR_SLOTS} ca
                </span>
              </div>

              {isLoadingSlots ? (
                <p className="py-3 text-center text-xs text-muted">Đang tải khung giờ trống…</p>
              ) : slots.length === 0 ? (
                <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 text-center text-xs text-muted">
                  Chưa có khung giờ trống cho ngày này.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {slots.map((slot) => {
                    const isSelected = selectedSlotIds.includes(slot.id);
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={slot.isFull}
                        aria-pressed={isSelected}
                        onClick={() => handleToggleSlot(slot.id)}
                        className={`rounded-lg border px-2 py-2 text-center text-xs font-medium tabular-nums transition ${
                          slot.isFull
                            ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through'
                            : isSelected
                              ? 'cursor-pointer border-brand bg-brand text-white'
                              : 'cursor-pointer border-zinc-200 bg-white text-ink hover:border-zinc-300 hover:bg-zinc-50'
                        }`}
                      >
                        {slot.timeRange}
                      </button>
                    );
                  })}
                </div>
              )}

              {slotError && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {slotError}
                </p>
              )}
            </div>

            {/* 3. Số điện thoại liên hệ */}
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink">
                Số điện thoại liên hệ <span className="text-danger">*</span>
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={contactPhone}
                disabled={isBooking}
                onChange={(e) => {
                  hasEditedPhoneRef.current = true;
                  setContactPhone(e.target.value);
                  setPhoneError(null);
                }}
                placeholder="VD: 0912345678"
                className={`h-10 w-full rounded-xl border bg-white px-3 text-sm tabular-nums text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none disabled:bg-zinc-100 ${
                  phoneError ? 'border-danger' : 'border-zinc-200'
                }`}
              />
              {phoneError && (
                <span className="block text-xs font-medium text-danger">{phoneError}</span>
              )}
            </label>

            {/* 4. Lời nhắn gửi chủ trọ */}
            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-xs font-semibold text-ink">
                <span>
                  Lời nhắn <span className="font-normal text-muted">(không bắt buộc)</span>
                </span>
                <span className="font-normal text-zinc-400 tabular-nums">
                  {note.length}/250
                </span>
              </span>
              <textarea
                rows={2}
                maxLength={250}
                value={note}
                disabled={isBooking}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Muốn xem phòng cuối tuần hoặc trao đổi thêm..."
                className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-ink placeholder:text-zinc-400 focus:border-brand focus:outline-none disabled:bg-zinc-100"
              />
            </label>

            <div className="space-y-2 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isBooking}
                disabled={!canSubmit}
                className="w-full rounded-xl"
              >
                Xác nhận đặt lịch
              </Button>
              <p className="text-center text-xs text-muted">
                {selectedSlotIds.length === 0
                  ? 'Chọn ít nhất 1 khung giờ để gửi yêu cầu'
                  : `Đã chọn ${selectedSlotIds.length}/${MAX_TOUR_SLOTS} khung giờ · Chủ trọ sẽ xác nhận 1 ca phù hợp`}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}

export default ScheduleTourModal;

import { useState, type FormEvent } from 'react';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import { MIN_LISTING_MODERATION_REASON_LENGTH } from '../constants';
import type { AdminListingActionModalProps } from '../types';
import { validateListingModerationInput } from '../utils/listingHelpers';

function AdminListingActionForm({
  listing,
  mode,
  isPending,
  onClose,
  onConfirm,
}: Omit<AdminListingActionModalProps, 'isOpen' | 'listing'> & {
  listing: NonNullable<AdminListingActionModalProps['listing']>;
}) {
  const [reason, setReason] = useState('');
  const [notifyLandlord, setNotifyLandlord] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      listingId: listing.id,
      mode,
      reason: reason.trim(),
      notifyLandlord,
    };
    const validationError = validateListingModerationInput(payload);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    await onConfirm(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-listing-moderation-reason"
          className="mb-1.5 block text-xs font-bold text-text-primary"
        >
          {mode === 'force_hide' ? 'Lý do cưỡng chế ẩn tin' : 'Ghi chú khôi phục hiển thị'}{' '}
          <span className="text-danger">*</span>
        </label>
        <textarea
          id="admin-listing-moderation-reason"
          rows={4}
          value={reason}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            setError('');
            setReason(event.target.value);
          }}
          placeholder={
            mode === 'force_hide'
              ? 'VD: Tin đăng có hình ảnh sai lệch so với thực tế kiểm tra và có dấu hiệu yêu cầu đặt cọc ngoài hệ thống.'
              : 'VD: Chủ trọ đã cập nhật đúng ảnh thực tế và xác nhận cam kết biểu phí điện nước minh bạch.'
          }
          className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
        />
        <p className="mt-1 text-[11px] text-text-muted">
          Tối thiểu {MIN_LISTING_MODERATION_REASON_LENGTH} ký tự. Quyết định sẽ được ghi vào lịch sử kiểm duyệt.
        </p>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-subtle bg-canvas/60 px-3.5 py-2.5 text-xs text-text-secondary">
        <input
          type="checkbox"
          checked={notifyLandlord}
          onChange={(event) => setNotifyLandlord(event.target.checked)}
          className="h-4 w-4 rounded border-border-subtle text-brand-500 focus:ring-brand-500"
        />
        <span>Gửi thông báo giải trình tới chủ trọ ({listing.landlord.fullName})</span>
      </label>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Hủy
        </Button>
        <Button
          type="submit"
          variant={mode === 'restore' ? 'eco' : 'primary'}
          size="sm"
          isLoading={isPending}
          className={
            mode === 'force_hide' ? 'gap-1.5 bg-danger hover:bg-red-600' : 'gap-1.5'
          }
        >
          {mode === 'force_hide' ? (
            <EyeOff className="h-3.5 w-3.5" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          {mode === 'force_hide' ? 'Xác nhận ẩn tin đăng' : 'Xác nhận khôi phục'}
        </Button>
      </div>
    </form>
  );
}

export function AdminListingActionModal({
  isOpen,
  listing,
  mode,
  isPending,
  onClose,
  onConfirm,
}: AdminListingActionModalProps) {
  if (!listing) {
    return null;
  }

  const title =
    mode === 'force_hide'
      ? `Cưỡng chế ẩn tin đăng ${listing.code}`
      : `Khôi phục hiển thị tin đăng ${listing.code}`;

  const description =
    mode === 'force_hide'
      ? `Tin "${listing.title}" sẽ ngừng hiển thị ngay lập tức trên mục tìm phòng sinh viên.`
      : `Tin "${listing.title}" sẽ được mở hiển thị lại cho người thuê.`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="md"
    >
      <AdminListingActionForm
        key={`${listing.id}-${mode}-${isOpen ? 'open' : 'closed'}`}
        listing={listing}
        mode={mode}
        isPending={isPending}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    </Modal>
  );
}

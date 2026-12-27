import { useState, type FormEvent } from 'react';
import { AlertTriangle, Bell, Lock, Unlock } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import type { AdminUserActionModalProps } from '../types';
import { validateUserActionInput } from '../utils/userHelpers';

function AdminUserActionForm({
  user,
  mode,
  isPending,
  onClose,
  onConfirm,
}: Omit<AdminUserActionModalProps, 'isOpen' | 'user'> & {
  user: NonNullable<AdminUserActionModalProps['user']>;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      userId: user.id,
      mode,
      lockType: mode === 'lock' ? ('permanently_locked' as const) : undefined,
      reason: reason.trim(),
    };
    const validationError = validateUserActionInput(payload);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    await onConfirm(payload);
  };

  const submitLabel =
    mode === 'lock'
      ? 'Xác nhận khóa'
      : mode === 'unlock'
        ? 'Xác nhận mở khóa'
        : 'Gửi cảnh cáo';

  const submitIcon =
    mode === 'lock' ? (
      <Lock className="h-3.5 w-3.5" />
    ) : mode === 'unlock' ? (
      <Unlock className="h-3.5 w-3.5" />
    ) : (
      <Bell className="h-3.5 w-3.5" />
    );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {mode === 'lock' && (
        <p className="rounded-xl border border-warning-border bg-warning-soft/70 px-3.5 py-2.5 text-xs text-warning-text">
          Hệ thống sẽ chuyển trạng thái tài khoản sang <strong>LOCKED</strong> và thu hồi toàn bộ
          phiên đăng nhập (refresh sessions) đang hoạt động.
        </p>
      )}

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
          htmlFor="admin-user-action-reason"
          className="mb-1.5 block text-xs font-bold text-text-primary"
        >
          {mode === 'unlock' ? 'Ghi chú mở khóa (tùy chọn)' : 'Lý do xử lý'}{' '}
          {mode !== 'unlock' && <span className="text-danger">*</span>}
        </label>
        <textarea
          id="admin-user-action-reason"
          rows={3}
          value={reason}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            setError('');
            setReason(event.target.value);
          }}
          placeholder={
            mode === 'lock'
              ? 'VD: Xác minh có dấu hiệu thu cọc ngoài hệ thống từ khiếu nại #KN-104.'
              : mode === 'unlock'
                ? 'VD: Đã hoàn tất đối soát chứng từ, chủ trọ khắc phục đầy đủ.'
                : 'VD: Nhắc nhở phản hồi yêu cầu sửa chữa phòng P.201 trong 24 giờ.'
          }
          className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
        />
        <p className="mt-1 text-[11px] text-text-muted">
          {mode === 'unlock'
            ? 'Tùy chọn (tối đa 1000 ký tự). Thao tác sẽ được lưu vào nhật ký bất biến.'
            : 'Tối thiểu 5 ký tự. Thao tác sẽ được lưu vào nhật ký bất biến.'}
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Hủy
        </Button>
        <Button
          type="submit"
          variant={mode === 'unlock' ? 'eco' : 'primary'}
          size="sm"
          isLoading={isPending}
          className={
            mode === 'lock' ? 'gap-1.5 bg-danger hover:bg-red-600' : 'gap-1.5'
          }
        >
          {submitIcon}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function AdminUserActionModal({
  isOpen,
  user,
  mode,
  isPending,
  onClose,
  onConfirm,
}: AdminUserActionModalProps) {
  if (!user) {
    return null;
  }

  const title =
    mode === 'lock'
      ? `Khóa tài khoản ${user.fullName}`
      : mode === 'unlock'
        ? `Mở khóa tài khoản ${user.fullName}`
        : `Gửi cảnh cáo tới ${user.fullName}`;

  const description =
    mode === 'lock'
      ? `Mã tài khoản ${user.accountCode}. Nhập lý do khóa để ghi vào nhật ký kiểm toán bất biến.`
      : mode === 'unlock'
        ? `Tài khoản ${user.accountCode} sẽ được khôi phục quyền truy cập (accountStatus = ACTIVE). Cờ hiển thị phòng (visibilityStatus/adminLocked) không tự động thay đổi.`
        : `Gửi thông báo nhắc nhở trực tiếp tới ${user.email} và lưu lịch sử vi phạm.`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      size="md"
    >
      <AdminUserActionForm
        key={`${user.id}-${mode}-${isOpen ? 'open' : 'closed'}`}
        user={user}
        mode={mode}
        isPending={isPending}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    </Modal>
  );
}

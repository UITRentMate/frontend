import { useState, type FormEvent } from 'react';
import { AlertTriangle, Bell, Lock, Unlock } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import {
  ADMIN_USER_LOCK_OPTIONS,
  MIN_USER_ACTION_REASON_LENGTH,
} from '../constants';
import type { AdminUserActionModalProps, AdminUserLockType } from '../types';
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
  const [lockType, setLockType] = useState<AdminUserLockType>('temp_locked_7d');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      userId: user.id,
      mode,
      lockType: mode === 'lock' ? lockType : undefined,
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
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-xs font-bold text-text-primary">
            Hình thức khóa tài khoản
          </legend>
          {ADMIN_USER_LOCK_OPTIONS.map((option) => {
            const isSelected = lockType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setLockType(option.id)}
                className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  isSelected
                    ? option.id === 'permanently_locked'
                      ? 'border-danger bg-danger-soft/70'
                      : 'border-brand-500 bg-brand-50/70'
                    : 'border-border-subtle bg-white hover:bg-canvas/60'
                }`}
              >
                <span
                  className={`text-xs font-bold ${
                    isSelected && option.id === 'permanently_locked'
                      ? 'text-danger'
                      : isSelected
                        ? 'text-brand-700'
                        : 'text-text-primary'
                  }`}
                >
                  {option.label}
                </span>
                <span className="mt-0.5 text-[11px] text-text-muted">
                  {option.description}
                </span>
              </button>
            );
          })}
        </fieldset>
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
          {mode === 'unlock' ? 'Ghi chú mở khóa' : 'Lý do xử lý'}{' '}
          <span className="text-danger">*</span>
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
          Tối thiểu {MIN_USER_ACTION_REASON_LENGTH} ký tự. Thao tác sẽ được lưu vào nhật ký bất biến.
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
      ? `Mã tài khoản ${user.accountCode}. Chọn hình thức khóa và nhập lý do để ghi vào nhật ký kiểm toán.`
      : mode === 'unlock'
        ? `Tài khoản ${user.accountCode} sẽ được khôi phục quyền truy cập và hiển thị phòng trống.`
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

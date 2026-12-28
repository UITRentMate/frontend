import React, { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { validateResidentIdentifier } from '@/features/contract-residents/utils/validation';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';

import type { LiveAddResidentModalProps } from '../types';

export const AddResidentModal: React.FC<LiveAddResidentModalProps> = ({
  isOpen,
  contracts,
  initialContractId,
  isPending,
  serverError,
  onClose,
  onSubmit,
}) => {
  const [selectedContractId, setSelectedContractId] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const matched =
      initialContractId && contracts.some((c) => c.id === initialContractId)
        ? initialContractId
        : (contracts[0]?.id ?? '');
    setSelectedContractId(matched);
    setIdentifier('');
    setLocalError('');
  }, [isOpen, initialContractId, contracts]);

  if (!isOpen) {
    return null;
  }

  const displayError = localError || serverError;

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    if (!selectedContractId) {
      setLocalError('Vui lòng chọn hợp đồng đang hiệu lực để gửi lời mời.');
      return;
    }
    const err = validateResidentIdentifier(identifier);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    onSubmit({ contractId: selectedContractId, identifier: identifier.trim() });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isPending) onClose();
      }}
      title="Mời Người Ở Cùng Vào Hợp Đồng"
      description="Gửi lời mời xác nhận qua tài khoản RentMate (hiệu lực 72 giờ)"
      size="lg"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            form="invite-resident-form"
            variant="primary"
            isLoading={isPending}
            disabled={contracts.length === 0 || isPending}
            className="gap-1.5"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Gửi lời mời (72h)
          </Button>
        </div>
      }
    >
      <form
        id="invite-resident-form"
        onSubmit={handleFormSubmit}
        noValidate
        className="flex flex-col gap-4 text-xs [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']"
      >
        <section>
          <h3>Lưu ý quy trình mời</h3>
          <p className="rounded-sm border border-border-subtle bg-canvas/50 px-3.5 py-2.5 leading-relaxed text-text-secondary">
            Hệ thống không tự thêm trực tiếp cư dân mà gửi lời mời đến tài khoản RentMate tương ứng.
            Trạng thái sau khi gửi: <strong className="text-text-primary">Chờ xác nhận trong 72 giờ</strong>{' '}
            tại mục <em>Hộp thư lời mời ở cùng</em>.
          </p>
        </section>

        <section>
          <h3>Thông tin hợp đồng &amp; người được mời</h3>
          {contracts.length === 0 ? (
            <p className="rounded-sm border border-border-subtle bg-canvas/50 p-3.5 text-text-muted">
              Khu trọ này chưa có hợp đồng đang hiệu lực nào để gửi lời mời ở cùng.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              <div className="space-y-1">
                <label
                  htmlFor="invite-resident-contract"
                  className="block text-xs font-semibold text-text-primary"
                >
                  Hợp đồng / Phòng tiếp nhận *
                </label>
                <select
                  id="invite-resident-contract"
                  value={selectedContractId}
                  onChange={(event) => setSelectedContractId(event.target.value)}
                  className="h-10 w-full cursor-pointer rounded-sm border border-border-subtle bg-white px-3 text-xs font-medium text-text-primary focus:border-brand-500 focus:outline-none"
                >
                  {contracts.map((contract) => (
                    <option key={contract.id} value={contract.id}>
                      Phòng {contract.room?.roomCode ?? contract.roomId.slice(0, 8)} —{' '}
                      {formatContractCode(contract.id)} (Chủ HĐ:{' '}
                      {contract.tenant?.fullName ?? 'Người thuê chính'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="invite-resident-identifier"
                  className="block text-xs font-semibold text-text-primary"
                >
                  Email hoặc số điện thoại tài khoản RentMate *
                </label>
                <input
                  id="invite-resident-identifier"
                  type="text"
                  value={identifier}
                  onChange={(event) => {
                    setIdentifier(event.target.value);
                    if (localError) setLocalError('');
                  }}
                  placeholder="VD: 0912345678 hoặc tenant@example.com"
                  className="h-10 w-full rounded-sm border border-border-subtle bg-white px-3 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none"
                />
                <p className="text-[11px] text-text-muted">
                  Tài khoản người được mời cần đã đăng ký trên RentMate.
                </p>
              </div>
            </div>
          )}
        </section>

        {displayError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {displayError}
          </p>
        )}
      </form>
    </Modal>
  );
};

import React, { useEffect, useState } from 'react';
import { Clock, UserPlus, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { validateResidentIdentifier } from '@/features/contract-residents/utils/validation';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';

export interface LiveAddResidentModalProps {
  isOpen: boolean;
  contracts: ContractDetailDTO[];
  initialContractId?: string;
  isPending: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (vars: { contractId: string; identifier: string }) => void;
}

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
      size="lg"
      showCloseButton={false}
      ariaLabel="Mời cư dân ở cùng qua email hoặc số điện thoại"
      bodyClassName="p-0"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-base font-bold text-text-primary">
            Mời người ở cùng vào hợp đồng
          </h2>
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-text-muted hover:bg-slate-100 hover:text-text-primary cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4 px-6 py-5 text-xs" noValidate>
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-amber-900">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            Hệ thống không tự thêm trực tiếp cư dân mà gửi lời mời đến tài khoản RentMate tương ứng.
            Trạng thái sau khi gửi: <strong>Chờ xác nhận trong 72 giờ</strong>. Người được mời xác
            nhận tại mục <em>Hộp thư lời mời ở cùng</em>.
          </p>
        </div>

        {contracts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-text-secondary">
            Khu trọ này chưa có hợp đồng ACTIVE nào để gửi lời mời ở cùng.
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor="invite-resident-contract"
                className="block font-semibold text-text-primary"
              >
                Hợp đồng / Phòng tiếp nhận
              </label>
              <select
                id="invite-resident-contract"
                value={selectedContractId}
                onChange={(event) => setSelectedContractId(event.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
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

            <div className="space-y-1.5">
              <label
                htmlFor="invite-resident-identifier"
                className="block font-semibold text-text-primary"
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
                placeholder="ví dụ: 0912345678 hoặc tenant@example.com"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
              />
            </div>
          </>
        )}

        {displayError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {displayError}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <Button type="button" variant="ghost" disabled={isPending} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isPending}
            disabled={contracts.length === 0 || isPending}
          >
            <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Gửi lời mời (72h)
          </Button>
        </div>
      </form>
    </Modal>
  );
};

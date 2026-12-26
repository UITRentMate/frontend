import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import { terminationLiquidationApi } from '@/features/termination-liquidation/api/terminationLiquidationApi';
import type { LiquidationTargetRoomStatus } from '@/features/termination-liquidation/types';
import { useAuth } from '@/hooks/useAuth';
import { validateImageUploadFile } from '@/utils/contractValidators';

export interface UnilateralTerminationModalLiveProps {
  contract: ContractDetailDTO | null;
  onClose: () => void;
  onSuccessNotice: (message: string) => void;
}

export const UnilateralTerminationModal: React.FC<UnilateralTerminationModalLiveProps> = ({
  contract,
  onClose,
  onSuccessNotice,
}) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [reason, setReason] = useState('');
  const [targetRoomStatus, setTargetRoomStatus] =
    useState<LiquidationTargetRoomStatus>('VACANT');
  const [inspectionPhoto, setInspectionPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!inspectionPhoto) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(inspectionPhoto);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [inspectionPhoto]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!contract || !inspectionPhoto) {
        throw new Error('Vui lòng đính kèm ảnh kiểm tra thực địa.');
      }
      return terminationLiquidationApi.unilateralLiquidate(contract.id, {
        unilateralReason: reason.trim(),
        targetRoomStatus,
        inspectionPhoto,
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
        queryClient.invalidateQueries({
          queryKey: contractsDepositsKeys.detail(userId, contract!.id),
        }),
        queryClient.invalidateQueries({ queryKey: landlordRoomKeys.user(userId) }),
      ]);
      setLocalError('');
      onSuccessNotice('Đã thực hiện đơn phương thanh lý hợp đồng.');
      onClose();
    },
    onError: (err: Error) => {
      setLocalError(err.message || 'Không thể đơn phương thanh lý hợp đồng.');
    },
  });

  if (!contract) {
    return null;
  }

  const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    if (reason.trim().length < 10) {
      setLocalError('Lý do đơn phương thanh lý phải từ 10 đến 1000 ký tự.');
      return;
    }
    if (!inspectionPhoto) {
      setLocalError('Bắt buộc tải lên ảnh kiểm tra phòng hiện trạng.');
      return;
    }
    setLocalError('');
    mutation.mutate();
  };

  return (
    <Modal
      isOpen={Boolean(contract)}
      onClose={() => {
        if (!mutation.isPending) onClose();
      }}
      size="lg"
      showCloseButton={false}
      ariaLabel={`Đơn phương thanh lý hợp đồng phòng ${roomCode}`}
      bodyClassName="p-0"
    >
      <div className="flex items-start justify-between gap-4 border-b border-rose-100 bg-rose-50/60 px-6 py-5">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-lg font-bold text-rose-900">
              Đơn phương thanh lý — Phòng {roomCode} ({formatContractCode(contract.id)})
            </h2>
            <p className="mt-0.5 text-xs text-rose-700">
              Chỉ thực hiện được sau khi hết hạn 5 ngày phản hồi bảng thanh lý mà người thuê không
              xác nhận.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-xl p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-6 text-xs" noValidate>
        {localError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 font-medium text-rose-700"
          >
            {localError}
          </div>
        )}

        <div>
          <label
            htmlFor="unilateral-reason-input"
            className="mb-1 block font-semibold text-text-primary"
          >
            Lý do đơn phương thanh lý (10–1000 ký tự) *
          </label>
          <textarea
            id="unilateral-reason-input"
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Ví dụ: Quá hạn 5 ngày người thuê không phản hồi bảng thanh lý..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-text-primary"
          />
        </div>

        <div>
          <label
            htmlFor="unilateral-room-status"
            className="mb-1 block font-semibold text-text-primary"
          >
            Trạng thái phòng sau thu hồi
          </label>
          <select
            id="unilateral-room-status"
            value={targetRoomStatus}
            onChange={(event) =>
              setTargetRoomStatus(event.target.value as LiquidationTargetRoomStatus)
            }
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold"
          >
            <option value="VACANT">Trống sẵn sàng cho thuê (VACANT)</option>
            <option value="MAINTENANCE">Bảo trì sửa chữa (MAINTENANCE)</option>
          </select>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-text-primary">Ảnh kiểm tra hiện trạng phòng *</p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              if (!file) return;
              const err = validateImageUploadFile(file, 'Ảnh kiểm tra hiện trạng');
              if (err) {
                setLocalError(err);
                event.target.value = '';
                return;
              }
              setLocalError('');
              setInspectionPhoto(file);
            }}
            className="text-xs"
          />
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Xem trước ảnh kiểm tra phòng"
              className="h-36 rounded-lg border border-slate-200 object-cover"
            />
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="ghost"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={mutation.isPending}
            className="bg-rose-600 hover:bg-rose-700"
          >
            Xác nhận đơn phương thanh lý
          </Button>
        </div>
      </form>
    </Modal>
  );
};

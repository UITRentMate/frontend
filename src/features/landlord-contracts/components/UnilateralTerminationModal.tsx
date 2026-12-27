import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { formatContractCode } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import { terminationLiquidationApi } from '@/features/termination-liquidation/api/terminationLiquidationApi';
import type { LiquidationTargetRoomStatus } from '@/features/termination-liquidation/types';
import { useAuth } from '@/hooks/useAuth';
import { validateImageUploadFile } from '@/utils/contractValidators';

import type { UnilateralTerminationModalLiveProps } from '../types';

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
      title={`Đơn Phương Thanh Lý — Phòng ${roomCode}`}
      description={formatContractCode(contract.id)}
      size="lg"
      bodyClassName="p-5 max-h-none"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            form="unilateral-termination-form"
            variant="primary"
            isLoading={mutation.isPending}
            className="bg-danger hover:opacity-90"
          >
            Xác nhận đơn phương thanh lý
          </Button>
        </div>
      }
    >
      <form
        id="unilateral-termination-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 text-xs [&_section+section]:border-t [&_section+section]:border-border-subtle [&_section+section]:pt-3.5 [&_h3]:mb-3 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2 [&_h3]:font-heading [&_h3]:text-xs/[18px] [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:uppercase [&_h3]:before:h-[15px] [&_h3]:before:w-1.5 [&_h3]:before:shrink-0 [&_h3]:before:rounded-pill [&_h3]:before:bg-brand-500 [&_h3]:before:content-['']"
      >
        <section>
          <h3>Điều kiện áp dụng</h3>
          <p className="rounded-sm border border-danger-border bg-danger-soft px-3.5 py-2.5 text-danger">
            Chỉ thực hiện được sau khi hết hạn 5 ngày phản hồi bảng thanh lý mà người thuê không xác
            nhận.
          </p>
        </section>

        <section>
          <h3>Lý do &amp; Trạng thái thu hồi</h3>
          <div className="space-y-3">
            <div>
              <label
                htmlFor="unilateral-reason-input"
                className="mb-1 block text-xs font-semibold text-text-primary"
              >
                Lý do đơn phương thanh lý (10–1000 ký tự) *
              </label>
              <textarea
                id="unilateral-reason-input"
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="VD: Quá hạn 5 ngày người thuê không phản hồi bảng thanh lý..."
                className="w-full rounded-sm border border-border-subtle bg-white px-3 py-2 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="unilateral-room-status"
                className="mb-1 block text-xs font-semibold text-text-primary"
              >
                Trạng thái phòng sau thu hồi
              </label>
              <select
                id="unilateral-room-status"
                value={targetRoomStatus}
                onChange={(event) =>
                  setTargetRoomStatus(event.target.value as LiquidationTargetRoomStatus)
                }
                className="h-10 w-full cursor-pointer rounded-sm border border-border-subtle bg-white px-3 text-xs font-medium text-text-primary focus:border-brand-500 focus:outline-none"
              >
                <option value="VACANT">Trống sẵn sàng cho thuê (VACANT)</option>
                <option value="MAINTENANCE">Bảo trì sửa chữa (MAINTENANCE)</option>
              </select>
            </div>
          </div>
        </section>

        <section>
          <h3>Ảnh kiểm tra hiện trạng phòng</h3>
          <div className="space-y-2.5 rounded-sm border border-dashed border-border-subtle bg-canvas/30 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-text-muted">Hỗ trợ JPEG, PNG, WebP (≤ 5MB).</span>
              <label className="inline-flex h-8 cursor-pointer items-center rounded-sm border border-border-subtle bg-white px-3 text-xs font-semibold text-brand-500 hover:bg-canvas">
                <span>Chọn ảnh hiện trạng</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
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
                />
              </label>
            </div>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Xem trước ảnh kiểm tra phòng"
                className="h-36 rounded-sm border border-border-subtle object-cover"
              />
            )}
          </div>
        </section>

        {localError && (
          <p role="alert" className="text-xs font-medium text-danger">
            {localError}
          </p>
        )}
      </form>
    </Modal>
  );
};

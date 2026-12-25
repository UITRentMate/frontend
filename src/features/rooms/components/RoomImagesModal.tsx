import { useRef, useState } from 'react';

import { Button, Modal } from '@/components/ui';
import type { BatchUploadResponse } from '@/features/media-uploads/types';
import { validateRoomImageBatch } from '@/features/media-uploads/utils/validation';

import type { ManagedRoom } from '../types';

export interface RoomImagesModalProps {
  room: ManagedRoom;
  isLoadingDetail: boolean;
  detailError?: string;
  onRetryDetail?: () => void;
  isUploading: boolean;
  isDeletingImageId: string | null;
  error: string;
  lastUploadResult: BatchUploadResponse | null;
  onClose: () => void;
  onUploadBatch: (files: File[]) => void;
  onDeleteImage: (imageId: string) => void;
}

export function RoomImagesModal({
  room,
  isLoadingDetail,
  detailError = '',
  onRetryDetail,
  isUploading,
  isDeletingImageId,
  error,
  lastUploadResult,
  onClose,
  onUploadBatch,
  onDeleteImage,
}: RoomImagesModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState('');
  const images = room.images ?? [];
  const remainingSlots = Math.max(0, 10 - images.length);
  const isBusy = isUploading || isDeletingImageId !== null;

  const handleFilesSelected = (fileList: FileList | null) => {
    setLocalError('');
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    if (files.length > remainingSlots) {
      setLocalError(
        `Phòng chỉ còn trống ${remainingSlots} slot ảnh (tối đa 10 ảnh/phòng).`,
      );
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    const validationErr = validateRoomImageBatch(files);
    if (validationErr) {
      setLocalError(validationErr);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    onUploadBatch(files);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Quản lý ảnh phòng — ${room.code}`}
      description={`Tối đa 10 ảnh (JPEG/PNG/WebP, mỗi ảnh <= 5MB). Hiện có ${images.length}/10 ảnh.`}
      size="2xl"
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-brand-200 bg-brand-50/40 p-4">
          <div className="text-xs text-text-secondary">
            <strong className="block font-semibold text-text-primary">
              Tải lên nhiều ảnh cùng lúc (Partial Success)
            </strong>
            <span>
              Còn lại <strong>{remainingSlots}</strong> slot ảnh. Các ảnh hợp lệ vẫn được lưu kể cả khi một số file lỗi.
            </span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
          <Button
            type="button"
            size="sm"
            isLoading={isUploading}
            disabled={isBusy || remainingSlots === 0 || isLoadingDetail || Boolean(detailError)}
            onClick={() => inputRef.current?.click()}
          >
            Chọn ảnh tải lên
          </Button>
        </div>

        {localError && (
          <p role="alert" className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger">
            {localError}
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger">
            {error}
          </p>
        )}

        {lastUploadResult && (
          <div
            role="status"
            className={`space-y-2 rounded-lg border p-3 text-xs ${
              lastUploadResult.summary.succeeded === 0
                ? 'border-danger-border bg-danger-soft/50'
                : lastUploadResult.summary.failed > 0
                  ? 'border-warning-border bg-warning-soft/60'
                  : 'border-success-border bg-success-soft/60'
            }`}
          >
            <p className="font-semibold text-text-primary">
              Kết quả tải ảnh: {lastUploadResult.summary.succeeded}/
              {lastUploadResult.summary.totalRequested} thành công,{' '}
              {lastUploadResult.summary.failed} thất bại (còn{' '}
              {lastUploadResult.summary.remainingSlots} slot).
            </p>
            {lastUploadResult.failed.length > 0 && (
              <ul className="list-disc space-y-1 pl-4 text-danger">
                {lastUploadResult.failed.map((item) => (
                  <li key={`${item.index}-${item.originalName}`}>
                    <strong>{item.originalName}:</strong> {item.message} ({item.code})
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {isLoadingDetail ? (
          <p className="py-6 text-center text-xs text-text-muted">Đang tải danh sách ảnh phòng...</p>
        ) : detailError ? (
          <div role="alert" className="space-y-2 py-6 text-center text-xs">
            <p className="font-medium text-danger">{detailError}</p>
            {onRetryDetail && (
              <Button type="button" size="sm" variant="outline" onClick={onRetryDetail}>
                Thử lại
              </Button>
            )}
          </div>
        ) : images.length === 0 ? (
          <p className="py-6 text-center text-xs text-text-muted">
            Phòng này chưa có hình ảnh nào. Hãy tải lên ảnh thực tế để thu hút người thuê.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((image, idx) => (
              <figure
                key={image.id}
                className="group relative overflow-hidden rounded-lg border border-border-subtle bg-canvas"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={image.imageUrl}
                    alt={`Ảnh ${idx + 1} của phòng ${room.code}`}
                    className="size-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-[11px]">
                  <span className="text-text-muted">
                    {idx === 0 ? 'Ảnh bìa' : `Ảnh #${idx + 1}`}
                  </span>
                  <button
                    type="button"
                    disabled={isBusy}
                    aria-label={`Xóa ảnh ${idx + 1} của phòng ${room.code}`}
                    onClick={() => onDeleteImage(image.id)}
                    className="cursor-pointer font-semibold text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDeletingImageId === image.id ? 'Đang xóa...' : 'Xóa'}
                  </button>
                </div>
              </figure>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

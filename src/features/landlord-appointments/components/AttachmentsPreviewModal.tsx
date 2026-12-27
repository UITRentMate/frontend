import { landlordAppointmentAssets } from '@/assets/landlord-appointments';
import { Button, Modal } from '@/components/ui';

import type { AttachmentsPreviewModalProps } from '../types';

export function AttachmentsPreviewModal({ request, onClose }: AttachmentsPreviewModalProps) {
  return (
    <Modal
      isOpen={request !== null}
      onClose={onClose}
      title={request ? `Tài liệu xác minh — ${request.applicantName}` : 'Tài liệu đính kèm'}
      description={
        request
          ? `Hồ sơ thuê ${request.roomCode} • Độ tin cậy hồ sơ ${request.reliabilityScore}%`
          : undefined
      }
      size="lg"
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        {request && request.attachments.length === 0 && (
          <div className="rounded-[12px] border border-border-subtle bg-canvas p-4 text-xs text-text-muted space-y-1.5">
            <p className="font-semibold text-text-primary">
              Hồ sơ chưa có tài liệu đính kèm trên hệ thống yêu cầu thuê.
            </p>
            <p>Hình thức: {request.occupation}</p>
            {request.note && <p>Lời nhắn: {request.note}</p>}
          </div>
        )}
        {request?.attachments.map((file) => (
          <div
            key={file.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border
              border-border-subtle bg-canvas p-4"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-success-soft">
                <img
                  src={landlordAppointmentAssets.shieldVerifiedIcon}
                  alt=""
                  className="h-[16px] w-[16px]"
                />
              </span>
              <div>
                <p className="text-sm font-bold text-text-primary">{file.label}</p>
                <p className="text-xs text-text-muted">Mã định danh: {file.code}</p>
                <p className="mt-0.5 text-[11px] font-medium text-secondary-600">
                  {file.verifiedAt}
                </p>
              </div>
            </div>
            <span className="rounded-pill border border-success-border bg-success-soft px-2.5 py-0.5 text-[11px] font-bold text-secondary-600">
              Hợp lệ
            </span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

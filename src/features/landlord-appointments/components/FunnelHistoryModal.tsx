import { Button, Modal } from '@/components/ui';

import type { FunnelHistoryModalProps } from '../types';

export function FunnelHistoryModal({ isOpen, logs, onClose }: FunnelHistoryModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nhật ký phễu tiếp nhận & điều phối"
      description="Theo dõi lịch sử duyệt yêu cầu thuê, nhắc cọc 24h và xác nhận lịch hẹn xem phòng."
      size="xl"
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        {logs.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col gap-1 rounded-[12px] border border-border-subtle bg-canvas p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-pill px-2.5 py-0.5 text-[11px] font-bold ${
                  entry.category === 'request'
                    ? 'bg-brand-50 text-brand-500'
                    : entry.category === 'deposit'
                      ? 'bg-warning-soft text-warning'
                      : 'bg-success-soft text-secondary-500'
                }`}
              >
                {entry.category === 'request'
                  ? 'Yêu cầu thuê'
                  : entry.category === 'deposit'
                    ? 'Giữ chỗ cọc'
                    : 'Lịch hẹn'}
              </span>
              <span className="text-[11px] font-medium text-text-muted">{entry.timestamp}</span>
            </div>
            <p className="text-sm font-bold text-text-primary">{entry.title}</p>
            <p className="text-xs text-text-muted">{entry.detail}</p>
          </div>
        ))}
      </div>
    </Modal>
  );
}

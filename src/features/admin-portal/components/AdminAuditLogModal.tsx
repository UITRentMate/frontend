import { Modal } from '@/components/ui';

import type { AdminAuditLogModalProps } from '../types';

const STATUS_BADGE_MAP = {
  success: 'border-success-border bg-success-soft text-secondary-700',
  warning: 'border-warning-border bg-warning-soft text-warning-text',
  danger: 'border-danger-border bg-danger-soft text-danger',
} as const;

export function AdminAuditLogModal({ isOpen, logs, onClose }: AdminAuditLogModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nhật ký Hoạt động Quản trị"
      description="Luồng thao tác phê duyệt và kiểm soát gần đây trên hệ thống."
      size="2xl"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-subtle text-[11px] font-bold uppercase tracking-wider text-text-muted">
              <th className="py-2.5 pr-3">Thời gian</th>
              <th className="py-2.5 pr-3">Tác nhân</th>
              <th className="py-2.5 pr-3">Hành động</th>
              <th className="py-2.5 pr-3">Đối tượng</th>
              <th className="py-2.5 text-right">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((entry) => (
              <tr key={entry.id}>
                <td className="whitespace-nowrap py-3 pr-3 text-text-muted">{entry.timeLabel}</td>
                <td className="whitespace-nowrap py-3 pr-3 font-semibold text-text-primary">
                  {entry.actorName}
                </td>
                <td className="py-3 pr-3">
                  <p className="font-semibold text-text-primary">{entry.actionTitle}</p>
                  <p className="text-[11px] text-text-muted">{entry.actionDetail}</p>
                </td>
                <td className="py-3 pr-3 text-text-secondary">{entry.targetLabel}</td>
                <td className="whitespace-nowrap py-3 text-right">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_MAP[entry.status]}`}
                  >
                    {entry.statusLabel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

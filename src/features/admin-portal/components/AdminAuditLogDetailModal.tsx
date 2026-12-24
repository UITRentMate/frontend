import { ArrowRight, ExternalLink, Laptop, ShieldCheck } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import { ADMIN_AUDIT_CATEGORY_LABELS } from '../constants';
import type { AdminAuditLogDetailModalProps } from '../types';

export function AdminAuditLogDetailModal({
  log,
  onClose,
  onViewActor,
  onOpenTarget,
}: AdminAuditLogDetailModalProps) {
  if (!log) {
    return null;
  }

  return (
    <Modal
      isOpen={Boolean(log)}
      onClose={onClose}
      title={`${log.eventCode} — ${log.actionTitle}`}
      description={`${log.dateLabel} lúc ${log.timeLabel} (GMT+7) • Nhóm: ${ADMIN_AUDIT_CATEGORY_LABELS[log.category]}`}
      size="lg"
    >
      <div className="flex flex-col gap-4 text-xs">
        <div className="flex items-center gap-2 rounded-xl border border-success-border bg-success-soft px-3.5 py-2.5 text-secondary-700">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Bản ghi kiểm toán bất biến — chỉ phục vụ đối soát và truy vết.</span>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-canvas/50 p-4 sm:grid-cols-2">
          <div>
            <dt className="text-[11px] text-text-muted">Tài khoản thực hiện</dt>
            <dd className="mt-0.5 font-bold text-text-primary">
              {log.actorName}{' '}
              <span className="font-mono font-medium text-text-muted">
                ({log.actorCode})
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-text-muted">Vai trò</dt>
            <dd className="mt-0.5 font-semibold text-text-primary">{log.actorRole}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-text-muted">Đối tượng liên quan</dt>
            <dd className="mt-0.5 font-mono font-bold text-brand-700">
              {log.targetCode}{' '}
              <span className="font-sans font-normal text-text-secondary">
                • {log.targetMeta}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-text-muted">Địa chỉ IP & Thiết bị</dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-text-primary">
              <span>{log.ipAddress}</span>
              <span className="inline-flex items-center gap-1 font-sans text-text-muted">
                <Laptop className="h-3 w-3" />
                {log.deviceLabel}
              </span>
            </dd>
          </div>
        </dl>

        <div>
          <p className="font-bold text-text-primary">Mô tả chi tiết</p>
          <p className="mt-1 rounded-xl border border-border-subtle bg-white p-3.5 leading-relaxed text-text-secondary">
            {log.actionDescription}
          </p>
        </div>

        {log.changes && log.changes.length > 0 && (
          <div>
            <p className="mb-2 font-bold text-text-primary">Thay đổi dữ liệu</p>
            <div className="overflow-hidden rounded-xl border border-border-subtle">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border-subtle bg-canvas/60 text-[11px] font-bold text-text-muted">
                    <th scope="col" className="px-3.5 py-2">Trường dữ liệu</th>
                    <th scope="col" className="px-3.5 py-2">Trước</th>
                    <th scope="col" className="px-3.5 py-2">Sau</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {log.changes.map((change) => (
                    <tr key={change.fieldLabel}>
                      <td className="px-3.5 py-2 font-semibold text-text-primary">
                        {change.fieldLabel}
                      </td>
                      <td className="px-3.5 py-2 text-text-muted">{change.beforeValue}</td>
                      <td className="px-3.5 py-2 font-semibold text-secondary-700">
                        {change.afterValue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {log.targetRouteId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenTarget(log);
              }}
              className="gap-1.5"
            >
              Mở đối tượng
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              onClose();
              onViewActor(log.actorId);
            }}
            className="gap-1.5"
          >
            Xem hồ sơ hoạt động
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Modal>
  );
}

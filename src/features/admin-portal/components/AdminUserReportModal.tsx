import { CheckCircle2, FileText } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import type { AdminUserReportModalProps } from '../types';

export function AdminUserReportModal({
  report,
  onClose,
}: AdminUserReportModalProps) {
  if (!report) {
    return null;
  }

  return (
    <Modal
      isOpen={Boolean(report)}
      onClose={onClose}
      title={`${report.code} — ${report.title}`}
      description={`${
        report.direction === 'sent' ? 'Đối tượng bị khiếu nại' : 'Người gửi'
      }: ${report.counterpartyLabel} • Ngày gửi: ${report.submittedAtLabel}`}
      size="lg"
    >
      <div className="flex flex-col gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              report.tone === 'danger'
                ? 'border-danger-border bg-danger-soft text-danger'
                : report.tone === 'warning'
                  ? 'border-warning-border bg-warning-soft text-warning-text'
                  : 'border-border-subtle bg-slate-50 text-text-secondary'
            }`}
          >
            {report.statusLabel}
          </span>
          <span className="text-text-muted">
            {report.direction === 'sent' ? 'Khiếu nại do tài khoản gửi' : 'Báo cáo / phản ánh nhận được'}
          </span>
        </div>

        <div className="rounded-xl border border-border-subtle bg-canvas/60 p-4">
          <p className="font-bold text-text-primary">Nội dung tóm tắt</p>
          <p className="mt-1.5 leading-relaxed text-text-secondary">{report.summary}</p>
        </div>

        <div>
          <p className="mb-2 font-bold text-text-primary">
            Tài liệu & Bằng chứng đính kèm ({report.evidenceItems.length})
          </p>
          <ul className="flex flex-col gap-2">
            {report.evidenceItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-text-secondary"
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {report.resolutionNote && (
          <div className="flex items-start gap-2.5 rounded-xl border border-success-border bg-success-soft px-3.5 py-3 text-secondary-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">Ghi nhận xử lý</p>
              <p className="mt-0.5">{report.resolutionNote}</p>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
}

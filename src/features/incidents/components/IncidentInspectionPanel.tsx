import { AlertCircle, CheckCircle2, Clock3, RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button, Modal } from '@/components/ui';

import { useInspectIncident } from '../hooks/useIncidentDetail';
import { formatRepairDate, REPAIR_REJECTION_MAX, validateRepairRejection } from '../utils/incidentDetail';
import type { IncidentInspectionProps, InspectionDecision } from '../types';

export const IncidentInspectionPanel = ({ ticket, userId, canInspect }: IncidentInspectionProps) => {
  const [decision, setDecision] = useState<InspectionDecision['kind'] | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string>();
  const [notice, setNotice] = useState('');
  const mutation = useInspectIncident(userId, ticket.id);
  const deadline = formatRepairDate(ticket.autoCloseAt);

  const openDialog = (next: InspectionDecision['kind']) => {
    mutation.reset();
    setReason('');
    setReasonError(undefined);
    setDecision(next);
  };

  const closeDialog = () => {
    if (!mutation.isPending) setDecision(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!decision || !canInspect || ticket.status !== 'AWAITING_CONFIRMATION' || mutation.isPending) return;

    if (decision === 'reject') {
      const error = validateRepairRejection(reason);
      setReasonError(error);
      if (error) {
        event.currentTarget.querySelector('textarea')?.focus();
        return;
      }
    }

    mutation.mutate(decision === 'confirm' ? { kind: 'confirm' } : { kind: 'reject', reason }, {
      onSuccess: () => {
        setNotice(decision === 'confirm' ? 'Đã xác nhận nghiệm thu và đóng phiếu.' : 'Đã gửi yêu cầu xử lý lại cho chủ trọ.');
        setDecision(null);
      },
    });
  };

  return (
    <>
      {notice && <p role="status" className="rounded-md border border-success-border bg-success-soft p-3 text-sm text-secondary-700">{notice}</p>}

      {ticket.status === 'AWAITING_CONFIRMATION' && (
        <section aria-labelledby="incident-inspection-heading" className="space-y-4 rounded-lg border border-warning-border bg-warning-soft p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-warning-border text-warning-text">
              <CheckCircle2 className="size-5" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 id="incident-inspection-heading" className="text-base font-bold">Xác nhận nghiệm thu từ người thuê</h2>
              <p className="text-sm leading-relaxed text-text-secondary">
                Chủ trọ đã đánh dấu hoàn thành xử lý. Bạn hãy kiểm tra kết quả thực tế trước khi xác nhận đóng phiếu.
              </p>
            </div>
          </div>

          {deadline && (
            <p className="flex items-start gap-2 rounded-sm border border-warning-border/70 bg-surface-card px-3 py-2.5 text-xs leading-relaxed text-text-secondary">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-warning-text" aria-hidden="true" />
              <span><strong className="text-text-primary">Hạn nghiệm thu {deadline}</strong> · Phiếu tự động đóng nếu không có phản hồi trong 5 ngày.</span>
            </p>
          )}

          {canInspect ? (
            <div className="flex flex-wrap gap-2.5">
              <Button type="button" onClick={() => openDialog('confirm')} className="min-h-10 gap-2 cursor-pointer">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Nghiệm thu đạt
              </Button>
              <Button type="button" variant="outline" onClick={() => openDialog('reject')} className="min-h-10 gap-2 border-danger-border! text-danger! hover:bg-danger-soft! cursor-pointer">
                <RotateCcw className="size-4" aria-hidden="true" />
                Chưa đạt, yêu cầu xử lý lại
              </Button>
            </div>
          ) : (
            <p className="text-xs font-medium text-text-muted">Chỉ chủ hợp đồng được nghiệm thu kết quả sửa chữa.</p>
          )}
        </section>
      )}

      <Modal
        isOpen={Boolean(decision)}
        onClose={closeDialog}
        title={decision === 'confirm' ? 'Xác nhận nghiệm thu đạt' : 'Yêu cầu xử lý lại'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {ticket.status !== 'AWAITING_CONFIRMATION' ? (
            <p role="status">Phiếu đã chuyển trạng thái. Hãy đóng hộp thoại để xem thông tin mới nhất.</p>
          ) : decision === 'confirm' ? (
            <p>Xác nhận kết quả sửa chữa đạt yêu cầu và đóng phiếu sự cố này.</p>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="incident-rejection-reason" className="block font-semibold">Lý do chưa đạt</label>
                <span id="incident-rejection-counter" className="text-xs text-text-muted">
                  {reason.trim().length}/{REPAIR_REJECTION_MAX} ký tự
                </span>
              </div>
              <textarea
                id="incident-rejection-reason"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setReasonError(undefined);
                }}
                rows={4}
                maxLength={REPAIR_REJECTION_MAX}
                disabled={mutation.isPending}
                aria-required="true"
                aria-invalid={reasonError ? true : undefined}
                aria-describedby={`incident-rejection-counter${reasonError ? ' incident-rejection-error' : ''}`}
                placeholder="Mô tả vấn đề vẫn còn sau khi sửa chữa."
                className="w-full rounded-sm border border-brand-200 p-3 outline-none focus:ring-2 focus:ring-brand-500 aria-invalid:border-danger"
              />
              {reasonError && <p id="incident-rejection-error" role="alert" className="text-xs text-danger">{reasonError}</p>}
            </div>
          )}

          {mutation.error && (
            <p role="alert" className="flex gap-2 rounded-sm bg-danger-soft p-3 text-sm text-text-primary">
              <AlertCircle aria-hidden="true" className="size-4 shrink-0" /> {mutation.error.message || 'Không thể cập nhật phiếu. Vui lòng thử lại.'}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={mutation.isPending} onClick={closeDialog}>Đóng</Button>
            <Button type="submit" disabled={!canInspect || ticket.status !== 'AWAITING_CONFIRMATION'} isLoading={mutation.isPending}>
              {decision === 'confirm' ? 'Xác nhận đóng phiếu' : 'Gửi yêu cầu'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

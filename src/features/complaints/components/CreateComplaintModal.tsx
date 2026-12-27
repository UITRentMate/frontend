import React, { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, X } from 'lucide-react';

import { complaintsManagementApi } from '@/features/complaints-management/api/complaintsManagementApi';
import { complaintsManagementKeys } from '@/features/complaints-management/hooks/complaintsManagementKeys';
import type { ComplaintReasonCode } from '@/features/complaints-management/types';
import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { getContractStatusLabelVi } from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { repairTicketsApi } from '@/features/repair-tickets/api/repairTicketsApi';
import { repairTicketKeys } from '@/features/repair-tickets/hooks/repairTicketKeys';
import { getRepairStatusLabelVi } from '@/features/repair-tickets/utils/pr4bOpsMappers';
import {
  getComplaintReasonLabelVi,
  parseRoomIdFromInput,
  validateCreateComplaintForm,
  validateSingleImageFile,
} from '@/features/repair-tickets/utils/pr4bOpsMappers';
import { useAuth } from '@/hooks/useAuth';

import { Button } from '@/components/ui';

import type { ComplaintTargetMode, CreateComplaintModalProps } from '../types';

const REASON_OPTIONS: readonly ComplaintReasonCode[] = [
  'UNRESOLVED_REPAIR_72H',
  'LIQUIDATION_DISPUTE',
  'FRAUD',
  'ILLEGAL_PRICE_CHANGE',
  'PROPERTY_MISREPRESENTATION',
  'OTHER',
];

export const CreateComplaintModal: React.FC<CreateComplaintModalProps> = ({
  open,
  initialOriginTicketId = '',
  initialContractId = '',
  initialReason = 'OTHER',
  onClose,
  onCreated,
}) => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const isTenant = user?.role === 'tenant';
  const queryClient = useQueryClient();

  const availableReasons = isTenant
    ? REASON_OPTIONS
    : REASON_OPTIONS.filter((code) => code !== 'UNRESOLVED_REPAIR_72H');

  const [targetMode, setTargetMode] = useState<ComplaintTargetMode>('contract');
  const [originTicketId, setOriginTicketId] = useState('');
  const [contractId, setContractId] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [reason, setReason] = useState<ComplaintReasonCode>('OTHER');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<string | null>(null);

  useEffect(() => {
    previewRef.current = evidencePreview;
  }, [evidencePreview]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const safeInitialReason: ComplaintReasonCode =
      !isTenant && initialReason === 'UNRESOLVED_REPAIR_72H' ? 'OTHER' : initialReason;
    let nextNotice: string | null = null;
    if (initialOriginTicketId && isTenant) {
      setTargetMode('ticket');
      setOriginTicketId(initialOriginTicketId);
      setContractId('');
    } else if (initialOriginTicketId && !isTenant) {
      setTargetMode('contract');
      setOriginTicketId('');
      setContractId('');
      nextNotice =
        'Chỉ tài khoản người thuê mới có thể khiếu nại theo phiếu sự cố. Vui lòng chọn hợp đồng hoặc phòng trọ.';
    } else if (initialContractId) {
      setTargetMode('contract');
      setContractId(initialContractId);
      setOriginTicketId('');
    } else {
      setTargetMode('contract');
      setOriginTicketId('');
      setContractId('');
    }
    setRoomInput('');
    setReason(safeInitialReason);
    setSubject('');
    setDescription('');
    setFormError(nextNotice);
    setEvidenceFile(null);
    setEvidencePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [open, isTenant, initialOriginTicketId, initialContractId, initialReason]);

  const ticketsQuery = useQuery({
    queryKey: repairTicketKeys.list(userId, { page: 1, limit: 50 }),
    queryFn: ({ signal }) => repairTicketsApi.list({ page: 1, limit: 50 }, signal),
    enabled: Boolean(open && user?.id && isTenant && targetMode === 'ticket'),
    refetchOnWindowFocus: false,
  });

  const contractsQuery = useQuery({
    queryKey: contractsDepositsKeys.list(userId, { page: 1, pageSize: 50 }),
    queryFn: ({ signal }) => contractsDepositsApi.list({ page: 1, pageSize: 50 }, signal),
    enabled: Boolean(open && user?.id && targetMode === 'contract'),
    refetchOnWindowFocus: false,
  });

  const clearEvidence = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setEvidencePreview(null);
    setEvidenceFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const targetRoomId = targetMode === 'room' ? parseRoomIdFromInput(roomInput) ?? undefined : undefined;
      return complaintsManagementApi.create({
        ...(targetMode === 'ticket' ? { originTicketId } : {}),
        ...(targetMode === 'contract' ? { contractId } : {}),
        ...(targetMode === 'room' ? { targetRoomId } : {}),
        reason,
        subject: subject.trim(),
        description: description.trim(),
        ...(evidenceFile ? { evidence: evidenceFile } : {}),
      });
    },
    onSuccess: async (created) => {
      clearEvidence();
      await queryClient.invalidateQueries({ queryKey: complaintsManagementKeys.lists(userId) });
      if (onCreated) {
        onCreated(created.id);
      } else {
        onClose();
      }
    },
    onError: (err: Error) => {
      setFormError(err.message || 'Không thể gửi khiếu nại.');
    },
  });

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !createMutation.isPending) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, createMutation.isPending, onClose]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      clearEvidence();
      return;
    }
    const err = validateSingleImageFile(file, 'Ảnh bằng chứng');
    if (err) {
      setFormError(err);
      clearEvidence();
      return;
    }
    setFormError(null);
    if (evidencePreview) URL.revokeObjectURL(evidencePreview);
    setEvidenceFile(file);
    setEvidencePreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedRoomId = targetMode === 'room' ? parseRoomIdFromInput(roomInput) : null;
    if (targetMode === 'room' && !parsedRoomId) {
      setFormError('Vui lòng nhập mã phòng hoặc đường dẫn phòng hợp lệ.');
      return;
    }

    if (targetMode === 'ticket' && reason === 'UNRESOLVED_REPAIR_72H') {
      const selectedTicket = (ticketsQuery.data?.items ?? []).find((t) => t.id === originTicketId);
      if (selectedTicket && selectedTicket.status !== 'OPEN') {
        setFormError('Chỉ có thể khiếu nại quá hạn 72 giờ cho phiếu sự cố đang chờ tiếp nhận.');
        return;
      }
      if (
        selectedTicket &&
        !selectedTicket.canEscalateToComplaint &&
        Date.now() - Date.parse(selectedTicket.createdAt) < 72 * 3600_000
      ) {
        setFormError('Phiếu sự cố chưa đủ 72 giờ chờ tiếp nhận để leo thang khiếu nại.');
        return;
      }
    }

    const err = validateCreateComplaintForm({
      ...(targetMode === 'ticket' ? { originTicketId } : {}),
      ...(targetMode === 'contract' ? { contractId } : {}),
      ...(targetMode === 'room' && parsedRoomId ? { targetRoomId: parsedRoomId } : {}),
      reason,
      subject,
      description,
      evidence: evidenceFile,
    });
    if (err) {
      setFormError(err);
      return;
    }
    createMutation.mutate();
  };

  const filteredContracts = (contractsQuery.data?.items ?? []).filter(
    (c) => c.status !== 'DRAFT' && (isTenant ? c.tenantId === userId : true),
  );
  const filteredTickets = (ticketsQuery.data?.items ?? []).filter((t) =>
    reason === 'UNRESOLVED_REPAIR_72H'
      ? t.status === 'OPEN' &&
        (t.canEscalateToComplaint ||
          Date.now() - Date.parse(t.createdAt) >= 72 * 3600_000)
      : true,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gửi khiếu nại mới"
      onClick={(e) => {
        if (e.target === e.currentTarget && !createMutation.isPending) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle pb-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-text-primary">Gửi khiếu nại mới</h2>
            <p className="text-xs text-text-muted mt-0.5">
              Chọn đúng một ngữ cảnh đối tượng để quản trị viên xác minh và xử lý công bằng.
            </p>
          </div>
          <button
            type="button"
            disabled={createMutation.isPending}
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="rounded-lg p-1.5 text-text-muted hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {formError && (
          <p role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs font-medium text-danger">
            {formError}
          </p>
        )}

        <fieldset disabled={createMutation.isPending} className="space-y-4 disabled:opacity-70">
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-text-primary">Đối tượng khiếu nại</span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'contract', label: 'Theo hợp đồng / thanh lý' },
                ...(isTenant ? [{ key: 'ticket' as const, label: 'Theo phiếu sự cố' }] : []),
                { key: 'room', label: 'Tin đăng / phòng giả mạo' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setTargetMode(opt.key);
                  setFormError(null);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  targetMode === opt.key
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-border-subtle text-text-secondary hover:bg-canvas'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {targetMode === 'contract' && (
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">Chọn hợp đồng</label>
            <select
              value={contractId}
              onChange={(e) => setContractId(e.target.value)}
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
            >
              <option value="">-- Chọn hợp đồng liên quan --</option>
              {contractId && !filteredContracts.some((c) => c.id === contractId) && (
                <option value={contractId}>
                  Hợp đồng đã chọn ({contractId.slice(0, 8)}…)
                </option>
              )}
              {filteredContracts.map((c) => (
                <option key={c.id} value={c.id}>
                  Phòng {c.room?.roomCode ?? '—'} · {c.room?.property?.name ?? 'Khu trọ RentMate'} ({getContractStatusLabelVi(c.status)})
                </option>
              ))}
            </select>
            {contractsQuery.isError && (
              <p className="text-[11px] text-danger">Không thể tải danh sách hợp đồng.</p>
            )}
          </div>
        )}

        {isTenant && targetMode === 'ticket' && (
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">Chọn phiếu sự cố</label>
            <select
              value={originTicketId}
              onChange={(e) => setOriginTicketId(e.target.value)}
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
            >
              <option value="">-- Chọn phiếu sự cố --</option>
              {originTicketId && !filteredTickets.some((t) => t.id === originTicketId) && (
                <option value={originTicketId}>
                  Phiếu sự cố đã chọn ({originTicketId.slice(0, 8)}…)
                </option>
              )}
              {filteredTickets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({getRepairStatusLabelVi(t.status)})
                </option>
              ))}
            </select>
            {ticketsQuery.isError && (
              <p className="text-[11px] text-danger">Không thể tải danh sách phiếu sự cố.</p>
            )}
          </div>
        )}

        {targetMode === 'room' && (
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">
              Đường dẫn hoặc mã phòng trọ
            </label>
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="Ví dụ: /rooms/550e8400-e29b-41d4-a716-446655440000"
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">Lý do khiếu nại</label>
            <select
              value={reason}
              onChange={(e) => {
                const nextReason = e.target.value as ComplaintReasonCode;
                setReason(nextReason);
                if (nextReason === 'UNRESOLVED_REPAIR_72H' && originTicketId) {
                  const selectedTicket = (ticketsQuery.data?.items ?? []).find(
                    (t) => t.id === originTicketId,
                  );
                  const isEligible =
                    !selectedTicket ||
                    (selectedTicket.status === 'OPEN' &&
                      (selectedTicket.canEscalateToComplaint ||
                        Date.now() - Date.parse(selectedTicket.createdAt) >= 72 * 3600_000));
                  if (!isEligible) {
                    setOriginTicketId('');
                  }
                }
              }}
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
            >
              {availableReasons.map((code) => (
                <option key={code} value={code}>
                  {getComplaintReasonLabelVi(code)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">
              Tiêu đề (5–150 ký tự)
            </label>
            <input
              type="text"
              maxLength={150}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Tóm tắt vấn đề cần giải quyết..."
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-text-primary">
            Nội dung mô tả (10–2000 ký tự)
          </label>
          <textarea
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Trình bày cụ thể sự việc, thời gian và yêu cầu giải quyết..."
            className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-text-primary">
            Ảnh bằng chứng (tùy chọn 0–1 ảnh · JPEG/PNG/WebP · tối đa 5 MiB)
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="block w-full text-xs file:mr-3 file:rounded-md file:border file:border-border-subtle file:bg-surface-muted file:px-3 file:py-1 file:text-xs file:font-semibold"
          />
          {evidencePreview && (
            <div className="relative inline-block mt-1">
              <img
                src={evidencePreview}
                alt="Xem trước bằng chứng"
                className="h-28 rounded-lg border border-border-subtle object-contain bg-surface-muted"
              />
              <button
                type="button"
                aria-label="Xóa ảnh bằng chứng"
                onClick={clearEvidence}
                className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-danger shadow cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        </fieldset>

        <div className="flex justify-end gap-2 pt-2 border-t border-border-subtle">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={createMutation.isPending}
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={createMutation.isPending}
            disabled={createMutation.isPending}
          >
            Gửi khiếu nại
          </Button>
        </div>
      </form>
    </div>
  );
};

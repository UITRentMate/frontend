import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';

import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type { EditableInvoiceItemType } from '@/features/meters-invoices/types';
import {
  formatBillingMonthVi,
  getInvoiceStatusLabelVi,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';

import Button from '@/components/ui/Button';

import type {
  AdjustmentItemFormRow,
  AdjustmentTabMode,
  DraftItemFormRow,
} from '../types';

const EDITABLE_TYPES: ReadonlyArray<{ value: EditableInvoiceItemType; label: string }> = [
  { value: 'RENT', label: 'Tiền phòng' },
  { value: 'PRORATED_RENT', label: 'Tiền phòng prorate' },
  { value: 'ELECTRICITY', label: 'Tiền điện' },
  { value: 'WATER', label: 'Tiền nước' },
  { value: 'WATER_ESTIMATED', label: 'Nước tạm tính' },
  { value: 'SERVICE_FEE', label: 'Phí dịch vụ' },
  { value: 'REPAIR', label: 'Sửa chữa' },
  { value: 'DAMAGE', label: 'Hư hỏng' },
  { value: 'PENALTY', label: 'Phạt' },
  { value: 'ADJUSTMENT', label: 'Điều chỉnh' },
  { value: 'OTHER', label: 'Khác' },
];

const ADJUSTABLE_STATUSES = new Set(['ISSUED', 'PARTIALLY_PAID', 'OVERDUE', 'PAID']);

export const LiveAdjustmentsTab: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<AdjustmentTabMode>('edit-draft');
  const [selectedDraftId, setSelectedDraftId] = useState('');
  const [draftItems, setDraftItems] = useState<DraftItemFormRow[]>([]);
  const [targetInvoiceId, setTargetInvoiceId] = useState('');
  const [reason, setReason] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [adjItems, setAdjItems] = useState<AdjustmentItemFormRow[]>([
    { key: 'adj-1', description: '', quantity: '1', unitPrice: '' },
  ]);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const draftsQuery = useQuery({
    queryKey: metersInvoicesKeys.invoicesList(userId, { status: 'DRAFT', page: 1, limit: 50 }),
    queryFn: ({ signal }) =>
      metersInvoicesApi.listInvoices({ status: 'DRAFT', page: 1, limit: 50 }, signal),
    enabled: Boolean(user?.id && mode === 'edit-draft'),
  });

  const adjustableListQuery = useQuery({
    queryKey: metersInvoicesKeys.invoicesList(userId, { page: 1, limit: 50 }),
    queryFn: ({ signal }) => metersInvoicesApi.listInvoices({ page: 1, limit: 50 }, signal),
    enabled: Boolean(user?.id && mode === 'create-adjustment'),
  });

  const draftDetailQuery = useQuery({
    queryKey: metersInvoicesKeys.invoiceDetail(userId, selectedDraftId),
    queryFn: ({ signal }) => metersInvoicesApi.getInvoiceDetail(selectedDraftId, signal),
    enabled: Boolean(user?.id && selectedDraftId && mode === 'edit-draft'),
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const items = draftDetailQuery.data?.items;
    if (!items || draftDetailQuery.data?.id !== selectedDraftId) return;
    setDraftItems(
      items
        .filter((i) => i.itemType !== 'OLD_DEBT')
        .map((i) => ({
          key: i.id,
          itemType: i.itemType as EditableInvoiceItemType,
          description: i.description,
          quantity: String(i.quantity),
          unitPrice: String(i.unitPrice),
          reason: i.reason ?? null,
          evidenceUrl: i.evidenceUrl ?? null,
        })),
    );
  }, [draftDetailQuery.data, selectedDraftId]);

  const adjustableInvoices = (adjustableListQuery.data?.items ?? []).filter(
    (inv) => inv.invoiceType !== 'LIQUIDATION' && ADJUSTABLE_STATUSES.has(inv.status),
  );
  const selectedTarget = adjustableInvoices.find((i) => i.id === targetInvoiceId) ?? null;

  const isDraftReady =
    Boolean(selectedDraftId) &&
    !draftDetailQuery.isLoading &&
    !draftDetailQuery.isFetching &&
    !draftDetailQuery.isError &&
    draftDetailQuery.data?.id === selectedDraftId;

  const saveDraftMutation = useMutation({
    mutationFn: async () => {
      if (!selectedDraftId || !isDraftReady) {
        throw new Error('Vui lòng chờ tải xong dữ liệu hóa đơn nháp trước khi lưu.');
      }
      const parsed = draftItems.map((row) => ({
        itemType: row.itemType,
        description: row.description.trim(),
        quantity: Number(row.quantity),
        unitPrice: Number(row.unitPrice),
        ...(row.reason !== undefined ? { reason: row.reason } : {}),
        ...(row.evidenceUrl !== undefined ? { evidenceUrl: row.evidenceUrl } : {}),
      }));
      return metersInvoicesApi.updateDraftInvoice(selectedDraftId, { items: parsed });
    },
    onSuccess: async () => {
      setFeedback({ kind: 'ok', text: 'Đã cập nhật khoản mục hóa đơn nháp thành công.' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.invoiceDetail(userId, selectedDraftId),
        }),
      ]);
    },
    onError: (err: Error) => setFeedback({ kind: 'err', text: err.message }),
  });

  const createAdjMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTarget) throw new Error('Vui lòng chọn hóa đơn gốc.');
      const items = adjItems.map((row) => ({
        description: row.description.trim(),
        quantity: Number(row.quantity),
        unitPrice: Number(row.unitPrice),
      }));
      return metersInvoicesApi.createInvoice(selectedTarget.contractId, {
        invoiceType: 'ADJUSTMENT',
        adjustsInvoiceId: selectedTarget.id,
        reason: reason.trim(),
        evidenceUrl: evidenceUrl.trim() ? evidenceUrl.trim() : null,
        items,
      });
    },
    onSuccess: async () => {
      setFeedback({ kind: 'ok', text: 'Đã tạo hóa đơn điều chỉnh (bản nháp).' });
      setReason('');
      setEvidenceUrl('');
      setAdjItems([{ key: `adj-${Date.now()}`, description: '', quantity: '1', unitPrice: '' }]);
      await queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) });
    },
    onError: (err: Error) => setFeedback({ kind: 'err', text: err.message }),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-soft-sm">
        <button
          type="button"
          onClick={() => {
            setMode('edit-draft');
            setFeedback(null);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            mode === 'edit-draft'
              ? 'bg-brand-500 text-white'
              : 'bg-slate-100 text-text-secondary hover:bg-slate-200'
          }`}
        >
          Chỉnh sửa hóa đơn nháp (DRAFT)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('create-adjustment');
            setFeedback(null);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
            mode === 'create-adjustment'
              ? 'bg-brand-500 text-white'
              : 'bg-slate-100 text-text-secondary hover:bg-slate-200'
          }`}
        >
          Lập hóa đơn điều chỉnh (ADJUSTMENT)
        </button>
      </div>

      {feedback && (
        <p
          role={feedback.kind === 'err' ? 'alert' : 'status'}
          className={`rounded-xl border p-3 text-xs font-medium ${
            feedback.kind === 'ok'
              ? 'border-success-border bg-success-soft text-success-text'
              : 'border-danger-border bg-danger-soft text-danger'
          }`}
        >
          {feedback.text}
        </p>
      )}

      {mode === 'edit-draft' ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-soft-sm">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">
              Chọn hóa đơn nháp cần thêm phụ phí / chỉnh sửa
            </label>
            <select
              value={selectedDraftId}
              onChange={(e) => {
                setSelectedDraftId(e.target.value);
                setDraftItems([]);
                setFeedback(null);
              }}
              className="w-full max-w-md rounded-lg border border-border-subtle px-3 py-2 text-xs"
            >
              <option value="">-- Chọn hóa đơn DRAFT --</option>
              {(draftsQuery.data?.items ?? [])
                .filter((i) => i.invoiceType !== 'LIQUIDATION')
                .map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    Phòng {inv.room?.roomCode ?? '—'} · Kỳ {formatBillingMonthVi(inv.billingMonth)}
                  </option>
                ))}
            </select>
          </div>

          {selectedDraftId && draftDetailQuery.isLoading && (
            <p className="py-4 text-xs text-text-muted">Đang tải chi tiết khoản mục hóa đơn nháp...</p>
          )}

          {selectedDraftId && draftDetailQuery.isError && (
            <p role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger">
              {(draftDetailQuery.error as Error)?.message ?? 'Không thể tải chi tiết hóa đơn nháp.'}
            </p>
          )}

          {selectedDraftId && isDraftReady && (
            <div className="space-y-3">
              {draftItems.map((row, idx) => (
                <div key={row.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <select
                    value={row.itemType}
                    onChange={(e) => {
                      const val = e.target.value as EditableInvoiceItemType;
                      setDraftItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, itemType: val } : item)),
                      );
                    }}
                    className="sm:col-span-3 rounded-lg border border-border-subtle px-2 py-1.5 text-xs"
                  >
                    {EDITABLE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={row.description}
                    placeholder="Mô tả khoản mục"
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, description: val } : item)),
                      );
                    }}
                    className="sm:col-span-4 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={row.quantity}
                    placeholder="SL"
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, quantity: val } : item)),
                      );
                    }}
                    className="sm:col-span-2 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={row.unitPrice}
                    placeholder="Đơn giá"
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, unitPrice: val } : item)),
                      );
                    }}
                    className="sm:col-span-2 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Xóa dòng"
                    onClick={() => setDraftItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 text-danger hover:opacity-80 flex justify-center cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setDraftItems((prev) => [
                      ...prev,
                      {
                        key: `new-${Date.now()}`,
                        itemType: 'OTHER',
                        description: '',
                        quantity: '1',
                        unitPrice: '',
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                  Thêm phụ phí / khoản mục
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={!isDraftReady || saveDraftMutation.isPending}
                  isLoading={saveDraftMutation.isPending}
                  onClick={() => saveDraftMutation.mutate()}
                >
                  Lưu thay đổi hóa đơn nháp
                </Button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-soft-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-text-primary">Hóa đơn gốc</label>
              <select
                value={targetInvoiceId}
                onChange={(e) => setTargetInvoiceId(e.target.value)}
                className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
              >
                <option value="">-- Chọn hóa đơn đã phát hành --</option>
                {adjustableInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    Phòng {inv.room?.roomCode ?? '—'} · Kỳ {formatBillingMonthVi(inv.billingMonth)} (
                    {getInvoiceStatusLabelVi(inv.status)})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-text-primary">
                Link bằng chứng (tùy chọn)
              </label>
              <input
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-text-primary">Lý do điều chỉnh</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
              placeholder="Ví dụ: Bổ sung phí vệ sinh / hư hỏng bàn ghế..."
              className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2">
            {adjItems.map((row, idx) => (
              <div key={row.key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={row.description}
                  placeholder="Mô tả khoản điều chỉnh"
                  onChange={(e) => {
                    const val = e.target.value;
                    setAdjItems((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, description: val } : item)),
                    );
                  }}
                  className="sm:col-span-6 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={row.quantity}
                  placeholder="SL"
                  onChange={(e) => {
                    const val = e.target.value;
                    setAdjItems((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, quantity: val } : item)),
                    );
                  }}
                  className="sm:col-span-2 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={row.unitPrice}
                  placeholder="Đơn giá"
                  onChange={(e) => {
                    const val = e.target.value;
                    setAdjItems((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, unitPrice: val } : item)),
                    );
                  }}
                  className="sm:col-span-3 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  aria-label="Xóa dòng điều chỉnh"
                  disabled={adjItems.length <= 1}
                  onClick={() => setAdjItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 text-danger disabled:opacity-30 flex justify-center cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setAdjItems((prev) => [
                  ...prev,
                  { key: `adj-${Date.now()}`, description: '', quantity: '1', unitPrice: '' },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
              Thêm dòng
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={createAdjMutation.isPending}
              onClick={() => createAdjMutation.mutate()}
            >
              Tạo hóa đơn điều chỉnh
            </Button>
          </div>
        </section>
      )}
    </div>
  );
};

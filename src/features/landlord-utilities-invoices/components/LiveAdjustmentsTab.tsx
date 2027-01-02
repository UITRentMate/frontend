import React, { useEffect, useId, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';

import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type {
  EditableInvoiceItemType,
  UpdateDraftInvoiceRequest,
} from '@/features/meters-invoices/types';
import {
  formatBillingMonthVi,
  getInvoiceStatusLabelVi,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { useAuth } from '@/hooks/useAuth';

import Button from '@/components/ui/Button';
import { SelectDropdown } from '@/components/ui/SelectDropdown';
import { useToast } from '@/components/ui/ToastProvider';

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
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<AdjustmentTabMode>('edit-draft');
  const draftSelectId = useId();
  const targetInvoiceSelectId = useId();
  const evidenceUrlId = useId();
  const adjustmentReasonId = useId();
  const [selectedDraftId, setSelectedDraftId] = useState('');
  const [draftItems, setDraftItems] = useState<DraftItemFormRow[]>([]);
  const [targetInvoiceId, setTargetInvoiceId] = useState('');
  const [reason, setReason] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [adjItems, setAdjItems] = useState<AdjustmentItemFormRow[]>([
    { key: 'adj-1', description: '', quantity: '1', unitPrice: '' },
  ]);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const rowSeqRef = useRef(2);
  const nextRowKey = (prefix: string) => {
    rowSeqRef.current += 1;
    return `${prefix}-${rowSeqRef.current}`;
  };
  const activeDraftIdRef = useRef(selectedDraftId);
  activeDraftIdRef.current = selectedDraftId;

  const draftsQuery = useQuery({
    queryKey: metersInvoicesKeys.draftsAll(userId),
    queryFn: ({ signal }) =>
      fetchAllPages(async (page, pageSize) => {
        const res = await metersInvoicesApi.listInvoices(
          { status: 'DRAFT', page, limit: pageSize },
          signal,
        );
        return {
          items: res.items,
          totalItems: res.pagination.totalItems,
          page: res.pagination.page,
          pageSize: res.pagination.limit,
          totalPages: res.pagination.totalPages,
        };
      }),
    enabled: Boolean(user?.id && mode === 'edit-draft'),
  });

  const adjustableListQuery = useQuery({
    queryKey: metersInvoicesKeys.adjustableAll(userId),
    queryFn: ({ signal }) =>
      fetchAllPages(async (page, pageSize) => {
        const res = await metersInvoicesApi.listInvoices({ page, limit: pageSize }, signal);
        return {
          items: res.items,
          totalItems: res.pagination.totalItems,
          page: res.pagination.page,
          pageSize: res.pagination.limit,
          totalPages: res.pagination.totalPages,
        };
      }),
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

  const adjustableInvoices = (adjustableListQuery.data ?? []).filter(
    (inv) => inv.invoiceType !== 'LIQUIDATION' && ADJUSTABLE_STATUSES.has(inv.status),
  );
  const draftInvoices = (draftsQuery.data ?? []).filter((i) => i.invoiceType !== 'LIQUIDATION');
  const selectedTarget = adjustableInvoices.find((i) => i.id === targetInvoiceId) ?? null;

  const isDraftReady =
    Boolean(selectedDraftId) &&
    !draftDetailQuery.isLoading &&
    !draftDetailQuery.isFetching &&
    !draftDetailQuery.isError &&
    draftDetailQuery.data?.id === selectedDraftId;

  const saveDraftMutation = useMutation({
    mutationFn: async (vars: { draftId: string; payload: UpdateDraftInvoiceRequest }) => {
      return metersInvoicesApi.updateDraftInvoice(vars.draftId, vars.payload);
    },
    onSuccess: async (_result, vars) => {
      if (activeDraftIdRef.current === vars.draftId) {
        toast.success('Đã cập nhật khoản mục hóa đơn nháp thành công.');
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.invoiceDetail(userId, vars.draftId),
        }),
      ]);
    },
    onError: (err: Error, vars) => {
      if (activeDraftIdRef.current === vars.draftId) {
        setFeedback({ kind: 'err', text: err.message });
      }
    },
  });

  const createAdjMutation = useMutation({
    mutationFn: async (vars: {
      contractId: string;
      targetInvoiceId: string;
      reason: string;
      evidenceUrl: string | null;
      items: Array<{ description: string; quantity: number; unitPrice: number }>;
    }) => {
      return metersInvoicesApi.createInvoice(vars.contractId, {
        invoiceType: 'ADJUSTMENT',
        adjustsInvoiceId: vars.targetInvoiceId,
        reason: vars.reason,
        evidenceUrl: vars.evidenceUrl,
        items: vars.items,
      });
    },
    onSuccess: async (_result, vars) => {
      toast.success('Đã tạo hóa đơn điều chỉnh (bản nháp).');
      setReason('');
      setEvidenceUrl('');
      setAdjItems([{ key: nextRowKey('adj'), description: '', quantity: '1', unitPrice: '' }]);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.invoiceDetail(userId, vars.targetInvoiceId),
        }),
      ]);
    },
    onError: (err: Error) => setFeedback({ kind: 'err', text: err.message }),
  });

  const isAnyMutating = saveDraftMutation.isPending || createAdjMutation.isPending;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-[12px] border border-border-subtle bg-surface-card p-3 shadow-soft-sm">
        <button
          type="button"
          disabled={isAnyMutating}
          onClick={() => {
            setMode('edit-draft');
            setFeedback(null);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
            mode === 'edit-draft'
              ? 'bg-brand-500 text-white'
              : 'bg-slate-100 text-text-secondary hover:bg-slate-200'
          }`}
        >
          Chỉnh sửa hóa đơn nháp
        </button>
        <button
          type="button"
          disabled={isAnyMutating}
          onClick={() => {
            setMode('create-adjustment');
            setFeedback(null);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
            mode === 'create-adjustment'
              ? 'bg-brand-500 text-white'
              : 'bg-slate-100 text-text-secondary hover:bg-slate-200'
          }`}
        >
          Lập hóa đơn điều chỉnh (ADJUSTMENT)
        </button>
      </div>

      {feedback && feedback.kind === 'err' && (
        <p
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft p-3 text-xs font-medium text-danger"
        >
          {feedback.text}
        </p>
      )}

      {mode === 'edit-draft' ? (
        <fieldset disabled={isAnyMutating} className="rounded-[12px] border border-border-subtle bg-surface-card p-5 space-y-4 shadow-soft-sm disabled:opacity-70">
          <div className="space-y-1">
            <label htmlFor={draftSelectId} className="block text-xs font-semibold text-text-primary">
              Chọn hóa đơn nháp cần thêm phụ phí / chỉnh sửa
            </label>
            <SelectDropdown
              id={draftSelectId}
              ariaLabel="Chọn hóa đơn nháp"
              value={selectedDraftId}
              disabled={isAnyMutating || draftsQuery.isLoading}
              placeholder={
                draftsQuery.isLoading
                  ? 'Đang tải danh sách hóa đơn nháp...'
                  : 'Chọn hóa đơn nháp'
              }
              options={[
                {
                  value: '',
                  label: draftsQuery.isLoading
                    ? 'Đang tải danh sách hóa đơn nháp...'
                    : 'Chọn hóa đơn nháp',
                },
                ...draftInvoices.map((inv) => ({
                  value: inv.id,
                  label: `Phòng ${inv.room?.roomCode ?? '—'} · Kỳ ${formatBillingMonthVi(inv.billingMonth)}`,
                })),
              ]}
              onChange={(nextValue) => {
                setSelectedDraftId(nextValue);
                setDraftItems([]);
                setFeedback(null);
              }}
              className="w-full max-w-md"
            />
            {draftsQuery.isError && (
              <p role="alert" className="text-xs text-danger">
                {(draftsQuery.error as Error)?.message ?? 'Không thể tải danh sách hóa đơn nháp.'}{' '}
                <button
                  type="button"
                  onClick={() => void draftsQuery.refetch()}
                  className="underline font-semibold cursor-pointer"
                >
                  Thử lại
                </button>
              </p>
            )}
            {!draftsQuery.isLoading && !draftsQuery.isError && draftInvoices.length === 0 && (
              <p className="text-xs text-text-muted">Chưa có hóa đơn nháp nào để chỉnh sửa.</p>
            )}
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
                  <SelectDropdown
                    ariaLabel="Loại khoản mục"
                    value={row.itemType}
                    options={EDITABLE_TYPES.map((t) => ({ value: t.value, label: t.label }))}
                    onChange={(nextValue) => {
                      const val = nextValue as EditableInvoiceItemType;
                      setDraftItems((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, itemType: val } : item)),
                      );
                    }}
                    className="sm:col-span-3"
                  />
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
                        key: nextRowKey('new'),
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
                  disabled={!isDraftReady || isAnyMutating}
                  isLoading={saveDraftMutation.isPending}
                  onClick={() => {
                    if (!selectedDraftId || !isDraftReady) {
                      setFeedback({
                        kind: 'err',
                        text: 'Vui lòng chờ tải xong dữ liệu hóa đơn nháp trước khi lưu.',
                      });
                      return;
                    }
                    const parsed = draftItems.map((row) => ({
                      itemType: row.itemType,
                      description: row.description.trim(),
                      quantity: Number(row.quantity),
                      unitPrice: Number(row.unitPrice),
                      ...(row.reason !== undefined ? { reason: row.reason } : {}),
                      ...(row.evidenceUrl !== undefined ? { evidenceUrl: row.evidenceUrl } : {}),
                    }));
                    saveDraftMutation.mutate({ draftId: selectedDraftId, payload: { items: parsed } });
                  }}
                >
                  Lưu thay đổi hóa đơn nháp
                </Button>
              </div>
            </div>
          )}
        </fieldset>
      ) : (
        <fieldset disabled={isAnyMutating} className="rounded-[12px] border border-border-subtle bg-surface-card p-5 space-y-4 shadow-soft-sm disabled:opacity-70">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor={targetInvoiceSelectId} className="block text-xs font-semibold text-text-primary">Hóa đơn gốc</label>
              <SelectDropdown
                id={targetInvoiceSelectId}
                ariaLabel="Chọn hóa đơn gốc"
                value={targetInvoiceId}
                disabled={isAnyMutating || adjustableListQuery.isLoading}
                placeholder={
                  adjustableListQuery.isLoading
                    ? 'Đang tải danh sách hóa đơn gốc...'
                    : 'Chọn hóa đơn đã phát hành'
                }
                options={[
                  {
                    value: '',
                    label: adjustableListQuery.isLoading
                      ? 'Đang tải danh sách hóa đơn gốc...'
                      : 'Chọn hóa đơn đã phát hành',
                  },
                  ...adjustableInvoices.map((inv) => ({
                    value: inv.id,
                    label: `Phòng ${inv.room?.roomCode ?? '—'} · Kỳ ${formatBillingMonthVi(inv.billingMonth)} (${getInvoiceStatusLabelVi(inv.status)})`,
                  })),
                ]}
                onChange={(nextValue) => setTargetInvoiceId(nextValue)}
                className="w-full"
              />
              {adjustableListQuery.isError && (
                <p role="alert" className="text-xs text-danger">
                  {(adjustableListQuery.error as Error)?.message ?? 'Không thể tải danh sách hóa đơn gốc.'}{' '}
                  <button
                    type="button"
                    onClick={() => void adjustableListQuery.refetch()}
                    className="underline font-semibold cursor-pointer"
                  >
                    Thử lại
                  </button>
                </p>
              )}
              {!adjustableListQuery.isLoading && !adjustableListQuery.isError && adjustableInvoices.length === 0 && (
                <p className="text-xs text-text-muted">Chưa có hóa đơn đã phát hành nào để lập điều chỉnh.</p>
              )}
            </div>
            <div className="space-y-1">
              <label htmlFor={evidenceUrlId} className="block text-xs font-semibold text-text-primary">
                Link bằng chứng (tùy chọn)
              </label>
              <input
                id={evidenceUrlId}
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor={adjustmentReasonId} className="block text-xs font-semibold text-text-primary">Lý do điều chỉnh</label>
            <textarea
              id={adjustmentReasonId}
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
                  { key: nextRowKey('adj'), description: '', quantity: '1', unitPrice: '' },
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
              disabled={isAnyMutating || !selectedTarget}
              isLoading={createAdjMutation.isPending}
              onClick={() => {
                if (!selectedTarget) {
                  setFeedback({ kind: 'err', text: 'Vui lòng chọn hóa đơn gốc.' });
                  return;
                }
                const items = adjItems.map((row) => ({
                  description: row.description.trim(),
                  quantity: Number(row.quantity),
                  unitPrice: Number(row.unitPrice),
                }));
                createAdjMutation.mutate({
                  contractId: selectedTarget.contractId,
                  targetInvoiceId: selectedTarget.id,
                  reason: reason.trim(),
                  evidenceUrl: evidenceUrl.trim() ? evidenceUrl.trim() : null,
                  items,
                });
              }}
            >
              Tạo hóa đơn điều chỉnh
            </Button>
          </div>
        </fieldset>
      )}
    </div>
  );
};

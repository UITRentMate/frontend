import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { getCurrentIctBillingMonth } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { invoicePaymentsDebtsKeys } from '@/features/invoice-payments-debts/hooks/invoicePaymentsDebtsKeys';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type { InvoiceSummaryDTO } from '@/features/meters-invoices/types';
import { getInvoiceStatusLabelVi } from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';
import { isValidBillingMonth } from '@/utils/contractValidators';

import Button from '@/components/ui/Button';
import { SelectDropdown } from '@/components/ui/SelectDropdown';

import { useLiveMeterReadings } from '../hooks/useLiveMeterReadings';
import type { BatchIssueResultEntry } from '../types';

export const LiveBatchIssueTab: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();

  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [billingMonth, setBillingMonth] = useState<string>(() => getCurrentIctBillingMonth());
  const [selectedContractIds, setSelectedContractIds] = useState<Record<string, boolean>>({});
  const [waterEstimateOverrides, setWaterEstimateOverrides] = useState<Record<string, boolean>>({});
  const [runningMode, setRunningMode] = useState<'draft' | 'issue' | null>(null);
  const [results, setResults] = useState<BatchIssueResultEntry[]>([]);

  const {
    properties,
    propertiesQuery,
    roomsQuery,
    activeContractsQuery,
    invoicesQuery,
    rows,
    refetchAll,
  } = useLiveMeterReadings(selectedPropertyId, billingMonth);

  useEffect(() => {
    if (!selectedPropertyId && properties.length > 0) {
      const defaultProperty =
        properties.find((property) => property.status === 'ACTIVE') ?? properties[0];
      setSelectedPropertyId(defaultProperty.id);
    }
  }, [properties, selectedPropertyId]);

  const draftInvoiceByContractId = useMemo(() => {
    const map = new Map<string, InvoiceSummaryDTO>();
    for (const inv of invoicesQuery.data ?? []) {
      if (inv.status === 'DRAFT' && inv.invoiceType === 'MONTHLY') {
        map.set(inv.contractId, inv);
      }
    }
    return map;
  }, [invoicesQuery.data]);

  const toggleSelect = (contractId: string, checked: boolean) => {
    setSelectedContractIds((prev) => ({ ...prev, [contractId]: checked }));
  };

  const getWaterEstimateValue = (contractId: string, hasWater: boolean) => {
    if (hasWater) return false;
    return waterEstimateOverrides[contractId] ?? true;
  };

  const candidateRows = rows.filter((row) => !row.lockedInvoice);
  const chosenRows = candidateRows.filter((row) => selectedContractIds[row.contract.id]);

  const isBillingMonthValid = isValidBillingMonth(billingMonth);
  const anyReadingsLoading = rows.some((row) => row.readingsLoading);
  const anyReadingsError = rows.some((row) => Boolean(row.readingsError));

  const upstreamError =
    propertiesQuery.isError ||
    roomsQuery.isError ||
    activeContractsQuery.isError ||
    invoicesQuery.isError;
  const upstreamLoading =
    propertiesQuery.isLoading ||
    roomsQuery.isLoading ||
    activeContractsQuery.isLoading ||
    invoicesQuery.isLoading;

  const isBatchBlocked =
    chosenRows.length === 0 ||
    Boolean(runningMode) ||
    !isBillingMonthValid ||
    upstreamError ||
    upstreamLoading ||
    anyReadingsLoading ||
    chosenRows.some((row) => Boolean(row.readingsError));

  const runBatch = async (mode: 'draft' | 'issue') => {
    if (isBatchBlocked) return;
    setRunningMode(mode);
    const nextResults: BatchIssueResultEntry[] = [];
    const succeededContractIds: string[] = [];

    for (const row of chosenRows) {
      const contractId = row.contract.id;
      const roomCode = row.room.roomCode;
      const existingDraft = draftInvoiceByContractId.get(contractId) ?? null;
      const hasWater = Boolean(row.currentWater);
      const useWaterEstimate = getWaterEstimateValue(contractId, hasWater);

      try {
        let invoiceId = existingDraft?.id ?? null;
        if (!invoiceId) {
          const created = await metersInvoicesApi.createInvoice(contractId, {
            invoiceType: 'MONTHLY',
            billingMonth,
            useWaterEstimate,
          });
          invoiceId = created.id;
        } else if (mode === 'draft') {
          nextResults.push({
            contractId,
            roomCode,
            ok: true,
            message: 'Đã có bản nháp tháng này (bỏ qua tạo mới).',
          });
          succeededContractIds.push(contractId);
          setResults([...nextResults]);
          continue;
        }

        if (mode === 'issue') {
          await metersInvoicesApi.issueInvoice(invoiceId);
          nextResults.push({
            contractId,
            roomCode,
            ok: true,
            message: existingDraft
              ? 'Đã phát hành bản nháp sẵn có.'
              : 'Đã tạo và phát hành hóa đơn.',
          });
        } else {
          nextResults.push({
            contractId,
            roomCode,
            ok: true,
            message: 'Đã tạo bản nháp hóa đơn.',
          });
        }
        succeededContractIds.push(contractId);
      } catch (err) {
        nextResults.push({
          contractId,
          roomCode,
          ok: false,
          message: err instanceof Error ? err.message : 'Thao tác thất bại.',
        });
      }
      setResults([...nextResults]);
    }

    setResults([...nextResults]);
    if (succeededContractIds.length > 0) {
      setSelectedContractIds((prev) => {
        const next = { ...prev };
        for (const id of succeededContractIds) {
          delete next[id];
        }
        return next;
      });
    }

    await Promise.all([
      refetchAll(),
      queryClient.invalidateQueries({ queryKey: metersInvoicesKeys.invoices(userId) }),
      ...(mode === 'issue'
        ? [queryClient.invalidateQueries({ queryKey: invoicePaymentsDebtsKeys.debtsAll(userId) })]
        : []),
    ]);
    setRunningMode(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-[12px] border border-border-subtle bg-surface-card p-4 shadow-soft-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-text-muted">Khu trọ</label>
            <SelectDropdown
              ariaLabel="Chọn khu trọ"
              value={selectedPropertyId ?? ''}
              disabled={Boolean(runningMode)}
              placeholder={propertiesQuery.isLoading ? 'Đang tải...' : 'Chọn khu trọ'}
              options={properties.map((p) => ({ value: p.id, label: p.name }))}
              onChange={(nextValue) => {
                setSelectedPropertyId(nextValue || null);
                setSelectedContractIds({});
                setWaterEstimateOverrides({});
                setResults([]);
              }}
              className="min-w-[220px]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-semibold text-text-muted">Kỳ hóa đơn</label>
            <input
              type="month"
              value={billingMonth}
              disabled={Boolean(runningMode)}
              onChange={(e) => {
                setBillingMonth(e.target.value);
                setSelectedContractIds({});
                setWaterEstimateOverrides({});
                setResults([]);
              }}
              className="rounded-lg border border-border-subtle px-3 py-2 text-xs disabled:opacity-60"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBatchBlocked}
            isLoading={runningMode === 'draft'}
            onClick={() => void runBatch('draft')}
          >
            Tạo bản nháp ({chosenRows.length})
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={isBatchBlocked}
            isLoading={runningMode === 'issue'}
            onClick={() => void runBatch('issue')}
          >
            Tạo &amp; Phát hành luôn ({chosenRows.length})
          </Button>
        </div>
      </div>

      {!isBillingMonthValid && (
        <p role="alert" className="rounded-xl border border-warning-border bg-warning-soft px-4 py-2.5 text-xs font-medium text-warning-text">
          Vui lòng chọn kỳ hóa đơn hợp lệ (YYYY-MM) trước khi tạo hoặc phát hành hóa đơn.
        </p>
      )}
      {anyReadingsError && (
        <p role="alert" className="rounded-xl border border-danger-border bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger">
          Một số phòng chưa tải được chỉ số điện nước kỳ này. Hãy thử tải lại trước khi phát hành các phòng đó.
        </p>
      )}

      <section className="rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm overflow-hidden">
        {upstreamLoading ? (
          <p className="p-8 text-center text-sm text-text-muted">
            Đang tải danh sách phòng, hợp đồng và hóa đơn...
          </p>
        ) : upstreamError ? (
          <div role="alert" className="p-8 text-center space-y-2">
            <p className="text-sm text-danger">
              Không thể tải đủ dữ liệu khu trọ / hợp đồng / hóa đơn tháng này. Vui lòng thử lại trước khi phát hành hàng loạt.
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => void refetchAll()}>
              Thử tải lại
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-text-muted">
            Chưa có hợp đồng đang hiệu lực nào trong khu trọ này.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-slate-50 text-left text-text-muted">
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      disabled={Boolean(runningMode)}
                      aria-label="Chọn tất cả phòng khả dụng"
                      checked={
                        candidateRows.length > 0 &&
                        candidateRows.every((r) => selectedContractIds[r.contract.id])
                      }
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const next: Record<string, boolean> = {};
                        for (const r of candidateRows) {
                          next[r.contract.id] = checked;
                        }
                        setSelectedContractIds(next);
                      }}
                    />
                  </th>
                  <th className="py-3 px-3 font-semibold">Phòng / Khách thuê</th>
                  <th className="py-3 px-3 font-semibold">Chỉ số điện</th>
                  <th className="py-3 px-3 font-semibold">Chỉ số nước / Ước tính</th>
                  <th className="py-3 px-4 font-semibold">Trạng thái kỳ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {rows.map((row) => {
                  const contractId = row.contract.id;
                  const draft = draftInvoiceByContractId.get(contractId) ?? null;
                  const hasElectric = Boolean(row.currentElectric);
                  const hasWater = Boolean(row.currentWater);
                  const useEstimate = getWaterEstimateValue(contractId, hasWater);
                  const isLocked = Boolean(row.lockedInvoice);

                  return (
                    <tr key={contractId} className={isLocked ? 'bg-slate-50/60 opacity-75' : ''}>
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          disabled={
                            isLocked ||
                            Boolean(runningMode) ||
                            !isBillingMonthValid ||
                            row.readingsLoading ||
                            Boolean(row.readingsError)
                          }
                          checked={!isLocked && Boolean(selectedContractIds[contractId])}
                          onChange={(e) => toggleSelect(contractId, e.target.checked)}
                        />
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-text-primary">Phòng {row.room.roomCode}</p>
                        <p className="text-[11px] text-text-muted">
                          {row.contract.tenant?.fullName ?? '—'}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        {row.readingsLoading ? (
                          <span className="text-text-muted">Đang tải...</span>
                        ) : row.readingsError ? (
                          <span className="text-danger">{row.readingsError}</span>
                        ) : hasElectric ? (
                          <span className="font-semibold tabular-nums text-success-text">
                            Đã chốt ({row.currentElectric?.currentValue})
                          </span>
                        ) : (
                          <span className="text-danger font-medium">Chưa có số điện</span>
                        )}
                      </td>
                      <td className="py-3 px-3 space-y-1">
                        {row.readingsLoading ? (
                          <span className="text-text-muted">Đang tải...</span>
                        ) : row.readingsError ? (
                          <span className="text-danger">{row.readingsError}</span>
                        ) : hasWater ? (
                          <span className="font-semibold tabular-nums text-success-text">
                            Đã chốt ({row.currentWater?.currentValue})
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-block rounded-pill border border-warning-border bg-warning-soft px-2 py-0.5 text-[10px] font-semibold text-warning-text">
                              Thiếu số nước · Mặc định 5m³
                            </span>
                            {!isLocked && (
                              <label className="flex items-center gap-1.5 text-[11px] text-text-secondary cursor-pointer">
                                <input
                                  type="checkbox"
                                  disabled={Boolean(runningMode) || row.readingsLoading || Boolean(row.readingsError)}
                                  checked={useEstimate}
                                  onChange={(e) =>
                                    setWaterEstimateOverrides((prev) => ({
                                      ...prev,
                                      [contractId]: e.target.checked,
                                    }))
                                  }
                                />
                                Tạm tính 5m³ nước
                              </label>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {row.lockedInvoice ? (
                          <span className="font-semibold text-text-secondary">
                            Đã có ({getInvoiceStatusLabelVi(row.lockedInvoice.status)})
                          </span>
                        ) : draft ? (
                          <span className="font-semibold text-brand-700">Đang có bản nháp</span>
                        ) : (
                          <span className="text-text-muted">Chưa tạo hóa đơn</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {results.length > 0 && (
        <section className="rounded-[12px] border border-border-subtle bg-surface-card p-4 space-y-2 shadow-soft-sm">
          <h3 className="text-sm font-bold text-text-primary">Kết quả xử lý từng phòng</h3>
          <ul className="space-y-1.5 text-xs">
            {results.map((r) => (
              <li
                key={`${r.contractId}-${r.message}`}
                className={`rounded-lg px-3 py-2 border ${
                  r.ok
                    ? 'border-success-border bg-success-soft text-success-text'
                    : 'border-danger-border bg-danger-soft text-danger'
                }`}
              >
                <strong>Phòng {r.roomCode}:</strong> {r.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

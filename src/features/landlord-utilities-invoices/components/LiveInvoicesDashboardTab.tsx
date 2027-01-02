import React, { useEffect, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type {
  InvoiceStatus,
  InvoiceType,
} from '@/features/meters-invoices/types';
import {
  formatBillingMonthVi,
  formatVnDate,
  formatVnd,
  getInvoiceStatusLabelVi,
  getInvoiceTypeLabelVi,
} from '@/features/meters-invoices/utils/pr4aBillingMappers';
import { useAuth } from '@/hooks/useAuth';

import Button from '@/components/ui/Button';
import { SelectDropdown } from '@/components/ui/SelectDropdown';

import { LiveInvoiceDetailModal } from './LiveInvoiceDetailModal';

const STATUS_BADGE_CLASSES: Readonly<Record<InvoiceStatus, string>> = {
  DRAFT: 'bg-surface-muted text-text-muted border-border-subtle',
  ISSUED: 'bg-brand-50 text-brand-700 border-brand-200',
  PARTIALLY_PAID: 'bg-warning-soft text-warning-text border-warning-border',
  OVERDUE: 'bg-danger-soft text-danger border-danger-border',
  PAID: 'bg-success-soft text-success-text border-success-border',
  CANCELLED: 'bg-surface-muted text-text-muted border-border-subtle',
};

const PAGE_SIZE = 20;

export const LiveInvoicesDashboardTab: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const [statusFilter, setStatusFilter] = useState<'ALL' | InvoiceStatus>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | InvoiceType>('ALL');
  const [billingMonth, setBillingMonth] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
      ...(typeFilter !== 'ALL' ? { invoiceType: typeFilter } : {}),
      ...(billingMonth ? { billingMonth } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [page, statusFilter, typeFilter, billingMonth, debouncedSearch],
  );

  const listQuery = useQuery({
    queryKey: metersInvoicesKeys.invoicesList(userId, queryParams),
    queryFn: ({ signal }) => metersInvoicesApi.listInvoices(queryParams, signal),
    enabled: Boolean(user?.id),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });

  const data = listQuery.data;
  const totalPages = Math.max(1, data?.pagination.totalPages || 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-[12px] border border-border-subtle bg-surface-card p-4 shadow-soft-sm">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm mã phòng, tên khách..."
          maxLength={100}
          className="rounded-lg border border-border-subtle px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <SelectDropdown
          ariaLabel="Lọc trạng thái hóa đơn"
          value={statusFilter}
          options={[
            { value: 'ALL', label: 'Tất cả trạng thái' },
            { value: 'DRAFT', label: 'Bản nháp' },
            { value: 'ISSUED', label: 'Chờ thanh toán' },
            { value: 'PARTIALLY_PAID', label: 'Đã trả một phần' },
            { value: 'OVERDUE', label: 'Quá hạn' },
            { value: 'PAID', label: 'Đã thanh toán' },
            { value: 'CANCELLED', label: 'Đã hủy' },
          ]}
          onChange={(nextValue) => {
            setStatusFilter(nextValue as 'ALL' | InvoiceStatus);
            setPage(1);
          }}
        />
        <SelectDropdown
          ariaLabel="Lọc loại hóa đơn"
          value={typeFilter}
          options={[
            { value: 'ALL', label: 'Tất cả loại hóa đơn' },
            { value: 'MONTHLY', label: 'Hàng tháng' },
            { value: 'ADJUSTMENT', label: 'Điều chỉnh' },
            { value: 'LIQUIDATION', label: 'Thanh lý' },
          ]}
          onChange={(nextValue) => {
            setTypeFilter(nextValue as 'ALL' | InvoiceType);
            setPage(1);
          }}
        />
        <input
          type="month"
          value={billingMonth}
          onChange={(e) => {
            setBillingMonth(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border-subtle px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {listQuery.isError && data && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-soft p-3 text-xs font-medium text-text-primary"
        >
          <span>Chưa thể làm mới danh sách hóa đơn mới nhất. Đang hiển thị dữ liệu cũ.</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      <section className="rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm overflow-hidden">
        {listQuery.isLoading && !data ? (
          <p className="p-8 text-center text-sm text-text-muted">Đang tải danh sách hóa đơn...</p>
        ) : listQuery.isError && !data ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm text-danger">
              {(listQuery.error as Error)?.message ?? 'Không thể tải danh sách hóa đơn.'}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <p className="p-8 text-center text-sm text-text-muted">Không có hóa đơn phù hợp bộ lọc.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-slate-50 text-left text-text-muted">
                  <th scope="col" className="py-3 px-4 font-semibold">Phòng / Kỳ</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Loại</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Trạng thái</th>
                  <th scope="col" className="py-3 px-3 text-right font-semibold">Tổng gốc</th>
                  <th scope="col" className="py-3 px-3 text-right font-semibold">Phạt</th>
                  <th scope="col" className="py-3 px-3 text-right font-semibold">Còn lại</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Hạn đóng</th>
                  <th scope="col" className="py-3 px-4 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-text-primary">
                      Phòng {inv.room?.roomCode ?? '—'} · {formatBillingMonthVi(inv.billingMonth)}
                      {inv.isWaterEstimated && (
                        <span className="ml-2 rounded-pill bg-warning-soft px-2 py-0.5 text-[10px] font-medium text-warning-text">
                          Nước 5m³
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-text-secondary">
                      {getInvoiceTypeLabelVi(inv.invoiceType)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block rounded-pill border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[inv.status]}`}
                      >
                        {getInvoiceStatusLabelVi(inv.status)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-text-secondary">
                      {formatVnd(inv.totalAmount)}
                    </td>
                    <td className="py-3 px-3 text-right text-danger">
                      {inv.lateFee > 0 ? formatVnd(inv.lateFee) : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-text-primary">
                      {formatVnd(inv.remainingAmount)}
                    </td>
                    <td className="py-3 px-3 text-text-muted">{formatVnDate(inv.dueAt)}</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedInvoiceId(inv.id)}
                      >
                        Chi tiết / Đối soát
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {data && (data.pagination.totalItems > PAGE_SIZE || page > 1) && (
        <div className="flex items-center justify-end gap-3 text-xs">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Trang trước
          </Button>
          <span className="text-text-muted">
            Trang {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Trang sau
          </Button>
        </div>
      )}

      <LiveInvoiceDetailModal
        invoiceId={selectedInvoiceId}
        onClose={() => setSelectedInvoiceId(null)}
      />
    </div>
  );
};

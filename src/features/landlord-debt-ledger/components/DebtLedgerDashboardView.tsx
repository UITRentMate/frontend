import React from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileSpreadsheet,
  Gavel,
  PhoneCall,
  Receipt,
  RotateCcw,
  Search,
  Send,
  Wallet,
} from 'lucide-react';

import { Badge, Button, EmptyState, Input } from '@/components/ui';

import { DEBT_FILTER_TABS, DEBT_SORT_OPTIONS, DEBT_STATUS_META } from '../constants';
import type { DebtLedgerDashboardViewProps, DebtSortOption } from '../types';
import { formatVnd, isActiveDebtRecord } from '../utils/helpers';

export const DebtLedgerDashboardView: React.FC<DebtLedgerDashboardViewProps> = ({
  overview,
  records,
  activeTab,
  searchQuery,
  sortBy,
  selectedIds,
  tabCounts,
  isPendingBatchRemind,
  pendingRecordId,
  onChangeTab,
  onChangeSearch,
  onChangeSort,
  onResetFilters,
  onToggleSelect,
  onToggleSelectAll,
  onExportExcel,
  onBatchRemind,
  onSendReminder,
  onOpenDetailDrawer,
  onOpenInstallmentHistory,
  onOpenCollectPayment,
  onOpenBadDebtLiquidation,
}) => {
  const { summary } = overview;
  const selectableIds = records.filter(isActiveDebtRecord).map((item) => item.id);
  const allSelectableChecked =
    selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header & Top Action Bar */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-text-muted"
          >
            <span>Tài chính &amp; Vận hành</span>
            <span>/</span>
            <span className="font-semibold text-brand-500">Sổ công nợ</span>
            <span className="mx-1 text-slate-300">•</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary border border-border-subtle">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              {overview.propertyName} ({summary.occupiedRoomsCount}/24 phòng)
            </span>
          </nav>

          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-text-primary">
              Sổ Theo Dõi Công Nợ &amp; Xử Lý Nợ Xấu
            </h1>
            <Badge variant="info" className="whitespace-nowrap">
              Kỳ {overview.billingPeriod}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onExportExcel}
            className="whitespace-nowrap"
          >
            <Download className="mr-1.5 h-4 w-4 text-brand-500" aria-hidden="true" />
            Xuất báo cáo (Excel)
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={selectedIds.length === 0 || isPendingBatchRemind}
            isLoading={isPendingBatchRemind}
            onClick={() => onBatchRemind({ recordIds: selectedIds })}
            className="whitespace-nowrap"
          >
            <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Gửi nhắc nợ hàng loạt ({String(selectedIds.length).padStart(2, '0')} phòng)
          </Button>
        </div>
      </header>

      {/* 4 KPI Strip */}
      <section aria-label="Tổng quan công nợ" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-text-muted">Tổng dư nợ tồn đọng</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-text-primary">
            {formatVnd(summary.totalOutstandingVnd)}
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            Nợ gốc chưa thu: <strong className="text-text-secondary">{formatVnd(summary.totalPrincipalRemainingVnd)}</strong>
          </p>
        </article>

        <article className="rounded-2xl border border-amber-200/80 bg-amber-50/45 p-4 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-amber-900">Phạt quá hạn lũy kế</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock3 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-amber-700">
            {formatVnd(summary.totalLatePenaltyVnd)}
          </p>
          <p className="mt-1 text-[11px] text-amber-800/80">
            Tính theo mức phạt 20.000 đ/ngày trễ hạn
          </p>
        </article>

        <article className="rounded-2xl border border-amber-200/80 bg-white p-4 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-text-muted">Cảnh báo trễ hạn (1–5 ngày)</p>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-amber-600">
            {String(summary.overdueLightCount).padStart(2, '0')}{' '}
            <span className="text-sm font-semibold">phòng</span>
          </p>
          <p className="mt-1 text-[11px] text-text-muted">
            Cộng thêm {summary.partialCount} phòng đang trả góp từng phần
          </p>
        </article>

        <article className="rounded-2xl border border-rose-200 bg-rose-50/55 p-4 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-rose-700">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Nợ xấu đặc biệt
            </p>
            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              CẤP 3
            </span>
          </div>
          <p className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-rose-700">
            {String(summary.badDebtCount).padStart(2, '0')}{' '}
            <span className="text-sm font-semibold">hợp đồng</span>
          </p>
          <p className="mt-1 text-[11px] text-rose-700/80">
            Quá 05 ngày không phản hồi — Đủ điều kiện thu hồi
          </p>
        </article>
      </section>

      {/* Filter Tabs + Search & Sort Toolbar */}
      <section className="rounded-2xl border border-border-subtle bg-white shadow-soft-sm overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border-subtle px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Lọc trạng thái công nợ" className="flex flex-wrap items-center gap-2">
            {DEBT_FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
                      : 'border-slate-200 bg-slate-50/70 text-text-secondary hover:border-brand-300 hover:bg-brand-50/70 hover:text-brand-600'
                  }`}
                >
                  {!isActive && (
                    <span className={`h-2 w-2 rounded-full ${tab.dotClass}`} aria-hidden="true" />
                  )}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-text-muted'
                    }`}
                  >
                    {String(tabCounts[tab.id]).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <Input
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Tìm theo phòng, tên khách..."
                aria-label="Tìm kiếm công nợ theo phòng hoặc khách thuê"
                className="pl-9 text-xs"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as DebtSortOption)}
              aria-label="Sắp xếp danh sách công nợ"
              className="h-10 rounded-lg border border-border-subtle bg-white px-3 text-xs font-semibold text-text-primary focus:border-brand-500 focus:outline-none"
            >
              {DEBT_SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>

            {(activeTab !== 'all' || searchQuery.trim() !== '') && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="whitespace-nowrap"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Đặt lại
              </Button>
            )}
          </div>
        </div>

        {/* Debt Ledger Table */}
        {records.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Không có hồ sơ công nợ phù hợp"
              description="Thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm để xem các khoản phải thu khác."
              actionLabel="Hiển thị tất cả"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-subtle bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="w-11 px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={allSelectableChecked}
                      disabled={selectableIds.length === 0}
                      onChange={onToggleSelectAll}
                      aria-label="Chọn tất cả phòng đang nợ"
                      className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500 cursor-pointer"
                    />
                  </th>
                  <th className="px-3 py-3">Phòng &amp; Khách thuê</th>
                  <th className="px-3 py-3">Mã hóa đơn &amp; Kỳ</th>
                  <th className="px-3 py-3 text-right">Nợ gốc</th>
                  <th className="px-3 py-3 text-center">Trễ hạn</th>
                  <th className="px-3 py-3 text-right">Phạt quá hạn</th>
                  <th className="px-3 py-3 text-right">Tổng nợ cần thu</th>
                  <th className="px-3 py-3">Trạng thái rủi ro</th>
                  <th className="px-4 py-3 text-right">Xử lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70 text-xs">
                {records.map((record) => {
                  const isActiveDebt = isActiveDebtRecord(record);
                  const isChecked = selectedIds.includes(record.id);
                  const isRowPending = pendingRecordId === record.id;
                  const statusMeta = DEBT_STATUS_META[record.status];
                  const progressPct = Math.round(
                    (record.paidAmountVnd / Math.max(1, record.originalInvoiceTotalVnd)) * 100,
                  );

                  return (
                    <tr
                      key={record.id}
                      className={`transition-colors hover:bg-canvas/55 ${
                        record.status === 'bad_debt' ? 'bg-rose-50/20' : ''
                      }`}
                    >
                      <td className="px-4 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={!isActiveDebt}
                          onChange={() => onToggleSelect(record.id)}
                          aria-label={`Chọn ${record.roomCode} gửi nhắc nợ`}
                          className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500 cursor-pointer disabled:opacity-40"
                        />
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-heading text-xs font-bold ${
                              record.status === 'bad_debt'
                                ? 'bg-rose-100 text-rose-700'
                                : record.status === 'partial'
                                  ? 'bg-sky-100 text-sky-700'
                                  : record.status === 'settled' || record.status === 'liquidated'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-brand-50 text-brand-600'
                            }`}
                          >
                            {record.roomCode.replace('P.', '')}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-text-primary">
                              <span className="truncate">{record.tenantName}</span>
                              {record.status === 'bad_debt' && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-rose-600"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-text-muted whitespace-nowrap">
                              {record.tenantPhone} • {record.floorLabel}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div className="font-semibold text-text-primary whitespace-nowrap">
                          {record.invoiceCode}
                        </div>
                        {record.status === 'partial' ? (
                          <p className="mt-0.5 text-[11px] font-medium text-sky-700 whitespace-nowrap">
                            Đã trả: {record.paidAmountVnd.toLocaleString('vi-VN')} /{' '}
                            {record.originalInvoiceTotalVnd.toLocaleString('vi-VN')} đ
                          </p>
                        ) : (
                          <p className="mt-0.5 text-[11px] text-text-muted whitespace-nowrap">
                            Kỳ {record.billingPeriod} • Hạn: {record.dueDateLabel}
                          </p>
                        )}
                      </td>

                      <td className="px-3 py-4 text-right">
                        <div className="whitespace-nowrap font-semibold tabular-nums text-text-primary">
                          {formatVnd(record.principalRemainingVnd)}
                        </div>
                        <p className="mt-0.5 text-[11px] text-text-muted">{record.noteSummary}</p>
                      </td>

                      <td className="px-3 py-4 text-center">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${statusMeta.daysBadgeClass}`}
                        >
                          {record.status === 'settled' || record.status === 'liquidated'
                            ? 'Đã chốt'
                            : `${record.overdueDays} ngày`}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-right">
                        <span className="whitespace-nowrap font-semibold tabular-nums text-amber-700">
                          {record.latePenaltyVnd > 0
                            ? `+${formatVnd(record.latePenaltyVnd)}`
                            : '0 đ'}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-right">
                        <span
                          className={`whitespace-nowrap font-heading text-sm font-bold tabular-nums ${
                            record.status === 'bad_debt'
                              ? 'text-rose-600'
                              : record.status === 'partial'
                                ? 'text-sky-700'
                                : record.status === 'settled' || record.status === 'liquidated'
                                  ? 'text-emerald-700'
                                  : 'text-text-primary'
                          }`}
                        >
                          {formatVnd(record.totalDueVnd)}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${statusMeta.badgeClass}`}
                        >
                          {record.status === 'bad_debt' && 'NỢ XẤU CẤP 3'}
                          {record.status === 'overdue' && `Quá hạn ${record.overdueDays} ngày`}
                          {record.status === 'partial' && `Đã thu ${progressPct}% • Trả góp`}
                          {record.status === 'settled' && 'Đã tất toán đủ'}
                          {record.status === 'liquidated' && 'Đã thanh lý HĐ'}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {record.status === 'bad_debt' && (
                            <>
                              <button
                                type="button"
                                disabled={isRowPending}
                                onClick={() => onOpenBadDebtLiquidation(record.id)}
                                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-soft-xs transition hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                              >
                                <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
                                Thanh lý
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenDetailDrawer(record.id)}
                                aria-label={`Xem chi tiết nợ ${record.roomCode}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary hover:bg-brand-50 hover:text-brand-600 cursor-pointer"
                              >
                                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </>
                          )}

                          {record.status === 'overdue' && (
                            <>
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                isLoading={isRowPending}
                                onClick={() =>
                                  onSendReminder({ recordId: record.id, channel: 'SMS' })
                                }
                                className="whitespace-nowrap"
                              >
                                Nhắc nợ
                              </Button>
                              <button
                                type="button"
                                onClick={() => onOpenDetailDrawer(record.id)}
                                aria-label={`Xem chi tiết công nợ ${record.roomCode}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary hover:bg-brand-50 hover:text-brand-600 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </>
                          )}

                          {record.status === 'partial' && (
                            <>
                              <Button
                                type="button"
                                variant="eco"
                                size="sm"
                                onClick={() => onOpenCollectPayment(record.id)}
                                className="whitespace-nowrap"
                              >
                                Thu tiền
                              </Button>
                              <button
                                type="button"
                                onClick={() => onOpenInstallmentHistory(record.id)}
                                aria-label={`Xem lịch sử trả góp ${record.roomCode}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-text-secondary hover:bg-brand-50 hover:text-brand-600 cursor-pointer"
                              >
                                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </>
                          )}

                          {record.status === 'settled' && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => onOpenInstallmentHistory(record.id)}
                              className="whitespace-nowrap"
                            >
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              Xem biên lai
                            </Button>
                          )}

                          {record.status === 'liquidated' && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => onOpenBadDebtLiquidation(record.id)}
                              className="whitespace-nowrap"
                            >
                              <FileSpreadsheet className="mr-1 h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                              Xem hồ sơ
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Risk Summary */}
        <footer className="flex flex-col gap-2 border-t border-border-subtle bg-slate-50/75 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4 text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
              Nợ xấu (&gt;5 ngày): <strong>{String(summary.badDebtCount).padStart(2, '0')}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              Quá hạn nhẹ: <strong>{String(summary.overdueLightCount).padStart(2, '0')}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" aria-hidden="true" />
              Đã thanh toán 1 phần: <strong>{String(summary.partialCount).padStart(2, '0')}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-text-muted">
              Tổng cộng thu đợt này:{' '}
              <strong className="whitespace-nowrap font-heading text-sm text-rose-600 tabular-nums">
                {formatVnd(summary.totalOutstandingVnd)}
              </strong>{' '}
              <span className="text-[11px]">(Đã gồm tiền phạt quá hạn)</span>
            </span>
            <Badge variant="info" className="whitespace-nowrap">
              Tỷ lệ nợ trễ: {summary.delayedRoomsCount}/{summary.occupiedRoomsCount} phòng
            </Badge>
          </div>
        </footer>
      </section>
    </div>
  );
};

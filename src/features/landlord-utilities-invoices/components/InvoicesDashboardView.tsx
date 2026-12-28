import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Eye,
  FileSpreadsheet,
  Gauge,
  Landmark,
  Printer,
  RotateCcw,
  Search,
  Wallet,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';

import {
  BILLING_PERIOD_OPTIONS,
  FLOOR_FILTER_OPTIONS,
  INVOICE_STATUS_META,
  INVOICE_TAB_OPTIONS,
} from '../constants';
import type {
  InvoicesDashboardViewProps,
  InvoiceTabFilter,
  LandlordPeriodicInvoice,
} from '../types';
import { formatVnd } from '../utils/helpers';

export const InvoicesDashboardView: React.FC<InvoicesDashboardViewProps> = ({
  overview,
  invoices,
  allFilteredCount,
  tabCounts,
  activeTab,
  periodFilter,
  floorFilter,
  searchQuery,
  currentPage,
  pageSize,
  selectedInvoiceIds,
  pendingActionsByTarget,
  onTabChange,
  onPeriodChange,
  onFloorChange,
  onSearchChange,
  onResetFilters,
  onPageChange,
  onToggleSelectInvoice,
  onToggleSelectAllVisible,
  onClearSelection,
  onOpenMeterReadings,
  onOpenBatchIssue,
  onOpenDetail,
  onApprovePayment,
  onBatchApproveSelected,
  onSendReminder,
}) => {
  const { summary } = overview;
  const totalPages = Math.max(1, Math.ceil(allFilteredCount / pageSize));
  const startEntry = allFilteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(allFilteredCount, currentPage * pageSize);

  const visibleIds = invoices.map((item) => item.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedInvoiceIds.includes(id));

  const selectedPendingApprovalIds = overview.invoices
    .filter((inv) => selectedInvoiceIds.includes(inv.id) && inv.status === 'pending_approval')
    .map((inv) => inv.id);

  const isFilterDirty =
    activeTab !== 'all' ||
    periodFilter !== '10/2026' ||
    floorFilter !== 'all' ||
    searchQuery.trim() !== '';

  const renderPrimaryAction = (invoice: LandlordPeriodicInvoice) => {
    const isPending = Boolean(pendingActionsByTarget[invoice.id]);

    if (invoice.status === 'pending_approval') {
      return (
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={isPending}
          onClick={() => onApprovePayment(invoice.id)}
          className="h-8 rounded-lg bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-600 whitespace-nowrap"
        >
          Duyệt tiền
        </Button>
      );
    }

    if (invoice.status === 'unpaid') {
      return (
        <button
          type="button"
          disabled={isPending}
          onClick={() => onSendReminder(invoice.id)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          {invoice.reminderCount > 0 ? `Đã nhắc (${invoice.reminderCount})` : 'Nhắc nộp'}
        </button>
      );
    }

    if (invoice.status === 'partial') {
      return (
        <button
          type="button"
          onClick={() => onOpenDetail(invoice.id)}
          className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-text-primary transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 whitespace-nowrap cursor-pointer"
        >
          Lịch sử đóng
        </button>
      );
    }

    if (invoice.status === 'overdue') {
      return (
        <button
          type="button"
          disabled={isPending}
          onClick={() => onSendReminder(invoice.id)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          Đòi nợ khẩn
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onOpenDetail(invoice.id)}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-text-primary transition hover:bg-slate-100 whitespace-nowrap cursor-pointer"
      >
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        In phiếu
      </button>
    );
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-text-muted"
          >
            <span>Tài chính &amp; Vận hành</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-semibold text-brand-500">Điện nước &amp; Hóa đơn</span>
          </nav>
          <h1 className="font-heading text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
            Quản Lý Điện Nước &amp; Hóa Đơn Định Kỳ
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenMeterReadings}
            className="h-10 rounded-xl border-slate-200 bg-white px-4 text-sm font-semibold text-text-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 shadow-soft-sm whitespace-nowrap"
          >
            <Zap className="mr-1.5 h-4 w-4 text-brand-500" aria-hidden="true" />
            Chốt điện nước hàng loạt
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onOpenBatchIssue}
            className="h-10 rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 shadow-soft-md whitespace-nowrap"
          >
            <FileSpreadsheet className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Phát hành hóa đơn kỳ này
          </Button>
        </div>
      </header>

      {/* 4 KPI Cards */}
      <section
        aria-label="Chỉ số điện nước và hóa đơn kỳ này"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={onOpenMeterReadings}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft-md cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-text-muted">
              Tiến độ chốt số tháng {overview.activeBillingPeriod}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <Gauge className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-text-primary">
            {summary.metersFinalizedCount}/{summary.occupiedRoomsCount} phòng
          </div>
        </button>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-text-muted">Tổng tiền hóa đơn kỳ này</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 whitespace-nowrap font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-text-primary">
            {formatVnd(summary.totalInvoiceAmountVnd)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onTabChange('pending_approval')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-soft-md cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-text-muted">Khách báo đã chuyển khoản</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-amber-500">
              {String(summary.pendingApprovalCount).padStart(2, '0')} hóa đơn
            </span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
              Cần duyệt sao kê
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('overdue')}
          className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-soft-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-soft-md cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-text-muted">Hóa đơn quá hạn thanh toán</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 font-heading text-2xl sm:text-[26px] font-bold tabular-nums text-rose-600">
            {String(summary.overdueCount).padStart(2, '0')} phòng
          </div>
        </button>
      </section>

      {/* Toolbar */}
      <section
        aria-label="Bộ lọc danh sách hóa đơn"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft-sm xl:flex-row xl:items-center xl:justify-between"
      >
        <div
          role="tablist"
          aria-label="Trạng thái hóa đơn"
          className="flex flex-wrap items-center gap-1.5 min-w-0"
        >
          {INVOICE_TAB_OPTIONS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = tabCounts[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.key as InvoiceTabFilter)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'border-brand-600 bg-brand-500 font-bold text-white shadow-soft-md hover:bg-brand-600'
                    : 'border-slate-200/80 bg-slate-50/90 font-medium text-text-secondary hover:border-brand-300 hover:bg-brand-50 hover:font-semibold hover:text-brand-600 hover:shadow-soft-sm'
                }`}
              >
                {tab.dotColor && (
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      isActive ? 'bg-white' : tab.dotColor
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-text-muted'
                  }`}
                >
                  ({String(count).padStart(2, '0')})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 xl:flex-nowrap">
          <div className="relative min-w-[165px] flex-1 sm:w-44 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Tìm mã HĐ, phòng..."
              aria-label="Tìm theo mã hóa đơn, số phòng hoặc tên khách thuê"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs font-medium text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Chọn kỳ hóa đơn"
            value={periodFilter}
            onChange={(event) => onPeriodChange(event.target.value)}
            className="h-9 shrink-0 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-text-primary hover:border-brand-300 focus:border-brand-500 focus:outline-none cursor-pointer"
          >
            {BILLING_PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo tầng"
            value={floorFilter}
            onChange={(event) => onFloorChange(event.target.value)}
            className="h-9 shrink-0 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-text-primary hover:border-brand-300 focus:border-brand-500 focus:outline-none cursor-pointer"
          >
            {FLOOR_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!isFilterDirty}
            onClick={onResetFilters}
            title="Đặt lại bộ lọc"
            aria-label="Đặt lại bộ lọc"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-text-secondary transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Invoices Table */}
      <section
        aria-label="Danh sách hóa đơn định kỳ"
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm"
      >
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1060px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                <th className="w-11 px-4 py-3.5 text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={onToggleSelectAllVisible}
                    aria-label="Chọn tất cả hóa đơn trên trang này"
                    className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500 cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3.5">Mã hóa đơn &amp; Phòng</th>
                <th className="px-4 py-3.5">Khách thuê (Chủ HĐ)</th>
                <th className="px-4 py-3.5">Tiêu thụ Điện / Nước</th>
                <th className="px-4 py-3.5">Chi tiết khoản phải thu</th>
                <th className="px-4 py-3.5">Tổng tiền &amp; Đã trả</th>
                <th className="px-4 py-3.5">Trạng thái hóa đơn</th>
                <th className="px-5 py-3.5 text-right">Thao tác nghiệp vụ</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {invoices.map((invoice) => {
                const isSelected = selectedInvoiceIds.includes(invoice.id);
                const statusMeta = INVOICE_STATUS_META[invoice.status];
                return (
                  <tr
                    key={invoice.id}
                    className={`transition hover:bg-slate-50/70 ${
                      isSelected ? 'bg-brand-50/25' : ''
                    }`}
                  >
                    <td className="px-4 py-4 text-center align-middle">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectInvoice(invoice.id)}
                        aria-label={`Chọn hóa đơn ${invoice.invoiceCode}`}
                        className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500 cursor-pointer"
                      />
                    </td>

                    <td className="px-4 py-4 align-top space-y-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(invoice.id)}
                        className="font-heading text-xs font-bold text-text-primary hover:text-brand-500 cursor-pointer"
                      >
                        {invoice.invoiceCode}
                      </button>
                      <div>
                        <span className="inline-flex items-center rounded-lg border border-brand-200 bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-600">
                          {invoice.roomCode} ({invoice.floorLabel})
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top space-y-0.5">
                      <div className="font-heading text-sm font-bold text-text-primary">
                        {invoice.tenantName}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        {invoice.tenantPhone} • {invoice.occupantsSummary}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top space-y-1 text-xs">
                      <div className="flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                        <span>
                          Điện: <strong>{invoice.electricUsedKwh} kWh</strong>{' '}
                          <span className="text-[11px] text-text-muted">
                            ({invoice.electricOld} → {invoice.electricNew})
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 shrink-0 text-sky-500" aria-hidden="true" />
                        <span className="text-text-secondary">
                          {invoice.waterMode === 'fixed_per_person'
                            ? `Nước: Khoán ${invoice.waterOccupants} người (${invoice.waterCostVnd.toLocaleString('vi-VN')}đ)`
                            : `Nước đồng hồ: ${invoice.waterUsedM3 ?? 0} m³ (${invoice.waterCostVnd.toLocaleString('vi-VN')}đ)`}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top space-y-0.5 text-[11px]">
                      {invoice.summaryDetailsLines.map((line) => (
                        <div
                          key={line}
                          className={
                            line.toLowerCase().includes('phạt')
                              ? 'font-semibold text-rose-600'
                              : 'text-text-muted'
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </td>

                    <td className="px-4 py-4 align-top space-y-0.5">
                      <div
                        className={`whitespace-nowrap font-heading text-sm font-bold tabular-nums ${
                          invoice.status === 'overdue' ? 'text-rose-600' : 'text-text-primary'
                        }`}
                      >
                        {formatVnd(invoice.totalAmountVnd)}
                      </div>
                      <div
                        className={`whitespace-nowrap text-[11px] font-medium ${
                          invoice.status === 'pending_approval' || invoice.status === 'paid'
                            ? 'text-emerald-600'
                            : invoice.status === 'partial'
                              ? 'text-brand-500'
                              : 'text-text-muted'
                        }`}
                      >
                        {invoice.status === 'partial'
                          ? `Đã trả: ${formatVnd(invoice.paidAmountVnd)} • Thiếu: ${formatVnd(
                              invoice.totalAmountVnd - invoice.paidAmountVnd,
                            )}`
                          : invoice.status === 'pending_approval'
                            ? `Đã nộp: ${formatVnd(invoice.paidAmountVnd)}`
                            : `Đã trả: ${formatVnd(invoice.paidAmountVnd)}`}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {invoice.status === 'pending_approval' && (
                          <Clock className="h-3 w-3" aria-hidden="true" />
                        )}
                        {invoice.status === 'paid' && (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        )}
                        {invoice.status === 'overdue' && (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {statusMeta.label}
                      </span>
                    </td>

                    <td className="px-5 py-4 align-top">
                      <div className="flex items-center justify-end gap-1.5">
                        {renderPrimaryAction(invoice)}
                        <button
                          type="button"
                          onClick={() => onOpenDetail(invoice.id)}
                          title="Xem chi tiết hóa đơn"
                          aria-label={`Xem chi tiết ${invoice.invoiceCode}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-500 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile fallback */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {invoices.map((invoice) => {
            const statusMeta = INVOICE_STATUS_META[invoice.status];
            return (
              <div key={invoice.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-heading text-sm font-bold text-text-primary">
                      {invoice.invoiceCode} • {invoice.roomCode}
                    </div>
                    <div className="text-xs text-text-muted">{invoice.tenantName}</div>
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap font-heading text-sm font-bold text-text-primary">
                    {formatVnd(invoice.totalAmountVnd)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {renderPrimaryAction(invoice)}
                    <button
                      type="button"
                      onClick={() => onOpenDetail(invoice.id)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-brand-500 cursor-pointer"
                    >
                      Chi tiết
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick batch approval footer + pagination */}
        <div className="border-t border-slate-100 bg-white">
          {selectedPendingApprovalIds.length > 0 && (
            <div className="flex flex-col gap-2.5 border-b border-indigo-100 bg-brand-50/50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-primary">
                <Building2 className="h-4 w-4 text-brand-500" aria-hidden="true" />
                <span>
                  Đang chọn{' '}
                  <strong className="text-brand-600">
                    {String(selectedPendingApprovalIds.length).padStart(2, '0')} hóa đơn
                  </strong>{' '}
                  có bill chuyển khoản chờ duyệt
                </span>
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="rounded px-2 py-0.5 text-[11px] font-semibold text-text-muted hover:bg-white hover:text-text-primary cursor-pointer"
                >
                  Bỏ chọn
                </button>
              </div>

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onBatchApproveSelected}
                className="h-9 rounded-xl bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-600 shadow-soft-sm whitespace-nowrap"
              >
                Duyệt nhanh {String(selectedPendingApprovalIds.length).padStart(2, '0')} khoản thu
                này vào sổ sách
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}

          <div className="flex flex-col items-center justify-between gap-3 px-5 py-3.5 sm:flex-row">
            <p className="text-xs text-text-muted">
              Hiển thị{' '}
              <span className="font-semibold text-text-primary">
                {startEntry} - {endEntry}
              </span>{' '}
              trên tổng số{' '}
              <span className="font-semibold text-text-primary">{allFilteredCount}</span> hóa đơn
            </p>

            <nav aria-label="Phân trang hóa đơn" className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
                aria-label="Trang trước"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-text-secondary transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
                const isCurrent = page === currentPage;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => onPageChange(page)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition cursor-pointer ${
                      isCurrent
                        ? 'bg-brand-500 text-white shadow-soft-sm'
                        : 'border border-slate-200 bg-white text-text-secondary hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                aria-label="Trang tiếp theo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-text-secondary transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
};

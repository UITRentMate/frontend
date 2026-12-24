import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Building2,
  CheckCircle2,
  Eye,
  FilePlus2,
  FileText,
  Pencil,
  Rocket,
  Save,
  ShieldCheck,
  Wallet,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';

import type { BatchIssueInvoicesViewProps } from '../types';
import { formatVnd, paginateList } from '../utils/helpers';

export const BatchIssueInvoicesView: React.FC<BatchIssueInvoicesViewProps> = ({
  overview,
  queue,
  selectedRoomCodes,
  currentPage,
  pageSize,
  isPending,
  onBackToDashboard,
  onOpenMeterReadings,
  onToggleRoom,
  onToggleSelectAllRooms,
  onPageChange,
  onOpenSurchargeModal,
  onPreviewRoomInvoice,
  onSaveDraft,
  onConfirmIssue,
}) => {
  const { summary } = overview;
  const paginated = paginateList(queue, currentPage, pageSize);

  const selectedItems = queue.filter((item) => selectedRoomCodes.includes(item.roomCode));
  const selectedTotalVnd = selectedItems.reduce((sum, item) => sum + item.totalAmountVnd, 0);
  const carryoverCount = queue.filter((item) => item.controlStatus === 'carryover').length;
  const readyCount = queue.length - carryoverCount;
  const allSelected = queue.length > 0 && selectedRoomCodes.length === queue.length;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Top Back Link & Header */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại danh sách hóa đơn
        </button>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Lập &amp; Phát Hành Hóa Đơn Hàng Loạt • Kỳ {overview.activeBillingPeriod}
            </h1>
            <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-600">
              {queue.length}/{overview.summary.occupiedRoomsCount} Phòng có khách
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenMeterReadings}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                overview.metersFinalized
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {overview.metersFinalized
                ? 'Bước 2/2: Đã chốt điện nước → Sẵn sàng phát hành'
                : 'Bước 2/2: Chưa khóa chốt số (Bấm để rà soát)'}
            </button>

            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenSurchargeModal()}
              className="h-9 rounded-xl border-slate-200 bg-white px-3.5 text-xs font-semibold text-text-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 whitespace-nowrap"
            >
              <FilePlus2 className="mr-1.5 h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              + Thêm phụ phí phát sinh
            </Button>
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-muted">
            <span>Doanh thu dự kiến kỳ này</span>
            <Wallet className="h-4 w-4 text-brand-500" aria-hidden="true" />
          </div>
          <div className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-text-primary">
            {formatVnd(
              summary.batchRentAndServiceTotalVnd +
                summary.batchUtilitiesTotalVnd +
                summary.batchSurchargeAndDebtTotalVnd,
            )}
          </div>
          <div className="mt-2 text-xs text-emerald-700 font-medium">
            ● Tổng {queue.length} phòng đang có người ở
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-muted">
            <span>Tiền phòng &amp; DV cố định</span>
            <Building2 className="h-4 w-4 text-brand-500" aria-hidden="true" />
          </div>
          <div className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-text-primary">
            {formatVnd(summary.batchRentAndServiceTotalVnd)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-muted">
            <span>Điện nước theo tiêu thụ</span>
            <Zap className="h-4 w-4 text-brand-500" aria-hidden="true" />
          </div>
          <div className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-text-primary">
            {formatVnd(summary.batchUtilitiesTotalVnd)}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-soft-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-800">
            <span>Nợ cũ &amp; Chi phí phát sinh</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <div className="mt-2 whitespace-nowrap font-heading text-2xl font-bold tabular-nums text-amber-600">
            {formatVnd(summary.batchSurchargeAndDebtTotalVnd)}
          </div>
        </div>
      </section>

      {/* Batch Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 font-bold text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAllRooms}
                className="h-4 w-4 rounded border-slate-300 text-brand-500"
              />
              Chọn tất cả ({queue.length} phòng)
            </label>
            <span className="font-semibold text-emerald-700">● {readyCount} phòng sẵn sàng</span>
            <span className="font-semibold text-amber-700">
              ● {carryoverCount} phòng có nợ / phát sinh
            </span>
          </div>
          <div className="text-text-muted">
            Kỳ hóa đơn: <strong className="text-text-primary">{overview.billingCycleLabel}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                <th className="w-11 px-4 py-3 text-center">Chọn</th>
                <th className="px-4 py-3">Mã dự kiến &amp; Phòng</th>
                <th className="px-4 py-3">Chủ hợp đồng</th>
                <th className="px-4 py-3 text-right">Phòng &amp; DV cố định</th>
                <th className="px-4 py-3 text-right">Điện nước (UC-20)</th>
                <th className="px-4 py-3 text-right">Phát sinh / Nợ</th>
                <th className="px-4 py-3 text-right">Tổng phải thu</th>
                <th className="px-4 py-3 text-center">Kiểm soát</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-xs">
              {paginated.items.map((item) => {
                const isSelected = selectedRoomCodes.includes(item.roomCode);
                const isCarryover = item.controlStatus === 'carryover';
                return (
                  <tr
                    key={item.id}
                    className={`transition hover:bg-slate-50/70 ${
                      isCarryover ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleRoom(item.roomCode)}
                        aria-label={`Chọn phát hành phòng ${item.roomCode}`}
                        className="h-4 w-4 rounded border-slate-300 text-brand-500 cursor-pointer"
                      />
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                          isCarryover
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-brand-200 bg-brand-50 text-brand-600'
                        }`}
                      >
                        {item.roomCode} ({item.floorLabel})
                      </span>
                      <div className="mt-1 text-[11px] text-text-muted">{item.draftCode}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-heading text-sm font-bold text-text-primary">
                        {item.tenantName}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        {item.tenantPhone} • {item.tenantSubLabel}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="whitespace-nowrap font-heading font-bold tabular-nums text-text-primary">
                        {formatVnd(item.rentVnd + item.serviceVnd)}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        Phòng {(item.rentVnd / 1000).toLocaleString('vi-VN')}k + DV{' '}
                        {(item.serviceVnd / 1000).toLocaleString('vi-VN')}k
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="whitespace-nowrap font-heading font-bold tabular-nums text-text-primary">
                        {formatVnd(item.electricCostVnd + item.waterCostVnd)}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        Điện {item.electricUsedKwh} kWh + Nước{' '}
                        {item.waterUsedM3 !== undefined
                          ? `${item.waterUsedM3} m³`
                          : `${(item.waterCostVnd / 1000).toLocaleString('vi-VN')}k`}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      {item.priorDebtAndSurchargeVnd !== 0 ? (
                        <span
                          className={`inline-block whitespace-nowrap rounded-lg px-2 py-0.5 font-heading font-bold tabular-nums ${
                            item.priorDebtAndSurchargeVnd > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {item.priorDebtAndSurchargeVnd > 0 ? '+' : ''}
                          {formatVnd(item.priorDebtAndSurchargeVnd)}
                        </span>
                      ) : (
                        <span className="text-text-muted">0 đ</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`whitespace-nowrap font-heading text-sm font-bold tabular-nums ${
                          isCarryover ? 'text-amber-700' : 'text-text-primary'
                        }`}
                      >
                        {formatVnd(item.totalAmountVnd)}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      {isCarryover ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          <Bell className="h-3 w-3" aria-hidden="true" />
                          Kết chuyển
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Đủ điều kiện
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPreviewRoomInvoice(item.roomCode)}
                          title={`Xem trước hóa đơn ${item.roomCode}`}
                          aria-label={`Xem trước hóa đơn ${item.roomCode}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-500 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenSurchargeModal(item.roomCode)}
                          title={`Thêm phụ phí / giảm trừ cho ${item.roomCode}`}
                          aria-label={`Điều chỉnh khoản thu ${item.roomCode}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-500 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-text-muted">
            <span>
              Hiển thị{' '}
              <strong className="text-text-primary">
                {paginated.items.length} / {queue.length}
              </strong>{' '}
              hóa đơn trong hàng đợi phát hành
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Tự động khóa sổ chỉ số công tơ UC-20
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginated.currentPage <= 1}
              onClick={() => onPageChange(paginated.currentPage - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-text-secondary hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Trang trước
            </button>
            <span className="font-semibold text-text-primary tabular-nums">
              {paginated.currentPage}/{paginated.totalPages}
            </span>
            <button
              type="button"
              disabled={paginated.currentPage >= paginated.totalPages}
              onClick={() => onPageChange(paginated.currentPage + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-text-secondary hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Trang sau
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Sticky Publish Bar */}
      <footer className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft-md lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
          <span>
            Hóa đơn sau khi phát hành sẽ mang trạng thái{' '}
            <strong className="text-text-primary">&quot;Chưa thanh toán&quot;</strong> (Hạn nộp:{' '}
            <strong className="text-text-primary">{overview.dueDateLabel}</strong>). Hệ thống tự
            động gửi thông báo chi tiết qua App/SMS tới cả Chủ hợp đồng và Người ở cùng.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const firstCode = selectedRoomCodes[0] || queue[0]?.roomCode;
              if (firstCode) {
                onPreviewRoomInvoice(firstCode);
              }
            }}
            className="whitespace-nowrap"
          >
            <FileText className="mr-1.5 h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
            Xem mẫu hóa đơn (PDF)
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onSaveDraft}
            className="whitespace-nowrap"
          >
            <Save className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Lưu bản nháp
          </Button>

          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            disabled={selectedItems.length === 0}
            onClick={onConfirmIssue}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            <Rocket className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Xác nhận Phát hành {selectedItems.length} Hóa đơn ({formatVnd(selectedTotalVnd)})
          </Button>
        </div>
      </footer>
    </div>
  );
};

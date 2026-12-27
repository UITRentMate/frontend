import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  FileWarning,
  MoreVertical,
  Printer,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { CONTRACT_STATUS_META } from '../constants';
import type { ContractModalKind, ContractsTableProps, LandlordContractItem } from '../types';
import { formatIsoToShortDate, formatVnd } from '../utils/helpers';

export const ContractsTable: React.FC<ContractsTableProps> = ({
  contracts,
  totalCount,
  currentPage,
  pageSize,
  pendingActionsByTarget,
  onPageChange,
  onOpenModal,
  onPrintContract,
  onResetFilters,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    if (!openMenuId) {
      return;
    }
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-contract-action-menu]')) {
        setOpenMenuId(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startEntry = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(totalCount, currentPage * pageSize);

  const renderPrimaryActions = (contract: LandlordContractItem) => {
    const isPending = Boolean(pendingActionsByTarget[contract.id]);

    if (contract.status === 'active') {
      return (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onOpenModal('detail', contract.id)}
            title="Xem hợp đồng"
            aria-label={`Xem hợp đồng ${contract.contractCode}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-indigo-200 hover:text-brand-500 cursor-pointer"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onPrintContract(contract)}
            title="Tải / In bản PDF"
            aria-label={`In hợp đồng ${contract.contractCode}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-indigo-200 hover:text-brand-500 cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => onOpenModal('detail', contract.id)}
            className="inline-flex h-8 items-center rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 text-xs font-semibold text-brand-500 transition hover:bg-indigo-100 disabled:opacity-60 cursor-pointer"
          >
            Chi tiết
          </button>
        </div>
      );
    }

    const actionConfig: Record<
      Exclude<LandlordContractItem['status'], 'active'>,
      {
        label: string;
        modalKind: ContractModalKind;
        buttonClass: string;
        icon: React.ReactNode;
      }
    > = {
      expiring_soon: {
        label: 'Gia hạn HĐ',
        modalKind: 'renew',
        buttonClass: 'bg-amber-500 hover:bg-amber-600 text-white shadow-soft-sm',
        icon: <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />,
      },
      pending_handover: {
        label: 'Biên bản bàn giao',
        modalKind: 'handover',
        buttonClass: 'bg-brand-500 hover:bg-brand-600 text-white shadow-soft-sm',
        icon: <ClipboardCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />,
      },
      settling_deposit: {
        label: 'Quyết toán cọc',
        modalKind: 'settle',
        buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft-sm',
        icon: <Wallet className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />,
      },
      overdue_violation: {
        label: 'Đơn phương thanh lý',
        modalKind: 'unilateral',
        buttonClass: 'bg-rose-600 hover:bg-rose-700 text-white shadow-soft-sm',
        icon: <FileWarning className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />,
      },
      ended: {
        label: 'Chi tiết',
        modalKind: 'detail',
        buttonClass: 'border border-slate-200 bg-white hover:bg-slate-50 text-text-primary',
        icon: <Eye className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />,
      },
    };

    const config = actionConfig[contract.status];
    const isMenuOpen = openMenuId === contract.id;

    return (
      <div
        data-contract-action-menu
        className="relative flex items-center justify-end gap-1.5"
      >
        <button
          type="button"
          disabled={isPending}
          onClick={() => onOpenModal(config.modalKind, contract.id)}
          className={`inline-flex h-9 items-center whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition disabled:opacity-60 cursor-pointer ${config.buttonClass}`}
        >
          {config.icon}
          {config.label}
        </button>

        <button
          type="button"
          onClick={() => setOpenMenuId((prev) => (prev === contract.id ? null : contract.id))}
          aria-label={`Thao tác khác cho ${contract.contractCode}`}
          aria-expanded={isMenuOpen}
          className="flex h-9 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-text-primary cursor-pointer"
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        {isMenuOpen && (
          <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft-lg">
            <button
              type="button"
              onClick={() => {
                setOpenMenuId(null);
                onOpenModal('detail', contract.id);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-primary hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Xem chi tiết hợp đồng
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenMenuId(null);
                onPrintContract(contract);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-primary hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Xem &amp; in bản A4 PDF
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderTimelineCell = (contract: LandlordContractItem) => {
    if (contract.status === 'active') {
      return (
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-text-primary">
            {formatIsoToShortDate(contract.startDateIso)} →{' '}
            {formatIsoToShortDate(contract.endDateIso)}
          </div>
          <div className="h-1.5 w-full max-w-[230px] overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-500 transition-all"
              style={{ width: `${Math.min(100, Math.max(5, contract.progressPercent))}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] max-w-[230px]">
            <span className="text-text-muted">{contract.scheduleSummary}</span>
            <span className="whitespace-nowrap font-semibold text-text-primary">
              {contract.daysRemainingLabel}
            </span>
          </div>
        </div>
      );
    }

    if (contract.status === 'expiring_soon') {
      return (
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-text-primary">
            {formatIsoToShortDate(contract.startDateIso)} →{' '}
            {formatIsoToShortDate(contract.endDateIso)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {contract.daysRemainingLabel}
            </span>
            {contract.scheduleAlertText && (
              <span className="text-[11px] font-medium text-text-secondary">
                {contract.scheduleAlertText}
              </span>
            )}
          </div>
        </div>
      );
    }

    if (contract.status === 'pending_handover') {
      return (
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {contract.daysRemainingLabel}
          </div>
          <p className="max-w-[260px] text-[11px] leading-relaxed text-text-muted">
            {contract.scheduleSummary}
          </p>
        </div>
      );
    }

    if (contract.status === 'settling_deposit') {
      return (
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {contract.daysRemainingLabel}
          </div>
          <p className="text-[11px] text-text-secondary">
            {contract.settlement.finalElectricPhotoLabel} • Nước:{' '}
            {contract.handover.waterNewReading} m³
          </p>
          {contract.scheduleAlertText && (
            <p className="text-[11px] font-semibold text-rose-600">{contract.scheduleAlertText}</p>
          )}
        </div>
      );
    }

    if (contract.status === 'overdue_violation') {
      return (
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            {contract.daysRemainingLabel}
          </span>
          {contract.scheduleAlertText && (
            <p className="max-w-[270px] text-[11px] font-medium leading-relaxed text-amber-700">
              {contract.scheduleAlertText}
            </p>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-1">
        <div className="text-xs font-semibold text-text-secondary">
          {contract.daysRemainingLabel}
        </div>
        <p className="max-w-[250px] text-[11px] text-text-muted">{contract.scheduleSummary}</p>
      </div>
    );
  };

  const renderFinancialCell = (contract: LandlordContractItem) => {
    if (contract.status === 'settling_deposit') {
      return (
        <div className="space-y-1.5">
          <div className="text-xs text-text-muted">
            Cọc gốc:{' '}
            <span className="whitespace-nowrap font-semibold text-text-primary">
              {formatVnd(contract.depositVnd)}
            </span>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5">
            <div className="text-[10px] font-medium text-emerald-700">
              Số dư thực hoàn khách:
            </div>
            <div className="whitespace-nowrap font-heading text-xs font-bold tabular-nums text-emerald-700">
              {formatVnd(contract.settlement.receiptAmountVnd)}
            </div>
          </div>
        </div>
      );
    }

    if (contract.status === 'overdue_violation') {
      return (
        <div className="space-y-1">
          <div className="text-xs text-text-muted">
            Cọc giữ:{' '}
            <span className="whitespace-nowrap font-semibold text-text-primary">
              {formatVnd(contract.depositVnd)}
            </span>
          </div>
          <div className="text-xs font-bold text-rose-600">
            Nợ lũy kế:{' '}
            <span className="whitespace-nowrap tabular-nums">
              {formatVnd(contract.debtAccumulatedVnd)}
            </span>
          </div>
          <div className="text-[11px] font-semibold text-rose-500">(Âm cọc bảo lưu)</div>
        </div>
      );
    }

    return (
      <div className="space-y-1">
        <div className="flex items-baseline gap-1">
          <span className="whitespace-nowrap font-heading text-sm font-bold tabular-nums text-text-primary">
            {formatVnd(contract.monthlyRentVnd)}
          </span>
          <span className="text-[11px] text-text-muted">/tháng</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted">
          <span>Cọc:</span>
          <span className="whitespace-nowrap font-semibold tabular-nums text-text-primary">
            {formatVnd(contract.depositVnd)}
          </span>
          {contract.depositTagLabel && (
            <span className="font-medium text-emerald-600">{contract.depositTagLabel}</span>
          )}
        </div>
      </div>
    );
  };

  if (contracts.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-soft-sm">
        <p className="font-heading text-base font-bold text-text-primary">
          Không tìm thấy hợp đồng phù hợp với bộ lọc hiện tại
        </p>
        <p className="mt-1 text-xs text-text-muted">
          Thử xóa từ khóa tìm kiếm hoặc chuyển về tab Tất cả để xem toàn bộ hợp đồng.
        </p>
        <div className="mt-4">
          <Button type="button" variant="outline" onClick={onResetFilters}>
            Đặt lại bộ lọc
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Danh sách hợp đồng thuê phòng"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm"
    >
      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              <th className="px-5 py-3.5">Mã HĐ &amp; Phòng</th>
              <th className="px-4 py-3.5">Đại diện đứng tên (Chủ HĐ)</th>
              <th className="px-4 py-3.5">Thời hạn HĐ &amp; Tiến trình</th>
              <th className="px-4 py-3.5">Giá thuê &amp; Tiền cọc</th>
              <th className="px-4 py-3.5">Trạng thái vòng đời</th>
              <th className="px-5 py-3.5 text-right">Thao tác nghiệp vụ theo ngữ cảnh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contracts.map((contract) => {
              const statusMeta = CONTRACT_STATUS_META[contract.status];
              return (
                <tr
                  key={contract.id}
                  className={`transition hover:bg-slate-50/70 ${
                    contract.status === 'overdue_violation' ? 'bg-rose-50/25' : ''
                  }`}
                >
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-bold ${statusMeta.roomPillClass}`}
                      >
                        {contract.roomCode} • {contract.floorLabel}
                      </span>
                      <div className="font-heading text-xs font-bold text-text-primary">
                        {contract.contractCode}
                      </div>
                      <div
                        className={`text-[11px] ${
                          contract.status === 'overdue_violation'
                            ? 'font-medium text-rose-600'
                            : contract.status === 'settling_deposit'
                              ? 'font-medium text-emerald-700'
                              : 'text-text-muted'
                        }`}
                      >
                        {contract.signedDateLabel}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="flex items-start gap-3">
                      {contract.tenant.avatarUrl ? (
                        <img
                          src={contract.tenant.avatarUrl}
                          alt={contract.tenant.name}
                          className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-heading text-xs font-bold text-brand-500">
                          {contract.tenant.initials}
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-heading text-sm font-bold text-text-primary">
                            {contract.tenant.name}
                          </span>
                          {contract.tenant.cccdVerified && (
                            <ShieldCheck
                              className="h-3.5 w-3.5 text-emerald-600"
                              aria-label="Đã xác thực CCCD"
                            />
                          )}
                        </div>
                        <div className="text-[11px] text-text-muted">
                          {contract.tenant.phone} •{' '}
                          <span
                            className={
                              contract.status === 'overdue_violation'
                                ? 'font-semibold text-rose-600'
                                : 'text-text-secondary'
                            }
                          >
                            {contract.status === 'settling_deposit' ||
                            contract.status === 'overdue_violation'
                              ? contract.tenant.occupationTag
                              : `${contract.tenant.occupantsCount} người ở`}
                          </span>
                        </div>
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            contract.status === 'overdue_violation'
                              ? 'bg-rose-50 text-rose-600'
                              : contract.status === 'settling_deposit'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-text-secondary'
                          }`}
                        >
                          {contract.tenant.statusTag || contract.tenant.occupationTag}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">{renderTimelineCell(contract)}</td>

                  <td className="px-4 py-4 align-top">{renderFinancialCell(contract)}</td>

                  <td className="px-4 py-4 align-top">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                        aria-hidden="true"
                      />
                      {statusMeta.label}
                    </span>
                  </td>

                  <td className="px-5 py-4 align-top text-right">
                    {renderPrimaryActions(contract)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card fallback */}
      <div className="divide-y divide-slate-100 lg:hidden">
        {contracts.map((contract) => {
          const statusMeta = CONTRACT_STATUS_META[contract.status];
          return (
            <div key={contract.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-bold ${statusMeta.roomPillClass}`}
                  >
                    {contract.roomCode} • {contract.floorLabel}
                  </span>
                  <div className="mt-1 font-heading text-sm font-bold text-text-primary">
                    {contract.contractCode} — {contract.tenant.name}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                  {statusMeta.label}
                </span>
              </div>
              {renderTimelineCell(contract)}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {renderFinancialCell(contract)}
                {renderPrimaryActions(contract)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3.5 sm:flex-row">
        <p className="text-xs text-text-muted">
          Hiển thị{' '}
          <span className="font-semibold text-text-primary">
            {startEntry} - {endEntry}
          </span>{' '}
          trên tổng số{' '}
          <span className="font-semibold text-text-primary">{totalCount}</span> hợp đồng thuê phòng
        </p>

        <nav aria-label="Phân trang hợp đồng" className="flex items-center gap-1.5">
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
    </section>
  );
};

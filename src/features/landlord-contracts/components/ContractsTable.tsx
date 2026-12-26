import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  PlayCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import type {
  ContractDetailDTO,
  ContractLifecycleStatus,
} from '@/features/contracts-deposits/types';
import {
  formatContractCode,
  getContractStatusLabelVi,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';
import { formatCurrency } from '@/utils';

export interface ContractsTableLiveProps {
  contracts: ContractDetailDTO[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  isFetching: boolean;
  isActionPending: boolean;
  onPageChange: (page: number) => void;
  onOpenDetail: (contractId: string) => void;
  onOpenHandover: (contract: ContractDetailDTO) => void;
  onOpenRenewal: (contract: ContractDetailDTO) => void;
  onOpenSettlement: (contract: ContractDetailDTO) => void;
  onActivateContract: (contractId: string) => void;
  onResetFilters: () => void;
}

function getStatusBadgeClass(status: ContractLifecycleStatus): string {
  switch (status) {
    case 'ACTIVE':
    case 'RENEWED':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'DEPOSIT_CONFIRMED':
      return 'border-sky-200 bg-sky-50 text-sky-700';
    case 'AWAITING_DEPOSIT':
    case 'PENDING_TENANT_CONFIRMATION':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    case 'DRAFT':
      return 'border-slate-200 bg-slate-100 text-slate-700';
    case 'LIQUIDATING':
      return 'border-indigo-200 bg-indigo-50 text-indigo-700';
    case 'CANCELLED':
    case 'EXPIRED':
    case 'TERMINATED':
    default:
      return 'border-rose-200 bg-rose-50 text-rose-700';
  }
}

export const ContractsTable: React.FC<ContractsTableLiveProps> = ({
  contracts,
  totalItems,
  currentPage,
  pageSize,
  totalPages,
  isFetching,
  isActionPending,
  onPageChange,
  onOpenDetail,
  onOpenHandover,
  onOpenRenewal,
  onOpenSettlement,
  onActivateContract,
  onResetFilters,
}) => {
  const startEntry = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(totalItems, currentPage * pageSize);

  const renderActions = (contract: ContractDetailDTO) => {
    const needsHandover =
      contract.status === 'DEPOSIT_CONFIRMED' && !contract.handoverRecord;
    const readyToActivate =
      contract.status === 'DEPOSIT_CONFIRMED' && Boolean(contract.handoverRecord);
    const hasPendingReceipt =
      contract.status === 'AWAITING_DEPOSIT' &&
      contract.depositReceipts.some((r) => r.status === 'PENDING');

    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {needsHandover && (
          <button
            type="button"
            disabled={isActionPending}
            onClick={() => onOpenHandover(contract)}
            className="inline-flex h-8 items-center whitespace-nowrap rounded-lg bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50 cursor-pointer"
          >
            <ClipboardCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Bàn giao E0/W0
          </button>
        )}

        {readyToActivate && (
          <button
            type="button"
            disabled={isActionPending}
            onClick={() => onActivateContract(contract.id)}
            className="inline-flex h-8 items-center whitespace-nowrap rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
          >
            <PlayCircle className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Kích hoạt HĐ
          </button>
        )}

        {contract.status === 'ACTIVE' && !contract.pendingMoveout && (
          <button
            type="button"
            disabled={isActionPending}
            onClick={() => onOpenRenewal(contract)}
            className="inline-flex h-8 items-center whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-text-primary hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            Gia hạn
          </button>
        )}

        {(contract.status === 'ACTIVE' ||
          contract.status === 'EXPIRED' ||
          contract.status === 'LIQUIDATING') && (
          <button
            type="button"
            disabled={isActionPending}
            onClick={() => onOpenSettlement(contract)}
            className="inline-flex h-8 items-center whitespace-nowrap rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
          >
            Thanh lý / Cọc
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenDetail(contract.id)}
          className={`inline-flex h-8 items-center whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition cursor-pointer ${
            hasPendingReceipt
              ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
              : 'border-indigo-200 bg-indigo-50/70 text-brand-500 hover:bg-indigo-100'
          }`}
        >
          <Eye className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          {hasPendingReceipt
            ? 'Duyệt cọc / Chi tiết'
            : contract.status === 'DRAFT'
              ? 'Sửa nháp / Gửi'
              : 'Chi tiết'}
        </button>
      </div>
    );
  };

  if (contracts.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-soft-sm">
        <p className="font-heading text-base font-bold text-text-primary">
          Không tìm thấy hợp đồng phù hợp
        </p>
        <p className="mt-1 text-xs text-text-muted">
          Thử xóa bộ lọc tìm kiếm hoặc duyệt yêu cầu thuê mới để tạo hợp đồng nháp.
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
      aria-busy={isFetching}
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm transition-opacity ${
        isFetching ? 'opacity-70' : ''
      }`}
    >
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              <th className="px-5 py-3.5">Mã HĐ &amp; Phòng</th>
              <th className="px-4 py-3.5">Người thuê đại diện</th>
              <th className="px-4 py-3.5">Thời hạn &amp; Hạn cọc</th>
              <th className="px-4 py-3.5">Giá thuê &amp; Tiền cọc</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="px-5 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contracts.map((contract) => {
              const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);
              const propertyName = contract.room?.property?.name ?? 'Khu trọ RentMate';
              const tenantName = contract.tenant?.fullName ?? 'Người thuê RentMate';
              const pendingReceiptsCount = contract.depositReceipts.filter(
                (r) => r.status === 'PENDING',
              ).length;

              return (
                <tr key={contract.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1">
                      <span className="inline-flex rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">
                        {roomCode}
                      </span>
                      <div className="font-heading text-xs font-bold text-text-primary">
                        {formatContractCode(contract.id)}
                      </div>
                      <div className="text-[11px] text-text-muted">{propertyName}</div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1">
                      <div className="font-heading text-sm font-bold text-text-primary">
                        {tenantName}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        Lưu trú: {Math.max(1, contract.residents?.length ?? 1)} người
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top text-xs space-y-1">
                    <div className="font-semibold text-text-primary">
                      {contract.startDate} → {contract.endDate}
                    </div>
                    {contract.status === 'AWAITING_DEPOSIT' && contract.depositDeadlineAt && (
                      <div className="text-[11px] font-medium text-amber-700">
                        Hạn cọc: {new Date(contract.depositDeadlineAt).toLocaleString('vi-VN')}
                      </div>
                    )}
                    {contract.status === 'DEPOSIT_CONFIRMED' && (
                      <div
                        className={`text-[11px] font-medium ${
                          contract.handoverRecord ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {contract.handoverRecord
                          ? `Đã chốt E0=${contract.handoverRecord.electricityE0} / W0=${contract.handoverRecord.waterW0}`
                          : 'Chưa lập biên bản bàn giao E0/W0'}
                      </div>
                    )}
                    {pendingReceiptsCount > 0 && (
                      <div className="text-[11px] font-semibold text-amber-700">
                        Có {pendingReceiptsCount} biên nhận cọc chờ duyệt
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-4 align-top text-xs space-y-1">
                    <div className="font-heading text-sm font-bold tabular-nums text-text-primary">
                      {formatCurrency(Number(contract.rentSnapshot))}
                      <span className="ml-1 font-sans text-[11px] font-normal text-text-muted">
                        /tháng
                      </span>
                    </div>
                    <div className="text-[11px] text-text-muted tabular-nums">
                      Cọc: <strong className="text-text-primary">{formatCurrency(Number(contract.depositSnapshot))}</strong>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusBadgeClass(contract.status)}`}
                    >
                      {getContractStatusLabelVi(contract.status)}
                    </span>
                  </td>

                  <td className="px-5 py-4 align-top text-right">
                    {renderActions(contract)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 lg:hidden">
        {contracts.map((contract) => {
          const roomCode = contract.room?.roomCode ?? contract.roomId.slice(0, 8);
          const tenantName = contract.tenant?.fullName ?? 'Người thuê RentMate';
          return (
            <div key={contract.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">
                    {roomCode}
                  </span>
                  <div className="mt-1 font-heading text-sm font-bold text-text-primary">
                    {formatContractCode(contract.id)} — {tenantName}
                  </div>
                </div>
                <span
                  className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusBadgeClass(contract.status)}`}
                >
                  {getContractStatusLabelVi(contract.status)}
                </span>
              </div>
              <div className="text-xs text-text-muted">
                {contract.startDate} → {contract.endDate} •{' '}
                {formatCurrency(Number(contract.rentSnapshot))}/tháng
              </div>
              {renderActions(contract)}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3.5 sm:flex-row">
        <p className="text-xs text-text-muted">
          Hiển thị{' '}
          <span className="font-semibold text-text-primary">
            {startEntry} - {endEntry}
          </span>{' '}
          trên tổng số{' '}
          <span className="font-semibold text-text-primary">{totalItems}</span> hợp đồng
        </p>

        <nav aria-label="Phân trang hợp đồng" className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Trang trước"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-text-secondary hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="px-2 text-xs font-semibold text-text-primary tabular-nums">
            Trang {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Trang tiếp theo"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-text-secondary hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </section>
  );
};

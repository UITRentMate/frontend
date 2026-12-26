import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, Search, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import {
  useLandlordContracts,
  type LandlordContractStatusTab,
} from '../hooks/useLandlordContracts';
import { ContractDetailA4Modal } from './ContractDetailA4Modal';
import { ContractRenewalModal } from './ContractRenewalModal';
import { ContractsHeroBanner } from './ContractsHeroBanner';
import { ContractsTable } from './ContractsTable';
import { DepositSettlementModal } from './DepositSettlementModal';
import { HandoverInspectionModal } from './HandoverInspectionModal';
import { UnilateralTerminationModal } from './UnilateralTerminationModal';

const STATUS_TABS: ReadonlyArray<{ key: LandlordContractStatusTab; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'DRAFT', label: 'Bản nháp' },
  { key: 'PENDING_TENANT_CONFIRMATION', label: 'Chờ khách XN' },
  { key: 'AWAITING_DEPOSIT', label: 'Chờ nộp cọc' },
  { key: 'DEPOSIT_CONFIRMED', label: 'Đã xác nhận cọc' },
  { key: 'ACTIVE', label: 'Đang hiệu lực' },
  { key: 'RENEWED', label: 'Đã gia hạn' },
  { key: 'LIQUIDATING', label: 'Đang thanh lý' },
  { key: 'CANCELLED', label: 'Đã hủy' },
  { key: 'EXPIRED', label: 'Hết hạn' },
  { key: 'TERMINATED', label: 'Đã thanh lý' },
];

export const LandlordContractsWorkspace: React.FC = () => {
  const vm = useLandlordContracts();
  const { query, detailQuery } = vm;

  if (query.isLoading && !query.data) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="h-12 w-72 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-14 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
        <div className="h-96 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
      </div>
    );
  }

  if (query.isError && !query.data) {
    return (
      <div className="p-4 sm:p-6">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-soft-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-lg font-bold text-text-primary">
            Không thể tải danh sách hợp đồng thuê
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            {query.error?.message ||
              'Hệ thống tạm thời gián đoạn kết nối. Vui lòng thử tải lại.'}
          </p>
          <div className="mt-5">
            <Button type="button" variant="primary" onClick={() => void query.refetch()}>
              <RefreshCw className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Thử tải lại
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <ContractsHeroBanner
        onExportReport={vm.handleExportCsv}
        exportDisabled={vm.items.length === 0}
      />

      {query.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <span>Không thể làm mới danh sách hợp đồng: {query.error?.message}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
          >
            Thử lại
          </Button>
        </div>
      )}

      {(vm.notice || vm.actionError) && (
        <div
          role={vm.actionError ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            vm.actionError
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50/90 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {vm.actionError ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            )}
            <span>{vm.actionError || vm.notice}</span>
          </div>
          <button
            type="button"
            onClick={vm.clearMessages}
            aria-label="Ẩn thông báo"
            className="rounded-lg p-1 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft-sm space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const isActive = vm.activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => vm.handleTabChange(tab.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-soft-sm'
                    : 'bg-slate-50 text-text-secondary hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={vm.searchInput}
            onChange={(event) => vm.setSearchInput(event.target.value)}
            placeholder="Tìm mã phòng, tên khu trọ hoặc tên khách thuê..."
            aria-label="Tìm kiếm hợp đồng"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs text-text-primary placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      <ContractsTable
        contracts={vm.items}
        totalItems={vm.totalItems}
        currentPage={vm.page}
        pageSize={vm.pageSize}
        totalPages={vm.totalPages}
        isFetching={query.isFetching}
        isActionPending={vm.mutations.isAnyPending}
        onPageChange={vm.setCurrentPage}
        onOpenDetail={vm.openDetailModal}
        onOpenHandover={vm.openHandoverModal}
        onOpenRenewal={vm.openRenewalModal}
        onOpenSettlement={vm.openSettlementModal}
        onActivateContract={(contractId) => vm.mutations.activate(contractId)}
        onResetFilters={vm.handleResetFilters}
      />

      <ContractDetailA4Modal
        isOpen={Boolean(vm.detailContractId)}
        isLoading={detailQuery.isLoading}
        loadError={detailQuery.isError ? detailQuery.error?.message : undefined}
        contract={detailQuery.data ?? null}
        isPending={vm.mutations.isAnyPending}
        activeAction={vm.mutations.activeAction}
        serverError={vm.modalError}
        notice={vm.notice}
        onClose={vm.closeDetailModal}
        onRetryLoad={() => {
          void detailQuery.refetch();
        }}
        onUpdateDraft={(contractId, payload) =>
          vm.mutations.updateDraft({ contractId, payload })
        }
        onSendDraft={(contractId) => vm.mutations.sendDraft(contractId)}
        onOpenHandover={(contract) => {
          vm.closeDetailModal();
          vm.openHandoverModal(contract);
        }}
        onOpenRenewal={(contract) => {
          vm.closeDetailModal();
          vm.openRenewalModal(contract);
        }}
        onOpenSettlement={(contract) => {
          vm.closeDetailModal();
          vm.openSettlementModal(contract);
        }}
        onOpenUnilateral={(contract) => {
          vm.closeDetailModal();
          vm.openUnilateralModal(contract);
        }}
        onActivate={(contractId) => vm.mutations.activate(contractId)}
        onCancelHold={(contractId, reason) =>
          vm.mutations.cancelHold({ contractId, reason })
        }
        onConfirmReceipt={(receiptId, contractId) =>
          vm.mutations.confirmDepositReceipt({ receiptId, contractId })
        }
        onRejectReceipt={(receiptId, contractId, rejectionReason) =>
          vm.mutations.rejectDepositReceipt({ receiptId, contractId, rejectionReason })
        }
        onSendReminder={(contractId) => vm.mutations.sendDepositReminder(contractId)}
      />

      <HandoverInspectionModal
        key={vm.handoverContract?.id ?? 'none'}
        contract={vm.handoverContract}
        isPending={vm.mutations.isAnyPending}
        serverError={vm.modalError}
        onClose={vm.closeHandoverModal}
        onSubmit={(contractId, payload) =>
          vm.mutations.recordHandover({ contractId, payload })
        }
      />

      <ContractRenewalModal
        key={vm.renewalContract?.id ?? 'none'}
        contract={vm.renewalContract}
        onClose={vm.closeRenewalModal}
        onSuccessNotice={vm.notifySuccess}
        onOpenContractDetail={(contractId) => {
          vm.closeRenewalModal();
          vm.openDetailModal(contractId);
        }}
      />

      <DepositSettlementModal
        key={vm.settlementContract?.id ?? 'none'}
        contract={vm.settlementContract}
        onClose={vm.closeSettlementModal}
        onSuccessNotice={vm.notifySuccess}
      />

      <UnilateralTerminationModal
        key={vm.unilateralContract?.id ?? 'none'}
        contract={vm.unilateralContract}
        onClose={vm.closeUnilateralModal}
        onSuccessNotice={vm.notifySuccess}
      />
    </div>
  );
};

import React from 'react';
import { AlertCircle, RefreshCw, Search } from 'lucide-react';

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
  { key: 'PENDING_TENANT_CONFIRMATION', label: 'Chờ khách xác nhận' },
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
      <div className="flex flex-col gap-5 text-[13px]">
        <div className="h-20 animate-pulse rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm" />
        <div className="h-24 animate-pulse rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm" />
        <div className="h-96 animate-pulse rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm" />
      </div>
    );
  }

  if (query.isError && !query.data) {
    return (
      <div className="flex flex-col gap-5 text-[13px]">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-[12px] border border-danger-border bg-surface-card p-8 text-center shadow-soft-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm bg-danger-soft text-danger">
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
    <div className="flex flex-col gap-5 text-[13px]">
      <ContractsHeroBanner
        onExportReport={vm.handleExportCsv}
        exportDisabled={vm.items.length === 0}
      />

      {query.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-danger-border bg-danger-soft px-4 py-3 text-xs font-medium text-danger"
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

      <section className="space-y-3 rounded-[12px] border border-border-subtle bg-surface-card p-4 shadow-soft-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const isActive = vm.activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => vm.handleTabChange(tab.key)}
                className={`cursor-pointer rounded-pill border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : 'border-border-subtle bg-white text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative max-w-md border-t border-border-subtle pt-3">
          <Search
            className="pointer-events-none absolute top-[calc(50%+6px)] left-3 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={vm.searchInput}
            onChange={(event) => vm.setSearchInput(event.target.value)}
            placeholder="Tìm mã phòng, tên khu trọ hoặc tên khách thuê..."
            aria-label="Tìm kiếm hợp đồng"
            className="h-10 w-full rounded-sm border border-border-subtle bg-canvas pr-3 pl-9 text-xs text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:bg-white focus:outline-none"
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
        notice=""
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

import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { CONTRACT_PAGE_SIZE } from '../constants';
import { useLandlordContracts } from '../hooks/useLandlordContracts';
import { ContractDetailA4Modal } from './ContractDetailA4Modal';
import { ContractRenewalModal } from './ContractRenewalModal';
import { ContractsHeroBanner } from './ContractsHeroBanner';
import { ContractsKpiStrip } from './ContractsKpiStrip';
import { ContractsTable } from './ContractsTable';
import { ContractsToolbar } from './ContractsToolbar';
import { DepositSettlementModal } from './DepositSettlementModal';
import { HandoverInspectionModal } from './HandoverInspectionModal';
import { UnilateralTerminationModal } from './UnilateralTerminationModal';

export const LandlordContractsWorkspace: React.FC = () => {
  const {
    query,
    overview,
    filteredContracts,
    paginated,
    tabCounts,
    floors,
    activeTab,
    searchQuery,
    durationFilter,
    floorFilter,
    activeModal,
    activeModalContract,
    notice,
    modalError,
    mutations,
    setNotice,
    handleTabChange,
    handleSearchChange,
    handleDurationFilterChange,
    handleFloorFilterChange,
    handleResetFilters,
    setCurrentPage,
    openModal,
    closeModal,
    handleExportCsv,
    handlePrintContract,
  } = useLandlordContracts();

  if (query.isLoading) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="h-12 w-72 animate-pulse rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((skeleton) => (
            <div key={skeleton} className="h-28 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
          ))}
        </div>
        <div className="h-14 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
        <div className="h-96 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
      </div>
    );
  }

  if (query.isError || !overview) {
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
            {(query.error as Error | undefined)?.message ||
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

  const isDetailOrCreateOpen =
    activeModal?.kind === 'detail' || activeModal?.kind === 'create';

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <ContractsHeroBanner
        onExportReport={handleExportCsv}
        onOpenCreateContract={() => openModal('create')}
      />

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Ẩn thông báo"
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <ContractsKpiStrip overview={overview} onSelectTab={handleTabChange} />

      <ContractsToolbar
        activeTab={activeTab}
        tabCounts={tabCounts}
        searchQuery={searchQuery}
        durationFilter={durationFilter}
        floorFilter={floorFilter}
        floors={floors}
        onTabChange={handleTabChange}
        onSearchChange={handleSearchChange}
        onDurationFilterChange={handleDurationFilterChange}
        onFloorFilterChange={handleFloorFilterChange}
        onResetFilters={handleResetFilters}
      />

      <ContractsTable
        contracts={paginated.items}
        totalCount={filteredContracts.length}
        currentPage={paginated.currentPage}
        pageSize={CONTRACT_PAGE_SIZE}
        pendingActionsByTarget={mutations.pendingActionsByTarget}
        onPageChange={setCurrentPage}
        onOpenModal={(kind, contractId) => openModal(kind, contractId)}
        onPrintContract={handlePrintContract}
        onResetFilters={handleResetFilters}
      />

      <UnilateralTerminationModal
        contract={activeModal?.kind === 'unilateral' ? activeModalContract : null}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeModal}
        onSubmit={(input) => mutations.unilateralTerminate(input)}
      />

      <DepositSettlementModal
        contract={activeModal?.kind === 'settle' ? activeModalContract : null}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeModal}
        onSaveDraft={(input) => mutations.saveSettlementDraft(input)}
        onComplete={(input) => mutations.completeSettlement(input)}
      />

      <ContractRenewalModal
        contract={activeModal?.kind === 'renew' ? activeModalContract : null}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeModal}
        onViewContractDetail={(contractId) => openModal('detail', contractId)}
        onSaveDraft={(input) => mutations.saveRenewalDraft(input)}
        onSubmit={(input) => mutations.submitRenewal(input)}
      />

      <HandoverInspectionModal
        contract={activeModal?.kind === 'handover' ? activeModalContract : null}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeModal}
        onSaveDraft={(input) => mutations.saveHandoverDraft(input)}
        onComplete={(input) => mutations.completeHandover(input)}
      />

      <ContractDetailA4Modal
        isOpen={Boolean(isDetailOrCreateOpen)}
        contract={activeModal?.kind === 'detail' ? activeModalContract : null}
        propertyName={overview.propertyName}
        landlordName={overview.landlordName}
        landlordCccdMasked={overview.landlordCccdMasked}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeModal}
        onSaveDraft={(input) =>
          mutations.saveOrSignContract({
            contractId: input.contractId,
            input,
            mode: 'draft',
          })
        }
        onSignAndSend={(input) =>
          mutations.saveOrSignContract({
            contractId: input.contractId,
            input,
            mode: 'sign',
          })
        }
      />
    </div>
  );
};

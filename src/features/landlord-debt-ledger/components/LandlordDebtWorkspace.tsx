import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

import { ErrorState } from '@/components/ui/States';

import { useLandlordDebtLedger } from '../hooks/useLandlordDebtLedger';
import '../styles/debtPrint.css';
import { BadDebtLiquidationView } from './BadDebtLiquidationView';
import { CollectPaymentView } from './CollectPaymentView';
import { DebtLedgerDashboardView } from './DebtLedgerDashboardView';
import { InstallmentHistoryView } from './InstallmentHistoryView';
import { OverdueDebtDrawer } from './OverdueDebtDrawer';

export const LandlordDebtWorkspace: React.FC = () => {
  const {
    query,
    overview,
    currentView,
    setView,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    selectedIds,
    tabCounts,
    filteredRecords,
    drawerRecord,
    activeRecord,
    notice,
    setNotice,
    inlineError,
    setInlineError,
    formError,
    setFormError,
    mutations,
    handleResetFilters,
    handleToggleSelect,
    handleToggleSelectAll,
    handleExportExcel,
    handleOpenDetailDrawer,
    handleCloseDetailDrawer,
    handleOpenInstallmentHistory,
    handleOpenCollectPayment,
    handleOpenBadDebtLiquidation,
  } = useLandlordDebtLedger();

  if (query.isLoading) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="h-14 w-80 animate-pulse rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
      </div>
    );
  }

  if (query.isError || !overview) {
    return (
      <div className="p-4 sm:p-6">
        <ErrorState
          title="Không thể tải dữ liệu Sổ công nợ"
          message={
            (query.error as Error | undefined)?.message ||
            'Hệ thống tạm thời gián đoạn kết nối. Vui lòng thử tải lại.'
          }
          actionLabel="Thử tải lại"
          onAction={() => void query.refetch()}
        />
      </div>
    );
  }

  return (
    <div>
      {(notice || inlineError) && (
        <div className="space-y-2 px-4 pt-4 sm:px-6 sm:pt-5 print:hidden">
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

          {inlineError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{inlineError}</span>
              </div>
              <button
                type="button"
                onClick={() => setInlineError('')}
                aria-label="Ẩn cảnh báo"
                className="rounded-lg p-1 text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {currentView === 'dashboard' && (
        <DebtLedgerDashboardView
          overview={overview}
          records={filteredRecords}
          activeTab={activeTab}
          searchQuery={searchQuery}
          sortBy={sortBy}
          selectedIds={selectedIds}
          tabCounts={tabCounts}
          isPendingBatchRemind={mutations.batchRemindMutation.isPending}
          pendingRecordId={mutations.pendingRecordId}
          onChangeTab={setActiveTab}
          onChangeSearch={setSearchQuery}
          onChangeSort={setSortBy}
          onResetFilters={handleResetFilters}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onExportExcel={handleExportExcel}
          onBatchRemind={(input) => mutations.batchRemindMutation.mutate(input.recordIds)}
          onSendReminder={(input) => mutations.sendReminderMutation.mutate(input)}
          onOpenDetailDrawer={handleOpenDetailDrawer}
          onOpenInstallmentHistory={handleOpenInstallmentHistory}
          onOpenCollectPayment={handleOpenCollectPayment}
          onOpenBadDebtLiquidation={handleOpenBadDebtLiquidation}
        />
      )}

      {currentView === 'installment-history' && activeRecord && (
        <InstallmentHistoryView
          record={activeRecord}
          isPending={mutations.isAnyPending}
          onBackToDashboard={() => setView('dashboard', null)}
          onOpenCollectPayment={handleOpenCollectPayment}
          onSendReceiptToApp={(recordId, receiptId) =>
            mutations.sendReceiptAppMutation.mutate({ recordId, receiptId })
          }
        />
      )}

      {currentView === 'collect-payment' && activeRecord && (
        <CollectPaymentView
          record={activeRecord}
          isPending={mutations.recordPaymentMutation.isPending}
          localError={formError}
          onClearError={() => setFormError('')}
          onBackToDashboard={() => setView('dashboard', null)}
          onBackToInstallments={(recordId) => setView('installment-history', recordId)}
          onSubmitPayment={(input) => mutations.recordPaymentMutation.mutate(input)}
        />
      )}

      {currentView === 'bad-debt-liquidation' && activeRecord && (
        <BadDebtLiquidationView
          record={activeRecord}
          isPending={
            mutations.liquidateBadDebtMutation.isPending ||
            mutations.updateEvidenceMutation.isPending
          }
          localError={formError}
          onClearError={() => setFormError('')}
          onBackToDashboard={() => setView('dashboard', null)}
          onUpdateEvidencePhoto={(input) => mutations.updateEvidenceMutation.mutate(input)}
          onConfirmLiquidation={(input) => mutations.liquidateBadDebtMutation.mutate(input)}
        />
      )}

      <OverdueDebtDrawer
        record={drawerRecord}
        isOpen={Boolean(drawerRecord)}
        isPending={mutations.isAnyPending}
        onClose={handleCloseDetailDrawer}
        onSendReminder={(input) => mutations.sendReminderMutation.mutate(input)}
        onWaivePenalty={(input) => mutations.waivePenaltyMutation.mutate(input)}
        onOpenCollectPayment={handleOpenCollectPayment}
        onOpenBadDebtLiquidation={handleOpenBadDebtLiquidation}
      />
    </div>
  );
};

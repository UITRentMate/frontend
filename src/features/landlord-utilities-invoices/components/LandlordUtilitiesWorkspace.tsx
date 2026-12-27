import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { INVOICE_PAGE_SIZE } from '../constants';
import { useLandlordUtilitiesInvoices } from '../hooks/useLandlordUtilitiesInvoices';
import { AddSurchargeModal } from './AddSurchargeModal';
import { BatchIssueInvoicesView } from './BatchIssueInvoicesView';
import { InvoiceDetailView } from './InvoiceDetailView';
import { InvoicesDashboardView } from './InvoicesDashboardView';
import { MeterReadingsBatchView } from './MeterReadingsBatchView';

export const LandlordUtilitiesWorkspace: React.FC = () => {
  const {
    query,
    overview,
    currentView,
    setView,
    activeTab,
    periodFilter,
    floorFilter,
    searchQuery,
    paginatedInvoices,
    filteredInvoicesCount,
    tabCounts,
    selectedInvoiceIds,
    detailInvoice,
    batchQueue,
    selectedBatchRooms,
    batchPage,
    setBatchPage,
    surchargeModalState,
    openSurchargeModal,
    closeSurchargeModal,
    draftReadings,
    meterFloorTab,
    setMeterFloorTab,
    meterSearchQuery,
    setMeterSearchQuery,
    onlyIncompleteMeters,
    setOnlyIncompleteMeters,
    notice,
    inlineError,
    modalError,
    mutations,
    setNotice,
    setInlineError,
    setActiveTab,
    setPeriodFilter,
    setFloorFilter,
    setSearchQuery,
    handleResetFilters,
    setCurrentPage,
    handleToggleSelectInvoice,
    handleToggleSelectAllVisible,
    clearInvoiceSelection,
    handleToggleBatchRoom,
    handleToggleSelectAllBatchRooms,
    handleUpdateElectricNew,
    handleUpdateWaterNew,
    handleUploadMeterPhoto,
    handleRunBatchOcr,
    openDetailForInvoice,
    openDetailByRoom,
  } = useLandlordUtilitiesInvoices();

  if (query.isLoading) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="h-14 w-80 animate-pulse rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((skeleton) => (
            <div key={skeleton} className="h-28 animate-pulse rounded-2xl bg-white shadow-soft-sm" />
          ))}
        </div>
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
            Không thể tải dữ liệu điện nước &amp; hóa đơn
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
        <InvoicesDashboardView
          overview={overview}
          invoices={paginatedInvoices.items}
          allFilteredCount={filteredInvoicesCount}
          tabCounts={tabCounts}
          activeTab={activeTab}
          periodFilter={periodFilter}
          floorFilter={floorFilter}
          searchQuery={searchQuery}
          currentPage={paginatedInvoices.currentPage}
          pageSize={INVOICE_PAGE_SIZE}
          selectedInvoiceIds={selectedInvoiceIds}
          pendingActionsByTarget={mutations.pendingActionsByTarget}
          onTabChange={setActiveTab}
          onPeriodChange={setPeriodFilter}
          onFloorChange={setFloorFilter}
          onSearchChange={setSearchQuery}
          onResetFilters={handleResetFilters}
          onPageChange={setCurrentPage}
          onToggleSelectInvoice={handleToggleSelectInvoice}
          onToggleSelectAllVisible={handleToggleSelectAllVisible}
          onClearSelection={clearInvoiceSelection}
          onOpenMeterReadings={() => setView('meter-readings')}
          onOpenBatchIssue={() => setView('batch-issue')}
          onOpenDetail={openDetailForInvoice}
          onApprovePayment={(invoiceId) => mutations.approvePayment(invoiceId)}
          onBatchApproveSelected={() => mutations.batchApprove(selectedInvoiceIds)}
          onSendReminder={(invoiceId) => mutations.sendReminder(invoiceId)}
        />
      )}

      {currentView === 'batch-issue' && (
        <BatchIssueInvoicesView
          overview={overview}
          queue={batchQueue}
          selectedRoomCodes={selectedBatchRooms}
          currentPage={batchPage}
          pageSize={INVOICE_PAGE_SIZE}
          isPending={mutations.isAnyPending}
          onBackToDashboard={() => setView('dashboard')}
          onOpenMeterReadings={() => setView('meter-readings')}
          onToggleRoom={handleToggleBatchRoom}
          onToggleSelectAllRooms={handleToggleSelectAllBatchRooms}
          onPageChange={setBatchPage}
          onOpenSurchargeModal={(roomCode) => openSurchargeModal(roomCode)}
          onPreviewRoomInvoice={openDetailByRoom}
          onSaveDraft={() =>
            mutations.issueBatch({ roomCodes: selectedBatchRooms, asDraft: true })
          }
          onConfirmIssue={() =>
            mutations.issueBatch({ roomCodes: selectedBatchRooms, asDraft: false })
          }
        />
      )}

      {currentView === 'detail' && detailInvoice && (
        <InvoiceDetailView
          invoice={detailInvoice}
          landlordBankAccount={overview.landlordBankAccount}
          isPending={mutations.isAnyPending}
          modalError={modalError}
          onBackToDashboard={() => setView('dashboard')}
          onOpenAdjustModal={() => openSurchargeModal(detailInvoice.roomCode)}
          onSendMessageToTenant={(invoiceId) => mutations.sendReminder(invoiceId)}
          onApproveFull={(invoiceId) => mutations.approvePayment(invoiceId)}
          onRejectTransfer={(input) => mutations.rejectTransfer(input)}
          onRecordPartial={(input) => mutations.recordPartial(input)}
        />
      )}

      {currentView === 'meter-readings' && (
        <MeterReadingsBatchView
          overview={overview}
          draftReadings={draftReadings}
          activeFloorTab={meterFloorTab}
          searchQuery={meterSearchQuery}
          onlyIncomplete={onlyIncompleteMeters}
          isPending={mutations.isAnyPending}
          onBackToDashboard={() => setView('dashboard')}
          onFloorTabChange={setMeterFloorTab}
          onSearchChange={setMeterSearchQuery}
          onOnlyIncompleteChange={setOnlyIncompleteMeters}
          onUpdateElectricNew={handleUpdateElectricNew}
          onUpdateWaterNew={handleUpdateWaterNew}
          onUploadMeterPhoto={handleUploadMeterPhoto}
          onRunBatchOcr={handleRunBatchOcr}
          onSaveDraft={() => mutations.saveMetersDraft(draftReadings)}
          onFinalizeAll={() => mutations.finalizeMeters(draftReadings)}
        />
      )}

      <AddSurchargeModal
        isOpen={surchargeModalState.isOpen}
        initialRoomCode={surchargeModalState.roomCode}
        rooms={overview.meterReadings}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeSurchargeModal}
        onSubmit={(input) => mutations.addSurcharge(input)}
      />
    </div>
  );
};

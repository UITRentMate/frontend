import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { RESIDENT_PAGE_SIZE } from '../constants';
import { useLandlordResidents } from '../hooks/useLandlordResidents';
import { AddResidentModal } from './AddResidentModal';
import { Ct01FormPreviewModal } from './Ct01FormPreviewModal';
import { ResidentDetailDrawer } from './ResidentDetailDrawer';
import { ResidentsHeroBanner } from './ResidentsHeroBanner';
import { ResidentsKpiStrip } from './ResidentsKpiStrip';
import { ResidentsTable } from './ResidentsTable';
import { ResidentsToolbar } from './ResidentsToolbar';

export const LandlordResidentsWorkspace: React.FC = () => {
  const {
    query,
    overview,
    rooms,
    roomsByCode,
    filteredResidents,
    paginated,
    tabCounts,
    activeTab,
    searchQuery,
    floorFilter,
    selectedIds,
    isAddModalOpen,
    addModalRoomCode,
    detailResident,
    ct01Resident,
    notice,
    inlineError,
    modalError,
    mutations,
    setNotice,
    setInlineError,
    handleTabChange,
    handleSearchChange,
    handleFloorFilterChange,
    handleResetFilters,
    setCurrentPage,
    handleToggleSelect,
    handleToggleSelectAllVisible,
    clearSelection,
    handleExportAllFiltered,
    handleExportSelected,
    openAddModal,
    closeAddModal,
    openDetailDrawer,
    closeDetailDrawer,
    openCt01Modal,
    closeCt01Modal,
  } = useLandlordResidents();

  if (query.isLoading) {
    return (
      <div className="space-y-5 p-4 sm:p-6">
        <div className="h-14 w-80 animate-pulse rounded-2xl bg-slate-200" />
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
            Không thể tải danh sách cư dân &amp; tạm trú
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
    <div className="space-y-5 p-4 sm:p-6">
      <ResidentsHeroBanner
        onOpenAddResident={() => openAddModal()}
        onExportResidenceList={handleExportAllFiltered}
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

      <ResidentsKpiStrip
        overview={overview}
        onSelectTab={handleTabChange}
        onFilterVacantRooms={() => handleFloorFilterChange('vacant')}
      />

      <ResidentsToolbar
        activeTab={activeTab}
        tabCounts={tabCounts}
        searchQuery={searchQuery}
        floorFilter={floorFilter}
        onTabChange={handleTabChange}
        onSearchChange={handleSearchChange}
        onFloorFilterChange={handleFloorFilterChange}
        onResetFilters={handleResetFilters}
      />

      <ResidentsTable
        residents={paginated.items}
        roomsByCode={roomsByCode}
        totalCount={filteredResidents.length}
        currentPage={paginated.currentPage}
        pageSize={RESIDENT_PAGE_SIZE}
        selectedIds={selectedIds}
        pendingActionsByTarget={mutations.pendingActionsByTarget}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAllVisible={handleToggleSelectAllVisible}
        onClearSelection={clearSelection}
        onExportSelected={handleExportSelected}
        onOpenDetail={openDetailDrawer}
        onOpenCt01Modal={openCt01Modal}
        onOpenAddRoommate={(roomCode) => openAddModal(roomCode)}
        onRemindCccd={(residentId) => mutations.remindCccd(residentId)}
        onPageChange={setCurrentPage}
        onResetFilters={handleResetFilters}
      />

      <AddResidentModal
        isOpen={isAddModalOpen}
        initialRoomCode={addModalRoomCode}
        rooms={rooms}
        candidates={overview.candidateDirectory}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeAddModal}
        onSubmit={(input) => mutations.addResident(input)}
      />

      <ResidentDetailDrawer
        resident={detailResident}
        room={detailResident ? (roomsByCode[detailResident.roomCode] ?? null) : null}
        isPending={mutations.isAnyPending}
        serverError={modalError}
        onClose={closeDetailDrawer}
        onMarkRegistered={(residentId) => mutations.markRegistered(residentId)}
        onRemindCccd={(residentId) => mutations.remindCccd(residentId)}
        onConfirmRemove={(input) => mutations.removeResident(input)}
      />

      <Ct01FormPreviewModal
        resident={ct01Resident}
        room={ct01Resident ? (roomsByCode[ct01Resident.roomCode] ?? null) : null}
        propertyName={overview.propertyName}
        isPending={mutations.isAnyPending}
        onClose={closeCt01Modal}
        onMarkSubmitted={(residentId) => mutations.markRegistered(residentId)}
      />
    </div>
  );
};

import { EmptyState, Loading } from '@/components/ui';

import { useLandlordAppointments } from '../hooks/useLandlordAppointments';
import { AppointmentsHeroBanner } from './AppointmentsHeroBanner';
import { AppointmentsKpiStrip } from './AppointmentsKpiStrip';
import { AppointmentsSegmentedToolbar } from './AppointmentsSegmentedToolbar';
import { AttachmentsPreviewModal } from './AttachmentsPreviewModal';
import { CreateExternalAppointmentModal } from './CreateExternalAppointmentModal';
import { FunnelHistoryModal } from './FunnelHistoryModal';
import { RejectActionModal } from './RejectActionModal';
import { RentalRequestsTab } from './RentalRequestsTab';
import { RescheduleAppointmentModal } from './RescheduleAppointmentModal';
import { ViewingAppointmentsTab } from './ViewingAppointmentsTab';

export function LandlordAppointmentsWorkspace() {
  const vm = useLandlordAppointments();
  const { query, overview } = vm;

  if (query.isPending) {
    return <Loading message="Đang tải danh sách lịch hẹn và yêu cầu thuê..." />;
  }

  if (query.isError || !overview) {
    return (
      <EmptyState
        title="Không thể tải dữ liệu lịch hẹn & yêu cầu"
        description={query.error?.message ?? 'Vui lòng kiểm tra kết nối và thử lại.'}
        actionLabel="Thử lại"
        onAction={() => {
          void query.refetch();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <AppointmentsHeroBanner
        onOpenFunnelHistory={() => vm.setIsHistoryOpen(true)}
        onOpenCreateExternal={() => vm.setIsCreateExternalOpen(true)}
      />

      <AppointmentsKpiStrip
        pendingAppointmentsCount={vm.pendingAppointmentsCount}
        pendingRequestsCount={vm.pendingRequestsCount}
        awaitingDepositCount={vm.awaitingDepositCount}
        weeklyCompletedCount={overview.weeklyCompletedCount}
        onSelectAppointmentsTab={() => {
          vm.handleTabChange('appointments');
          vm.setStatusFilter('pending');
        }}
        onSelectRequestsTab={() => vm.handleTabChange('requests')}
        onSelectCompletedTours={() => {
          vm.handleTabChange('appointments');
          vm.setStatusFilter('completed');
        }}
      />

      <AppointmentsSegmentedToolbar
        activeTab={vm.activeTab}
        requestsBadgeCount={vm.requestsTabBadgeCount}
        appointmentsBadgeCount={vm.appointmentsTabBadgeCount}
        searchQuery={vm.searchQuery}
        roomFilter={vm.roomFilter}
        rooms={overview.rooms}
        propertyName={overview.propertyName}
        showAdvancedFilters={vm.showAdvancedFilters}
        verifiedOnly={vm.verifiedOnly}
        sourceFilter={vm.sourceFilter}
        showClosedHistory={vm.showClosedHistory}
        onTabChange={vm.handleTabChange}
        onSearchChange={vm.setSearchQuery}
        onRoomFilterChange={vm.setRoomFilter}
        onToggleAdvancedFilters={() => vm.setShowAdvancedFilters((prev) => !prev)}
        onVerifiedOnlyChange={vm.setVerifiedOnly}
        onSourceFilterChange={vm.setSourceFilter}
        onToggleClosedHistory={() => vm.setShowClosedHistory((prev) => !prev)}
        onResetFilters={vm.resetFilters}
      />

      {(vm.notice || vm.errorNotice) && (
        <div
          role="status"
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-2 rounded-[12px] border px-4 py-3 text-xs font-medium ${
            vm.errorNotice
              ? 'border-danger-border bg-danger-soft text-danger'
              : 'border-brand-200 bg-brand-50 text-brand-600'
          }`}
        >
          <span>{vm.errorNotice || vm.notice}</span>
          <button
            type="button"
            onClick={vm.clearNotice}
            className="font-bold hover:underline"
          >
            Ẩn thông báo
          </button>
        </div>
      )}

      {vm.activeTab === 'requests' ? (
        <RentalRequestsTab
          requests={vm.filteredRequests}
          depositHolds={vm.filteredDepositHolds}
          showClosedHistory={vm.showClosedHistory}
          isPending={vm.isPending}
          onApproveRequest={vm.approveRequest}
          onOpenRejectRequest={vm.openRejectRequestModal}
          onMessageApplicant={vm.messageApplicantOrGuest}
          onOpenAttachments={vm.setAttachmentsTarget}
          onSendDepositReminder={vm.sendDepositReminder}
          onConfirmDepositPayment={vm.confirmDepositPayment}
          onOpenCancelDeposit={vm.openCancelDepositModal}
          onActivateContract={vm.activateContract}
          onClearFilters={vm.resetFilters}
        />
      ) : (
        <ViewingAppointmentsTab
          appointments={vm.filteredAppointments}
          allAppointmentsCount={vm.appointmentsTabBadgeCount}
          pendingCount={vm.pendingAppointmentsCount}
          confirmedCount={vm.confirmedAppointmentsCount}
          completedCount={vm.completedAppointmentsCount}
          cancelledCount={vm.cancelledAppointmentsCount}
          statusFilter={vm.statusFilter}
          viewMode={vm.viewMode}
          selectedSlots={vm.selectedSlots}
          timeline={overview.timeline}
          todayDateLabel={overview.todayDateLabel}
          isPending={vm.isPending}
          onStatusFilterChange={vm.setStatusFilter}
          onViewModeChange={vm.setViewMode}
          onSelectSlot={vm.setSelectedSlot}
          onConfirmAppointment={vm.confirmAppointment}
          onOpenReschedule={vm.openRescheduleModal}
          onOpenCancelAppointment={vm.openCancelAppointmentModal}
          onCompleteAppointment={vm.completeAppointment}
          onMessageGuest={vm.messageApplicantOrGuest}
          onClearFilters={vm.resetFilters}
        />
      )}

      {vm.isCreateExternalOpen && (
        <CreateExternalAppointmentModal
          key="create-external"
          isOpen={vm.isCreateExternalOpen}
          rooms={overview.rooms}
          isPending={vm.isPending}
          serverError={vm.errorNotice}
          onClose={() => vm.setIsCreateExternalOpen(false)}
          onSubmit={vm.createExternalAppointment}
        />
      )}

      {vm.rescheduleTarget && (
        <RescheduleAppointmentModal
          key={vm.rescheduleTarget.appointmentId}
          target={vm.rescheduleTarget}
          isPending={vm.isPending}
          serverError={vm.errorNotice}
          onClose={vm.closeRescheduleModal}
          onSubmit={vm.submitReschedule}
        />
      )}

      {vm.rejectTarget && (
        <RejectActionModal
          key={`${vm.rejectTarget.kind}-${vm.rejectTarget.id}`}
          target={vm.rejectTarget}
          isPending={vm.isPending}
          serverError={vm.errorNotice}
          onClose={vm.closeRejectModal}
          onSubmit={vm.submitRejectModal}
        />
      )}

      <FunnelHistoryModal
        isOpen={vm.isHistoryOpen}
        logs={overview.funnelLogs}
        onClose={() => vm.setIsHistoryOpen(false)}
      />

      <AttachmentsPreviewModal
        request={vm.attachmentsTarget}
        onClose={() => vm.setAttachmentsTarget(null)}
      />
    </div>
  );
}

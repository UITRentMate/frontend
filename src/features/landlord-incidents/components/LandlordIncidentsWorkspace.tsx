import { useState } from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

import { EmptyState, Loading } from '@/components/ui';

import { useLandlordIncidents } from '../hooks/useLandlordIncidents';
import '../styles/incidentsPrint.css';
import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IntakeIncidentInput,
} from '../types';
import {
  validateAddTechnicianInput,
  validateCompleteIncidentInput,
  validateCreateIncidentInput,
  validateIntakeIncidentInput,
} from '../utils/helpers';
import { CreateIncidentView } from './CreateIncidentView';
import { IncidentAcceptanceDetailView } from './IncidentAcceptanceDetailView';
import { IncidentCompletionView } from './IncidentCompletionView';
import { IncidentIntakeView } from './IncidentIntakeView';
import { IncidentsDashboardView } from './IncidentsDashboardView';

export function LandlordIncidentsWorkspace() {
  const vm = useLandlordIncidents();
  const [localError, setLocalError] = useState<string>('');
  const [pendingTicketId, setPendingTicketId] = useState<string | null>(null);

  if (vm.isLoading && !vm.overview) {
    return <Loading message="Đang tải danh sách sự cố và sửa chữa..." />;
  }

  if (vm.isError && !vm.overview) {
    return (
      <EmptyState
        title="Không thể tải dữ liệu sự cố & sửa chữa"
        description={
          vm.error instanceof Error
            ? vm.error.message
            : 'Vui lòng kiểm tra kết nối và thử lại sau.'
        }
        actionLabel="Thử lại"
        onAction={() => {
          void vm.refetch();
        }}
      />
    );
  }

  if (!vm.overview) {
    return (
      <EmptyState
        title="Chưa có dữ liệu sự cố"
        description="Vui lòng tải lại trang để đồng bộ danh sách phiếu sửa chữa mới nhất."
        actionLabel="Tải lại"
        onAction={() => {
          void vm.refetch();
        }}
      />
    );
  }

  const handleOpenWorkflow = (ticketId: string) => {
    setLocalError('');
    const found = vm.overview?.tickets.find((item) => item.id === ticketId);
    if (found) {
      vm.openTicketWorkflow(found);
    }
  };

  const handleCreateSubmit = async (input: CreateLandlordIncidentInput) => {
    const validationError = validateCreateIncidentInput(input);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError('');
    try {
      await vm.createIncident(input);
      vm.setActiveTab('all');
      vm.backToDashboard();
    } catch {
      // Lỗi đã được hiển thị qua feedbackError từ mutation
    }
  };

  const handleIntakeSubmit = async (input: IntakeIncidentInput) => {
    const validationError = validateIntakeIncidentInput(input);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError('');
    try {
      await vm.intakeIncident(input);
      if (!input.asDraft) {
        vm.backToDashboard();
      }
    } catch {
      // Lỗi đã được hiển thị qua feedbackError từ mutation
    }
  };

  const handleCompleteSubmit = async (input: CompleteIncidentInput) => {
    const existingCount = vm.selectedTicket?.afterMedia.length ?? 0;
    const validationError = validateCompleteIncidentInput(input, existingCount);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError('');
    try {
      await vm.completeIncident(input);
      if (!input.asDraft) {
        vm.backToDashboard();
      }
    } catch {
      // Lỗi đã được hiển thị qua feedbackError từ mutation
    }
  };

  const handleAddTechnician = async (input: AddTechnicianInput): Promise<string | null> => {
    const validationError = validateAddTechnicianInput(input);
    if (validationError) {
      return null;
    }
    setLocalError('');
    try {
      const response = await vm.addTechnician(input);
      return response.data?.technicians[0]?.id ?? null;
    } catch {
      return null;
    }
  };

  const handleRemindAcceptance = async (ticketId: string) => {
    setPendingTicketId(ticketId);
    try {
      await vm.remindAcceptance(ticketId);
    } catch {
      // Lỗi đã được hiển thị qua feedbackError từ mutation
    } finally {
      setPendingTicketId(null);
    }
  };

  const handleCloseBySla = async (ticketId: string) => {
    setPendingTicketId(ticketId);
    try {
      await vm.closeBySla(ticketId);
    } catch {
      // Lỗi đã được hiển thị qua feedbackError từ mutation
    } finally {
      setPendingTicketId(null);
    }
  };

  const renderFeedbackBanner = () => {
    if (vm.feedbackError) {
      return (
        <div
          role="alert"
          className="incidents-no-print flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {vm.feedbackError}
          </span>
          <button type="button" onClick={vm.clearFeedback} aria-label="Đóng thông báo lỗi">
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }
    if (vm.feedbackSuccess) {
      return (
        <div
          role="status"
          className="incidents-no-print flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {vm.feedbackSuccess}
          </span>
          <button type="button" onClick={vm.clearFeedback} aria-label="Đóng thông báo thành công">
            <X className="h-4 w-4" />
          </button>
        </div>
      );
    }
    return null;
  };

  if (vm.activeView === 'create') {
    return (
      <div className="flex flex-col gap-4">
        {renderFeedbackBanner()}
        <CreateIncidentView
          overview={vm.overview}
          isPending={vm.isMutating}
          localError={localError}
          onClearError={() => setLocalError('')}
          onCancel={() => {
            setLocalError('');
            vm.backToDashboard();
          }}
          onSubmit={(input) => {
            void handleCreateSubmit(input);
          }}
        />
      </div>
    );
  }

  if (vm.activeView === 'intake' && vm.selectedTicket) {
    return (
      <div className="flex flex-col gap-4">
        {renderFeedbackBanner()}
        <IncidentIntakeView
          key={vm.selectedTicket.id}
          ticket={vm.selectedTicket}
          overview={vm.overview}
          isPending={vm.isMutating}
          localError={localError}
          onClearError={() => setLocalError('')}
          onBackToDashboard={() => {
            setLocalError('');
            vm.backToDashboard();
          }}
          onSubmitIntake={(input) => {
            void handleIntakeSubmit(input);
          }}
          onAddTechnician={(input) => handleAddTechnician(input)}
        />
      </div>
    );
  }

  if (vm.activeView === 'complete' && vm.selectedTicket) {
    return (
      <div className="flex flex-col gap-4">
        {renderFeedbackBanner()}
        <IncidentCompletionView
          key={vm.selectedTicket.id}
          ticket={vm.selectedTicket}
          isPending={vm.isMutating}
          localError={localError}
          onClearError={() => setLocalError('')}
          onBackToDashboard={() => {
            setLocalError('');
            vm.backToDashboard();
          }}
          onSubmitCompletion={(input) => {
            void handleCompleteSubmit(input);
          }}
        />
      </div>
    );
  }

  if (vm.activeView === 'detail' && vm.selectedTicket) {
    return (
      <div className="flex flex-col gap-4">
        {renderFeedbackBanner()}
        <IncidentAcceptanceDetailView
          key={vm.selectedTicket.id}
          ticket={vm.selectedTicket}
          isPending={vm.isMutating || pendingTicketId === vm.selectedTicket.id}
          onBackToDashboard={() => {
            setLocalError('');
            vm.backToDashboard();
          }}
          onRemindAcceptance={(ticketId) => {
            void handleRemindAcceptance(ticketId);
          }}
          onCloseBySla={(ticketId) => {
            void handleCloseBySla(ticketId);
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {renderFeedbackBanner()}
      <IncidentsDashboardView
        overview={vm.overview}
        tickets={vm.filteredTickets}
        activeTab={vm.activeTab}
        searchQuery={vm.searchQuery}
        tabCounts={vm.tabCounts}
        pendingTicketId={pendingTicketId}
        onChangeTab={vm.setActiveTab}
        onChangeSearch={vm.setSearchQuery}
        onResetFilters={() => {
          vm.setActiveTab('all');
          vm.setSearchQuery('');
        }}
        onOpenCreate={() => {
          setLocalError('');
          vm.openCreateView();
        }}
        onOpenIntake={handleOpenWorkflow}
        onOpenComplete={handleOpenWorkflow}
        onOpenDetail={handleOpenWorkflow}
        onRemindAcceptance={(ticketId) => {
          void handleRemindAcceptance(ticketId);
        }}
      />
    </div>
  );
}

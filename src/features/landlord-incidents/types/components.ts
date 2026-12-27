import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IntakeIncidentInput,
  LandlordIncidentFilterTab,
  LandlordIncidentsOverview,
  LandlordIncidentTicket,
} from './models';

export interface IncidentsDashboardViewProps {
  overview: LandlordIncidentsOverview;
  tickets: LandlordIncidentTicket[];
  activeTab: LandlordIncidentFilterTab;
  searchQuery: string;
  tabCounts: Record<LandlordIncidentFilterTab, number>;
  pendingTicketId: string | null;
  onChangeTab: (tab: LandlordIncidentFilterTab) => void;
  onChangeSearch: (value: string) => void;
  onResetFilters: () => void;
  onOpenCreate: () => void;
  onOpenIntake: (ticketId: string) => void;
  onOpenComplete: (ticketId: string) => void;
  onOpenDetail: (ticketId: string) => void;
  onRemindAcceptance: (ticketId: string) => void;
}

export interface CreateIncidentViewProps {
  overview: LandlordIncidentsOverview;
  isPending: boolean;
  localError: string;
  onClearError: () => void;
  onCancel: () => void;
  onSubmit: (input: CreateLandlordIncidentInput) => void;
}

export interface IncidentIntakeViewProps {
  ticket: LandlordIncidentTicket;
  overview: LandlordIncidentsOverview;
  isPending: boolean;
  localError: string;
  onClearError: () => void;
  onBackToDashboard: () => void;
  onSubmitIntake: (input: IntakeIncidentInput) => void;
  onAddTechnician: (input: AddTechnicianInput) => Promise<string | null>;
}

export interface IncidentCompletionViewProps {
  ticket: LandlordIncidentTicket;
  isPending: boolean;
  localError: string;
  onClearError: () => void;
  onBackToDashboard: () => void;
  onSubmitCompletion: (input: CompleteIncidentInput) => void;
}

export interface IncidentAcceptanceDetailViewProps {
  ticket: LandlordIncidentTicket;
  isPending: boolean;
  onBackToDashboard: () => void;
  onRemindAcceptance: (ticketId: string) => void;
  onCloseBySla: (ticketId: string) => void;
}

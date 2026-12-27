import { useMemo, useState } from 'react';

import type {
  IncidentWorkspaceView,
  LandlordIncidentFilterTab,
  LandlordIncidentTicket,
} from '../types';
import { filterLandlordIncidents, getIncidentTabCounts } from '../utils/helpers';
import { useLandlordIncidentsMutations } from './useLandlordIncidentsMutations';
import { useLandlordIncidentsOverview } from './useLandlordIncidentsOverview';

export function useLandlordIncidents() {
  const overviewQuery = useLandlordIncidentsOverview();
  const mutations = useLandlordIncidentsMutations();

  const [activeTab, setActiveTab] = useState<LandlordIncidentFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState<IncidentWorkspaceView>('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const tickets = overviewQuery.overview?.tickets ?? [];

  const tabCounts = useMemo(() => getIncidentTabCounts(tickets), [tickets]);

  const filteredTickets = useMemo(
    () => filterLandlordIncidents(tickets, activeTab, searchQuery),
    [tickets, activeTab, searchQuery],
  );

  const selectedTicket = useMemo(
    () => tickets.find((item) => item.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId],
  );

  const openTicketWorkflow = (ticket: LandlordIncidentTicket) => {
    mutations.clearFeedback();
    setSelectedTicketId(ticket.id);
    if (ticket.status === 'new') {
      setActiveView('intake');
      return;
    }
    if (ticket.status === 'in_progress') {
      setActiveView('complete');
      return;
    }
    setActiveView('detail');
  };

  const openCreateView = () => {
    mutations.clearFeedback();
    setSelectedTicketId(null);
    setActiveView('create');
  };

  const backToDashboard = () => {
    setActiveView('dashboard');
    setSelectedTicketId(null);
  };

  return {
    ...overviewQuery,
    ...mutations,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    activeView,
    setActiveView,
    selectedTicket,
    filteredTickets,
    tabCounts,
    openTicketWorkflow,
    openCreateView,
    backToDashboard,
  };
}

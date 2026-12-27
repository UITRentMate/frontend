import { useMemo, useState } from 'react';

import type { AdminDateRangeId, AdminKycFilterTab, AdminRegionId } from '../types';
import {
  filterKycApplications,
  filterRegionOccupancy,
  getKycTabCounts,
} from '../utils/helpers';
import { useAdminPortalMutations } from './useAdminPortalMutations';
import { useAdminPortalOverview } from './useAdminPortalOverview';

export function useAdminPortal() {
  const overviewQuery = useAdminPortalOverview();
  const mutations = useAdminPortalMutations();

  const [regionFilter, setRegionFilter] = useState<AdminRegionId>('all');
  const [dateRange, setDateRange] = useState<AdminDateRangeId>('30d');
  const [activeTab, setActiveTab] = useState<AdminKycFilterTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');

  const applications = overviewQuery.overview?.kycApplications ?? [];
  const regions = overviewQuery.overview?.regionOccupancy ?? [];

  const tabCounts = useMemo(() => getKycTabCounts(applications), [applications]);

  const filteredApplications = useMemo(
    () => filterKycApplications(applications, activeTab, regionFilter, searchQuery),
    [applications, activeTab, regionFilter, searchQuery],
  );

  const filteredRegions = useMemo(
    () => filterRegionOccupancy(regions, regionFilter),
    [regions, regionFilter],
  );

  const resetQueueFilters = () => {
    setActiveTab('pending');
    setRegionFilter('all');
    setSearchQuery('');
  };

  return {
    ...overviewQuery,
    ...mutations,
    regionFilter,
    setRegionFilter,
    dateRange,
    setDateRange,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    tabCounts,
    filteredApplications,
    filteredRegions,
    resetQueueFilters,
  };
}

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { CONTRACT_PAGE_SIZE } from '../constants';
import type {
  ActiveContractModal,
  ContractDurationFilter,
  ContractModalKind,
  LandlordContractItem,
  LandlordContractTab,
} from '../types';
import {
  buildContractsCsvReport,
  filterLandlordContracts,
  getContractTabCounts,
  paginateItems,
} from '../utils/helpers';
import { useLandlordContractsMutations } from './useLandlordContractsMutations';
import { useLandlordContractsOverview } from './useLandlordContractsOverview';

const VALID_TABS: LandlordContractTab[] = [
  'all',
  'active',
  'expiring_soon',
  'handover_settling',
  'ended',
];

export function useLandlordContracts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParamTab = searchParams.get('tab') as LandlordContractTab | null;
  const initialTab: LandlordContractTab =
    initialParamTab && VALID_TABS.includes(initialParamTab) ? initialParamTab : 'all';

  const [activeTab, setActiveTabState] = useState<LandlordContractTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [durationFilter, setDurationFilter] = useState<ContractDurationFilter>('all');
  const [floorFilter, setFloorFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [activeModal, setActiveModal] = useState<ActiveContractModal | null>(null);
  const [notice, setNotice] = useState('');
  const [modalError, setModalError] = useState('');

  const { query, userId, logout } = useLandlordContractsOverview();

  const handleTabChange = (tab: LandlordContractTab) => {
    setActiveTabState(tab);
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (tab === 'all') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', tab);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleDurationFilterChange = (value: ContractDurationFilter) => {
    setDurationFilter(value);
    setCurrentPage(1);
  };

  const handleFloorFilterChange = (value: string) => {
    setFloorFilter(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setActiveTabState('all');
    setSearchQuery('');
    setDurationFilter('all');
    setFloorFilter('all');
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('tab');
    setSearchParams(nextParams, { replace: true });
  };

  const openModal = (kind: ContractModalKind, contractId?: string) => {
    setModalError('');
    setActiveModal({ kind, contractId });
  };

  const closeModal = () => {
    setModalError('');
    setActiveModal(null);
  };

  const mutations = useLandlordContractsMutations({
    userId,
    logout,
    onSuccessNotice: (message) => {
      setModalError('');
      setNotice(message);
    },
    onModalError: (message) => {
      setModalError(message);
    },
    onCloseModal: closeModal,
  });

  const overview = query.data;
  const contracts = useMemo(() => overview?.contracts ?? [], [overview?.contracts]);

  const tabCounts = useMemo(() => getContractTabCounts(contracts), [contracts]);

  const floors = useMemo(() => {
    const unique = new Set<number>();
    for (const contract of contracts) {
      unique.add(contract.floorNumber);
    }
    return Array.from(unique).sort((a, b) => a - b);
  }, [contracts]);

  const filteredContracts = useMemo(
    () =>
      filterLandlordContracts(contracts, {
        activeTab,
        searchQuery,
        durationFilter,
        floorFilter,
      }),
    [contracts, activeTab, searchQuery, durationFilter, floorFilter],
  );

  const paginated = useMemo(
    () => paginateItems(filteredContracts, currentPage, CONTRACT_PAGE_SIZE),
    [filteredContracts, currentPage],
  );

  const activeModalContract: LandlordContractItem | null = useMemo(() => {
    if (!activeModal?.contractId) {
      return null;
    }
    return contracts.find((item) => item.id === activeModal.contractId) ?? null;
  }, [activeModal, contracts]);

  const handleExportCsv = () => {
    const csv = buildContractsCsvReport(filteredContracts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bao-cao-hop-dong-rentmate-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setNotice(`Đã xuất báo cáo CSV gồm ${filteredContracts.length} hợp đồng.`);
  };

  const handlePrintContract = (contract: LandlordContractItem) => {
    openModal('detail', contract.id);
    setNotice(`Đang mở bản xem trước A4 hợp đồng ${contract.contractCode} để in hoặc tải PDF.`);
  };

  return {
    query,
    overview,
    contracts,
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
  };
}

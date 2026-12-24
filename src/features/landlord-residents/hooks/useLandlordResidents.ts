import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { RESIDENT_PAGE_SIZE } from '../constants';
import type {
  LandlordResidentItem,
  LandlordResidentTab,
  ResidentFloorFilter,
  ResidentRoomOption,
} from '../types';
import {
  buildCt01CsvExport,
  filterLandlordResidents,
  getResidentTabCounts,
  paginateResidents,
} from '../utils/helpers';
import { useLandlordResidentsMutations } from './useLandlordResidentsMutations';
import { useLandlordResidentsOverview } from './useLandlordResidentsOverview';

const VALID_TABS: LandlordResidentTab[] = [
  'all',
  'contract_holder',
  'roommate',
  'new_arrival',
  'missing_cccd',
];

export function useLandlordResidents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as LandlordResidentTab | null;
  const initialTab: LandlordResidentTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'all';

  const [activeTab, setActiveTabState] = useState<LandlordResidentTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [floorFilter, setFloorFilter] = useState<ResidentFloorFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>(['res-1', 'res-3', 'res-5']);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalRoomCode, setAddModalRoomCode] = useState<string | undefined>(undefined);
  const [detailResidentId, setDetailResidentId] = useState<string | null>(null);
  const [ct01ResidentId, setCt01ResidentId] = useState<string | null>(null);

  const [notice, setNotice] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [modalError, setModalError] = useState('');

  const { query, userId, logout } = useLandlordResidentsOverview();

  const handleTabChange = (tab: LandlordResidentTab) => {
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

  const handleFloorFilterChange = (value: ResidentFloorFilter) => {
    setFloorFilter(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setActiveTabState('all');
    setSearchQuery('');
    setFloorFilter('all');
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('tab');
    setSearchParams(nextParams, { replace: true });
  };

  const openAddModal = (roomCode?: string) => {
    setModalError('');
    setAddModalRoomCode(roomCode);
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setModalError('');
    setAddModalRoomCode(undefined);
    setIsAddModalOpen(false);
  };

  const openDetailDrawer = (residentId: string) => {
    setModalError('');
    setDetailResidentId(residentId);
  };

  const closeDetailDrawer = () => {
    setModalError('');
    setDetailResidentId(null);
  };

  const mutations = useLandlordResidentsMutations({
    userId,
    logout,
    onSuccessNotice: (message) => {
      setInlineError('');
      setModalError('');
      setNotice(message);
    },
    onInlineError: (message) => {
      setInlineError(message);
    },
    onModalError: (message) => {
      setModalError(message);
    },
    onAfterAddSuccess: () => {
      closeAddModal();
    },
    onAfterRemoveSuccess: (removedId) => {
      setSelectedIds((prev) => prev.filter((id) => id !== removedId));
      closeDetailDrawer();
    },
  });

  const overview = query.data;
  const residents = useMemo(() => overview?.residents ?? [], [overview?.residents]);
  const rooms = useMemo(() => overview?.rooms ?? [], [overview?.rooms]);

  const roomsByCode = useMemo(() => {
    const map: Record<string, ResidentRoomOption> = {};
    for (const room of rooms) {
      map[room.roomCode] = room;
    }
    return map;
  }, [rooms]);

  const tabCounts = useMemo(() => getResidentTabCounts(residents), [residents]);

  const filteredResidents = useMemo(
    () =>
      filterLandlordResidents(residents, roomsByCode, {
        activeTab,
        searchQuery,
        floorFilter,
      }),
    [residents, roomsByCode, activeTab, searchQuery, floorFilter],
  );

  const paginated = useMemo(
    () => paginateResidents(filteredResidents, currentPage, RESIDENT_PAGE_SIZE),
    [filteredResidents, currentPage],
  );

  const detailResident: LandlordResidentItem | null = useMemo(() => {
    if (!detailResidentId) {
      return null;
    }
    return residents.find((item) => item.id === detailResidentId) ?? null;
  }, [detailResidentId, residents]);

  const ct01Resident: LandlordResidentItem | null = useMemo(() => {
    if (!ct01ResidentId) {
      return null;
    }
    return residents.find((item) => item.id === ct01ResidentId) ?? null;
  }, [ct01ResidentId, residents]);

  const handleToggleSelect = (residentId: string) => {
    setSelectedIds((prev) =>
      prev.includes(residentId)
        ? prev.filter((id) => id !== residentId)
        : [...prev, residentId],
    );
  };

  const handleToggleSelectAllVisible = () => {
    const visibleIds = paginated.items.map((item) => item.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
      return;
    }
    setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  };

  const downloadCt01Csv = (targetResidents: LandlordResidentItem[], label: string) => {
    const csv = buildCt01CsvExport(targetResidents);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `khai-bao-tam-tru-ct01-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setNotice(
      `Đã xuất file Excel/CSV chuẩn CT01 cho ${targetResidents.length} cư dân (${label}).`,
    );
  };

  const handleExportAllFiltered = () => {
    downloadCt01Csv(filteredResidents, 'theo bộ lọc hiện tại');
  };

  const handleExportSelected = () => {
    const chosen = residents.filter((item) => selectedIds.includes(item.id));
    if (chosen.length === 0) {
      setInlineError('Vui lòng tích chọn ít nhất 01 cư dân trước khi xuất hồ sơ nộp Công an.');
      return;
    }
    downloadCt01Csv(chosen, 'hồ sơ đã chọn');
  };

  return {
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
    clearSelection: () => setSelectedIds([]),
    handleExportAllFiltered,
    handleExportSelected,
    openAddModal,
    closeAddModal,
    openDetailDrawer,
    closeDetailDrawer,
    openCt01Modal: (residentId: string) => setCt01ResidentId(residentId),
    closeCt01Modal: () => setCt01ResidentId(null),
  };
}

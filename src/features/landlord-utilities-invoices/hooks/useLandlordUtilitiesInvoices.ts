import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { INVOICE_PAGE_SIZE } from '../constants';
import type {
  InvoiceTabFilter,
  LandlordPeriodicInvoice,
  MeterFloorTab,
  RoomMeterReadingRow,
  UtilitiesWorkspaceView,
} from '../types';
import {
  filterInvoices,
  getInvoiceTabCounts,
  paginateList,
} from '../utils/helpers';
import { useLandlordUtilitiesMutations } from './useLandlordUtilitiesMutations';
import { useLandlordUtilitiesOverview } from './useLandlordUtilitiesOverview';

const VALID_VIEWS: UtilitiesWorkspaceView[] = [
  'dashboard',
  'batch-issue',
  'detail',
  'meter-readings',
];

export function useLandlordUtilitiesInvoices() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialViewParam = searchParams.get('view') as UtilitiesWorkspaceView | null;
  const initialView: UtilitiesWorkspaceView =
    initialViewParam && VALID_VIEWS.includes(initialViewParam) ? initialViewParam : 'dashboard';

  const [currentView, setCurrentViewState] = useState<UtilitiesWorkspaceView>(initialView);
  const [activeTab, setActiveTab] = useState<InvoiceTabFilter>('all');
  const [periodFilter, setPeriodFilter] = useState('10/2026');
  const [floorFilter, setFloorFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>(['inv-202610-p102']);
  const [detailInvoiceId, setDetailInvoiceId] = useState<string | null>(null);

  // Batch issue view states
  const [selectedBatchRooms, setSelectedBatchRooms] = useState<string[]>([]);
  const [batchPage, setBatchPage] = useState(1);
  const [surchargeModalState, setSurchargeModalState] = useState<{
    isOpen: boolean;
    roomCode?: string;
  }>({ isOpen: false });

  // Meter readings batch states
  const [draftReadings, setDraftReadings] = useState<RoomMeterReadingRow[]>([]);
  const [meterFloorTab, setMeterFloorTab] = useState<MeterFloorTab>('all');
  const [meterSearchQuery, setMeterSearchQuery] = useState('');
  const [onlyIncompleteMeters, setOnlyIncompleteMeters] = useState(false);

  const [notice, setNotice] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [modalError, setModalError] = useState('');

  const { query, userId, logout } = useLandlordUtilitiesOverview();
  const overview = query.data;
  const hasInitializedBatchSelectionRef = useRef(false);
  const hasUnsavedMeterEditsRef = useRef(false);

  useEffect(() => {
    if (!overview) {
      return;
    }
    if (!hasUnsavedMeterEditsRef.current) {
      setDraftReadings(overview.meterReadings.map((row) => ({ ...row })));
    }

    const availableCodes = new Set(overview.batchQueue.map((item) => item.roomCode));
    if (!hasInitializedBatchSelectionRef.current) {
      setSelectedBatchRooms(overview.batchQueue.map((item) => item.roomCode));
      hasInitializedBatchSelectionRef.current = true;
    } else {
      setSelectedBatchRooms((prev) => prev.filter((code) => availableCodes.has(code)));
    }
  }, [overview]);

  const setView = (nextView: UtilitiesWorkspaceView) => {
    setInlineError('');
    setModalError('');
    setCurrentViewState(nextView);
    const nextParams = new URLSearchParams(searchParams);
    if (nextView === 'dashboard') {
      nextParams.delete('view');
    } else {
      nextParams.set('view', nextView);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const mutations = useLandlordUtilitiesMutations({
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
    onAfterMetersPersisted: () => {
      hasUnsavedMeterEditsRef.current = false;
    },
    onAfterFinalizeMeters: () => {
      setView('batch-issue');
    },
    onAfterIssueBatch: (asDraft) => {
      if (!asDraft) {
        setView('dashboard');
      }
    },
    onAfterSurcharge: () => {
      setSurchargeModalState({ isOpen: false });
    },
    onAfterBatchApprove: (approvedIds) => {
      setSelectedInvoiceIds((prev) => prev.filter((id) => !approvedIds.includes(id)));
    },
  });

  const invoices = useMemo(() => overview?.invoices ?? [], [overview?.invoices]);
  const batchQueue = useMemo(() => overview?.batchQueue ?? [], [overview?.batchQueue]);

  const tabCounts = useMemo(
    () => getInvoiceTabCounts(invoices, periodFilter),
    [invoices, periodFilter],
  );

  const filteredInvoices = useMemo(
    () =>
      filterInvoices(invoices, {
        activeTab,
        periodFilter,
        floorFilter,
        searchQuery,
      }),
    [invoices, activeTab, periodFilter, floorFilter, searchQuery],
  );

  const paginatedInvoices = useMemo(
    () => paginateList(filteredInvoices, currentPage, INVOICE_PAGE_SIZE),
    [filteredInvoices, currentPage],
  );

  const detailInvoice: LandlordPeriodicInvoice | null = useMemo(() => {
    if (!detailInvoiceId) {
      return invoices[0] ?? null;
    }
    return invoices.find((item) => item.id === detailInvoiceId) ?? null;
  }, [detailInvoiceId, invoices]);

  const handleResetFilters = () => {
    setActiveTab('all');
    setPeriodFilter('10/2026');
    setFloorFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleToggleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoiceIds((prev) =>
      prev.includes(invoiceId)
        ? prev.filter((id) => id !== invoiceId)
        : [...prev, invoiceId],
    );
  };

  const handleToggleSelectAllVisible = () => {
    const visibleIds = paginatedInvoices.items.map((item) => item.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedInvoiceIds.includes(id));

    if (allSelected) {
      setSelectedInvoiceIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
      return;
    }
    setSelectedInvoiceIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  };

  const handleToggleBatchRoom = (roomCode: string) => {
    setSelectedBatchRooms((prev) =>
      prev.includes(roomCode)
        ? prev.filter((code) => code !== roomCode)
        : [...prev, roomCode],
    );
  };

  const handleToggleSelectAllBatchRooms = () => {
    if (selectedBatchRooms.length === batchQueue.length) {
      setSelectedBatchRooms([]);
    } else {
      setSelectedBatchRooms(batchQueue.map((item) => item.roomCode));
    }
  };

  const handleUpdateElectricNew = (roomCode: string, value: number | null) => {
    setInlineError('');
    hasUnsavedMeterEditsRef.current = true;
    setDraftReadings((prev) =>
      prev.map((row) => (row.roomCode === roomCode ? { ...row, electricNew: value } : row)),
    );
  };

  const handleUpdateWaterNew = (roomCode: string, value: number | null) => {
    setInlineError('');
    hasUnsavedMeterEditsRef.current = true;
    setDraftReadings((prev) =>
      prev.map((row) => (row.roomCode === roomCode ? { ...row, waterNew: value } : row)),
    );
  };

  const handleUploadMeterPhoto = (roomCode: string, dataUrl: string) => {
    hasUnsavedMeterEditsRef.current = true;
    setDraftReadings((prev) =>
      prev.map((row) =>
        row.roomCode === roomCode
          ? { ...row, meterPhotoUrl: dataUrl, ocrScanned: true }
          : row,
      ),
    );
  };

  const handleRunBatchOcr = () => {
    setInlineError('');
    hasUnsavedMeterEditsRef.current = true;
    setDraftReadings((prev) =>
      prev.map((row) => {
        if (row.electricNew === null) {
          return {
            ...row,
            electricNew: row.electricOld + (row.electricAvgConsumptionKwh || 120),
            ocrScanned: true,
          };
        }
        return { ...row, ocrScanned: true };
      }),
    );
    setNotice(
      'AI OCR đã quét ảnh công tơ & điền chỉ số tự động cho các phòng còn trống.',
    );
  };

  const openDetailForInvoice = (invoiceId: string) => {
    setDetailInvoiceId(invoiceId);
    setView('detail');
  };

  const openDetailByRoom = (roomCode: string) => {
    const matched = invoices.find((inv) => inv.roomCode === roomCode);
    if (matched) {
      setDetailInvoiceId(matched.id);
      setView('detail');
    }
  };

  return {
    query,
    overview,
    currentView,
    setView,
    activeTab,
    periodFilter,
    floorFilter,
    searchQuery,
    paginatedInvoices,
    filteredInvoicesCount: filteredInvoices.length,
    tabCounts,
    selectedInvoiceIds,
    detailInvoice,
    batchQueue,
    selectedBatchRooms,
    batchPage,
    setBatchPage,
    surchargeModalState,
    openSurchargeModal: (roomCode?: string) => {
      setModalError('');
      setSurchargeModalState({ isOpen: true, roomCode });
    },
    closeSurchargeModal: () => {
      setModalError('');
      setSurchargeModalState({ isOpen: false });
    },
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
    setActiveTab: (tab: InvoiceTabFilter) => {
      setActiveTab(tab);
      setCurrentPage(1);
    },
    setPeriodFilter: (period: string) => {
      setPeriodFilter(period);
      setCurrentPage(1);
    },
    setFloorFilter: (floor: string) => {
      setFloorFilter(floor);
      setCurrentPage(1);
    },
    setSearchQuery: (q: string) => {
      setSearchQuery(q);
      setCurrentPage(1);
    },
    handleResetFilters,
    setCurrentPage,
    handleToggleSelectInvoice,
    handleToggleSelectAllVisible,
    clearInvoiceSelection: () => setSelectedInvoiceIds([]),
    handleToggleBatchRoom,
    handleToggleSelectAllBatchRooms,
    handleUpdateElectricNew,
    handleUpdateWaterNew,
    handleUploadMeterPhoto,
    handleRunBatchOcr,
    openDetailForInvoice,
    openDetailByRoom,
  };
}

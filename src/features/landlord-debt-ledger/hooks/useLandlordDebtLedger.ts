import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type {
  DebtLedgerRecord,
  DebtSortOption,
  DebtTabFilter,
  DebtWorkspaceView,
} from '../types';
import {
  buildDebtLedgerCsv,
  filterAndSortDebtRecords,
  getDebtTabCounts,
  isActiveDebtRecord,
} from '../utils/helpers';
import { useLandlordDebtMutations } from './useLandlordDebtMutations';
import { useLandlordDebtOverview } from './useLandlordDebtOverview';

const VALID_VIEWS: DebtWorkspaceView[] = [
  'dashboard',
  'installment-history',
  'collect-payment',
  'bad-debt-liquidation',
];

export function useLandlordDebtLedger() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialViewParam = searchParams.get('view') as DebtWorkspaceView | null;
  const initialView: DebtWorkspaceView =
    initialViewParam && VALID_VIEWS.includes(initialViewParam) ? initialViewParam : 'dashboard';

  const [currentView, setCurrentViewState] = useState<DebtWorkspaceView>(initialView);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(
    searchParams.get('recordId'),
  );
  const [drawerRecordId, setDrawerRecordId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<DebtTabFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<DebtSortOption>('debt_desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [notice, setNotice] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [formError, setFormError] = useState('');

  const { query, userId, logout } = useLandlordDebtOverview();
  const overview = query.data;
  const hasInitializedSelectionRef = useRef(false);

  useEffect(() => {
    if (!overview) {
      return;
    }
    const activeSet = new Set(
      overview.records.filter(isActiveDebtRecord).map((item) => item.id),
    );
    if (!hasInitializedSelectionRef.current) {
      const remindableIds = overview.records
        .filter(
          (item) => item.status === 'overdue' || item.status === 'partial' || item.status === 'bad_debt',
        )
        .slice(0, 3)
        .map((item) => item.id);
      setSelectedIds(remindableIds);
      hasInitializedSelectionRef.current = true;
    } else {
      setSelectedIds((prev) => prev.filter((id) => activeSet.has(id)));
    }
  }, [overview]);

  const setView = (nextView: DebtWorkspaceView, nextRecordId?: string | null) => {
    setInlineError('');
    setFormError('');
    setCurrentViewState(nextView);
    if (nextRecordId !== undefined) {
      setActiveRecordId(nextRecordId);
    }

    const nextParams = new URLSearchParams(searchParams);
    if (nextView === 'dashboard') {
      nextParams.delete('view');
      nextParams.delete('recordId');
    } else {
      nextParams.set('view', nextView);
      if (nextRecordId) {
        nextParams.set('recordId', nextRecordId);
      }
    }
    setSearchParams(nextParams, { replace: true });
  };

  const mutations = useLandlordDebtMutations({
    userId,
    logout,
    onSuccessNotice: (message) => {
      setInlineError('');
      setFormError('');
      setNotice(message);
    },
    onInlineError: (message) => setInlineError(message),
    onFormError: (message) => setFormError(message),
    onAfterBatchRemind: (recordIds) => {
      setSelectedIds((prev) => prev.filter((id) => !recordIds.includes(id)));
    },
    onAfterRecordPayment: (recordId, printAfterSave) => {
      setView('installment-history', recordId);
      if (printAfterSave && typeof window !== 'undefined') {
        requestAnimationFrame(() => window.print());
      }
    },
    onAfterLiquidate: () => {
      setView('dashboard', null);
    },
  });

  const records = useMemo(() => overview?.records ?? [], [overview?.records]);
  const tabCounts = useMemo(() => getDebtTabCounts(records), [records]);

  const filteredRecords = useMemo(
    () => filterAndSortDebtRecords(records, activeTab, searchQuery, sortBy),
    [records, activeTab, searchQuery, sortBy],
  );

  const drawerRecord: DebtLedgerRecord | null = useMemo(() => {
    if (!drawerRecordId) {
      return null;
    }
    return records.find((item) => item.id === drawerRecordId) ?? null;
  }, [drawerRecordId, records]);

  const activeRecord: DebtLedgerRecord | null = useMemo(() => {
    if (activeRecordId) {
      const matched = records.find((item) => item.id === activeRecordId);
      if (matched) {
        return matched;
      }
    }
    if (currentView === 'bad-debt-liquidation') {
      return records.find((item) => Boolean(item.liquidationCase)) ?? records[0] ?? null;
    }
    if (currentView === 'installment-history' || currentView === 'collect-payment') {
      return (
        records.find((item) => item.status === 'partial' || item.receipts.length > 0) ??
        records[0] ??
        null
      );
    }
    return records[0] ?? null;
  }, [activeRecordId, currentView, records]);

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setSortBy('debt_desc');
  };

  const handleToggleSelect = (recordId: string) => {
    setSelectedIds((prev) =>
      prev.includes(recordId) ? prev.filter((id) => id !== recordId) : [...prev, recordId],
    );
  };

  const handleToggleSelectAll = () => {
    const selectableIds = filteredRecords
      .filter(isActiveDebtRecord)
      .map((item) => item.id);
    const allSelected =
      selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !selectableIds.includes(id)));
      return;
    }
    setSelectedIds((prev) => Array.from(new Set([...prev, ...selectableIds])));
  };

  const handleExportExcel = () => {
    if (filteredRecords.length === 0) {
      setInlineError('Không có dữ liệu công nợ phù hợp để xuất báo cáo.');
      return;
    }

    const csvContent = `\uFEFF${buildDebtLedgerCsv(filteredRecords)}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const dataUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `so-cong-no-${(overview?.billingPeriod ?? '10-2026').replace('/', '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(dataUrl), 1000);
    setNotice(`Đã xuất báo cáo công nợ (${filteredRecords.length} hồ sơ) thành công.`);
  };

  const handleOpenDetailDrawer = (recordId: string) => {
    setInlineError('');
    setDrawerRecordId(recordId);
  };

  const handleCloseDetailDrawer = () => {
    setDrawerRecordId(null);
  };

  const handleOpenInstallmentHistory = (recordId: string) => {
    setDrawerRecordId(null);
    setView('installment-history', recordId);
  };

  const handleOpenCollectPayment = (recordId: string) => {
    setDrawerRecordId(null);
    setView('collect-payment', recordId);
  };

  const handleOpenBadDebtLiquidation = (recordId: string) => {
    setDrawerRecordId(null);
    setView('bad-debt-liquidation', recordId);
  };

  return {
    query,
    overview,
    currentView,
    setView,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    selectedIds,
    tabCounts,
    filteredRecords,
    drawerRecord,
    activeRecord,
    notice,
    setNotice,
    inlineError,
    setInlineError,
    formError,
    setFormError,
    mutations,
    handleResetFilters,
    handleToggleSelect,
    handleToggleSelectAll,
    handleExportExcel,
    handleOpenDetailDrawer,
    handleCloseDetailDrawer,
    handleOpenInstallmentHistory,
    handleOpenCollectPayment,
    handleOpenBadDebtLiquidation,
  };
}

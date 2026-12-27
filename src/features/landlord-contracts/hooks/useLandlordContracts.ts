import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type {
  ContractDetailDTO,
  ContractLifecycleStatus,
} from '@/features/contracts-deposits/types';
import {
  formatContractCode,
  getContractStatusLabelVi,
} from '@/features/contracts-deposits/utils/pr3a2Mappers';

import { useLandlordContractsMutations } from './useLandlordContractsMutations';
import {
  useLandlordContractDetailQuery,
  useLandlordContractsOverview,
} from './useLandlordContractsOverview';

export type LandlordContractStatusTab = 'ALL' | ContractLifecycleStatus;

const PAGE_SIZE = 20;

const VALID_TABS: readonly LandlordContractStatusTab[] = [
  'ALL',
  'DRAFT',
  'PENDING_TENANT_CONFIRMATION',
  'AWAITING_DEPOSIT',
  'DEPOSIT_CONFIRMED',
  'ACTIVE',
  'RENEWED',
  'LIQUIDATING',
  'CANCELLED',
  'EXPIRED',
  'TERMINATED',
];

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function useLandlordContracts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('status') as LandlordContractStatusTab | null;
  const initialTab: LandlordContractStatusTab =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'ALL';

  const [activeTab, setActiveTabState] = useState<LandlordContractStatusTab>(initialTab);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [detailContractId, setDetailContractId] = useState<string | null>(null);
  const [handoverContract, setHandoverContract] = useState<ContractDetailDTO | null>(null);
  const [renewalContract, setRenewalContract] = useState<ContractDetailDTO | null>(null);
  const [settlementContract, setSettlementContract] = useState<ContractDetailDTO | null>(null);
  const [unilateralContract, setUnilateralContract] = useState<ContractDetailDTO | null>(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    const paramStatus = searchParams.get('status') as LandlordContractStatusTab | null;
    const syncedTab: LandlordContractStatusTab =
      paramStatus && VALID_TABS.includes(paramStatus) ? paramStatus : 'ALL';
    if (syncedTab !== activeTab) {
      setActiveTabState(syncedTab);
      setCurrentPage(1);
    }
  }, [searchParams, activeTab]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const { query, userId, logout } = useLandlordContractsOverview({
    status: activeTab === 'ALL' ? undefined : activeTab,
    search: debouncedSearch || undefined,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const detailQuery = useLandlordContractDetailQuery(detailContractId);

  const mutations = useLandlordContractsMutations({
    userId,
    logout,
    onSuccessNotice: (message) => {
      setActionError('');
      setModalError('');
      setNotice(message);
    },
    onModalError: (message) => {
      setNotice('');
      if (detailContractId || handoverContract) {
        setModalError(message);
      } else {
        setActionError(message);
      }
    },
    onCloseHandover: () => {
      setHandoverContract(null);
      setModalError('');
    },
  });

  const handleTabChange = (nextTab: LandlordContractStatusTab) => {
    setActiveTabState(nextTab);
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextTab === 'ALL') {
      nextParams.delete('status');
    } else {
      nextParams.set('status', nextTab);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setActiveTabState('ALL');
    setSearchInput('');
    setDebouncedSearch('');
    setCurrentPage(1);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('status');
    setSearchParams(nextParams, { replace: true });
  };

  const openDetailModal = (contractId: string) => {
    setModalError('');
    setNotice('');
    setDetailContractId(contractId);
  };

  const closeDetailModal = () => {
    setModalError('');
    setDetailContractId(null);
  };

  const openHandoverModal = (contract: ContractDetailDTO) => {
    setModalError('');
    setNotice('');
    setHandoverContract(contract);
  };

  const closeHandoverModal = () => {
    setModalError('');
    setHandoverContract(null);
  };

  const openRenewalModal = (contract: ContractDetailDTO) => {
    setModalError('');
    setActionError('');
    setNotice('');
    setRenewalContract(contract);
  };

  const closeRenewalModal = () => {
    setRenewalContract(null);
  };

  const openSettlementModal = (contract: ContractDetailDTO) => {
    setModalError('');
    setActionError('');
    setNotice('');
    setSettlementContract(contract);
  };

  const closeSettlementModal = () => {
    setSettlementContract(null);
  };

  const openUnilateralModal = (contract: ContractDetailDTO) => {
    setModalError('');
    setActionError('');
    setNotice('');
    setUnilateralContract(contract);
  };

  const closeUnilateralModal = () => {
    setUnilateralContract(null);
  };

  const notifySuccess = (message: string) => {
    setActionError('');
    setModalError('');
    setNotice(message);
  };

  const items = query.data?.items ?? [];

  const handleExportCsv = () => {
    const header = [
      'Mã HĐ',
      'Phòng',
      'Khu trọ',
      'Người thuê',
      'Bắt đầu',
      'Kết thúc',
      'Tiền thuê (VND)',
      'Tiền cọc (VND)',
      'Trạng thái',
    ];
    const rows = items.map((item) => [
      formatContractCode(item.id),
      item.room?.roomCode ?? item.roomId,
      item.room?.property?.name ?? '',
      item.tenant?.fullName ?? '',
      item.startDate,
      item.endDate,
      item.rentSnapshot,
      item.depositSnapshot,
      getContractStatusLabelVi(item.status),
    ]);
    const csv = `\uFEFF${[header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `hop-dong-rentmate-trang-${currentPage}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setActionError('');
    setNotice(`Đã xuất CSV gồm ${items.length} hợp đồng trên trang hiện tại.`);
  };

  return {
    query,
    detailQuery,
    items,
    page: query.data?.page ?? currentPage,
    pageSize: query.data?.pageSize ?? PAGE_SIZE,
    totalItems: query.data?.totalItems ?? 0,
    totalPages: Math.max(1, query.data?.totalPages ?? 1),
    activeTab,
    searchInput,
    setSearchInput,
    setCurrentPage,
    handleTabChange,
    handleResetFilters,
    detailContractId,
    openDetailModal,
    closeDetailModal,
    handoverContract,
    openHandoverModal,
    closeHandoverModal,
    renewalContract,
    openRenewalModal,
    closeRenewalModal,
    settlementContract,
    openSettlementModal,
    closeSettlementModal,
    unilateralContract,
    openUnilateralModal,
    closeUnilateralModal,
    notifySuccess,
    notice,
    actionError,
    modalError,
    clearMessages: () => {
      setNotice('');
      setActionError('');
      setModalError('');
    },
    mutations,
    handleExportCsv,
  };
}

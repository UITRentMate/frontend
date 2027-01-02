import { useEffect, useMemo, useState } from 'react';

import { useToast } from '@/components/ui/ToastProvider';
import type { ResidenceReportItemDTO } from '@/features/residence-reports/types';
import { useAuth } from '@/hooks/useAuth';
import { matchesIdCardQuery } from '@/utils/maskPii';

import { useLandlordResidentsMutations } from './useLandlordResidentsMutations';
import {
  useLandlordActiveContractsForInvite,
  useLandlordPropertiesForResidents,
  useLandlordResidencePreview,
} from './useLandlordResidentsOverview';

export type LiveResidentTab = 'all' | 'contract_holder' | 'co_resident' | 'missing';

export function useLandlordResidents() {
  const { user } = useAuth();
  const toast = useToast();
  const userId = user?.id ?? 'anonymous';

  const propertiesQuery = useLandlordPropertiesForResidents();
  const properties = useMemo(
    () => propertiesQuery.data ?? [],
    [propertiesQuery.data],
  );

  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LiveResidentTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newWithinDays, setNewWithinDays] = useState<string>('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addInitialContractId, setAddInitialContractId] = useState<string | undefined>(undefined);
  const [detailResident, setDetailResident] = useState<ResidenceReportItemDTO | null>(null);
  const [ct01Resident, setCt01Resident] = useState<ResidenceReportItemDTO | null>(null);

  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (!selectedPropertyId && properties.length > 0) {
      const defaultProperty =
        properties.find((property) => property.status === 'ACTIVE') ?? properties[0];
      setSelectedPropertyId(defaultProperty.id);
    }
  }, [properties, selectedPropertyId]);

  const parsedDays = newWithinDays.trim() ? Number(newWithinDays) : undefined;
  const filters = useMemo(
    () => ({
      ...(parsedDays && Number.isInteger(parsedDays) && parsedDays > 0
        ? { newResidentsWithinDays: parsedDays }
        : {}),
      ...(activeTab === 'missing' ? { onlyMissingData: true } : {}),
    }),
    [parsedDays, activeTab],
  );

  const reportQuery = useLandlordResidencePreview(selectedPropertyId, filters);
  const activeContractsQuery = useLandlordActiveContractsForInvite();

  const propertyContracts = useMemo(
    () =>
      (activeContractsQuery.data ?? []).filter(
        (c) => !selectedPropertyId || c.room?.property?.id === selectedPropertyId,
      ),
    [activeContractsQuery.data, selectedPropertyId],
  );

  const mutations = useLandlordResidentsMutations({
    userId,
    propertyId: selectedPropertyId,
    onSuccessNotice: (message) => {
      setModalError('');
      toast.success(message);
    },
    onErrorNotice: (message) => {
      if (isAddModalOpen || detailResident) {
        setModalError(message);
      } else {
        toast.error(message);
      }
    },
    onAfterInviteSuccess: () => {
      setIsAddModalOpen(false);
      setAddInitialContractId(undefined);
      setModalError('');
    },
    onAfterRemoveSuccess: () => {
      setDetailResident(null);
      setModalError('');
    },
  });

  const allResidents = useMemo(
    () => reportQuery.data?.residents ?? [],
    [reportQuery.data?.residents],
  );

  const filteredResidents = useMemo(() => {
    const rawKeyword = searchQuery.trim();
    const keyword = rawKeyword.toLowerCase();
    return allResidents.filter((item) => {
      if (activeTab === 'contract_holder' && item.residentRole !== 'CONTRACT_HOLDER') {
        return false;
      }
      if (activeTab === 'co_resident' && item.residentRole !== 'CO_RESIDENT') {
        return false;
      }
      if (activeTab === 'missing' && item.isComplete) {
        return false;
      }
      if (!keyword) return true;
      return (
        item.fullName.toLowerCase().includes(keyword) ||
        item.phone.toLowerCase().includes(keyword) ||
        item.roomCode.toLowerCase().includes(keyword) ||
        matchesIdCardQuery(item.idCardNumber, rawKeyword)
      );
    });
  }, [allResidents, activeTab, searchQuery]);

  const toggleSelect = (targetUserId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(targetUserId)
        ? prev.filter((id) => id !== targetUserId)
        : [...prev, targetUserId],
    );
  };

  return {
    propertiesQuery,
    properties,
    selectedPropertyId,
    setSelectedPropertyId: (id: string) => {
      setSelectedPropertyId(id);
      setSelectedUserIds([]);
      setDetailResident(null);
      setCt01Resident(null);
    },
    reportQuery,
    report: reportQuery.data ?? null,
    propertyContracts,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    newWithinDays,
    setNewWithinDays,
    filteredResidents,
    selectedUserIds,
    toggleSelect,
    clearSelection: () => setSelectedUserIds([]),
    isAddModalOpen,
    addInitialContractId,
    openAddModal: (contractId?: string) => {
      setModalError('');
      setAddInitialContractId(contractId);
      setIsAddModalOpen(true);
    },
    closeAddModal: () => {
      setModalError('');
      setAddInitialContractId(undefined);
      setIsAddModalOpen(false);
    },
    detailResident,
    openDetailDrawer: (row: ResidenceReportItemDTO) => {
      setModalError('');
      setDetailResident(row);
    },
    closeDetailDrawer: () => {
      setModalError('');
      setDetailResident(null);
    },
    ct01Resident,
    openCt01Modal: (row: ResidenceReportItemDTO) => setCt01Resident(row),
    closeCt01Modal: () => setCt01Resident(null),
    modalError,
    clearMessages: () => {
      setModalError('');
    },
    filters,
    mutations,
  };
}

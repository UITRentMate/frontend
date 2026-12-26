import { useMemo } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';

import { contractsDepositsApi } from '@/features/contracts-deposits/api/contractsDepositsApi';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import type { ContractDetailDTO } from '@/features/contracts-deposits/types';
import { landlordPropertiesApi } from '@/features/landlord-properties/api/landlordPropertiesApi';
import { landlordPropertyKeys } from '@/features/landlord-properties/hooks/landlordPropertyKeys';
import type { LandlordPropertyCardDTO } from '@/features/landlord-properties/types';
import { landlordRoomsApi } from '@/features/landlord-rooms/api/landlordRoomsApi';
import { landlordRoomKeys } from '@/features/landlord-rooms/hooks/landlordRoomKeys';
import type { LandlordRoomItemDTO } from '@/features/landlord-rooms/types';
import { metersInvoicesApi } from '@/features/meters-invoices/api/metersInvoicesApi';
import { metersInvoicesKeys } from '@/features/meters-invoices/hooks/metersInvoicesKeys';
import type {
  InvoiceSummaryDTO,
  MeterReadingDTO,
} from '@/features/meters-invoices/types';
import { resolveSuggestedPreviousReading } from '@/features/meters-invoices/utils/pr3bMetersMappers';
import { fetchAllPages } from '@/features/properties/utils/propertyManagementMappers';
import { useAuth } from '@/hooks/useAuth';

const LOCKED_INVOICE_STATUSES = new Set(['ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE']);

export interface LiveMeterRoomRow {
  room: LandlordRoomItemDTO;
  contract: ContractDetailDTO;
  lockedInvoice: InvoiceSummaryDTO | null;
  currentElectric: MeterReadingDTO | null;
  currentWater: MeterReadingDTO | null;
  prevElectric: number | null;
  prevWater: number | null;
  readingsLoading: boolean;
  readingsError: string | null;
}

async function fetchAllInvoicesForMonth(
  billingMonth: string,
  signal?: AbortSignal,
): Promise<InvoiceSummaryDTO[]> {
  const collected: InvoiceSummaryDTO[] = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const res = await metersInvoicesApi.listInvoices(
      { billingMonth, invoiceType: 'MONTHLY', page, limit: 50 },
      signal,
    );
    collected.push(...res.items);
    totalPages = res.pagination.totalPages > 0 ? res.pagination.totalPages : 1;
    if (res.items.length === 0) break;
    page += 1;
  }
  return collected;
}

export function useLiveMeterReadings(selectedPropertyId: string | null, billingMonth: string) {
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';
  const queryClient = useQueryClient();
  const isValidMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(billingMonth);

  const propertiesQuery = useQuery<LandlordPropertyCardDTO[], Error>({
    queryKey: landlordPropertyKeys.allForMeters(userId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        landlordPropertiesApi.list({ page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  });

  const roomsQuery = useQuery<LandlordRoomItemDTO[], Error>({
    queryKey: landlordRoomKeys.allForMeters(userId, selectedPropertyId ?? ''),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        landlordRoomsApi.listByProperty(selectedPropertyId!, { page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id && selectedPropertyId),
    staleTime: 30_000,
  });

  const activeContractsQuery = useQuery<ContractDetailDTO[], Error>({
    queryKey: contractsDepositsKeys.allActiveForMeters(userId),
    queryFn: ({ signal }) =>
      fetchAllPages((page, pageSize) =>
        contractsDepositsApi.list({ status: 'ACTIVE', page, pageSize }, signal),
      ),
    enabled: Boolean(user?.id),
    staleTime: 30_000,
  });

  const invoicesQuery = useQuery<InvoiceSummaryDTO[], Error>({
    queryKey: metersInvoicesKeys.monthlyLocks(userId, billingMonth),
    queryFn: ({ signal }) => fetchAllInvoicesForMonth(billingMonth, signal),
    enabled: Boolean(user?.id && isValidMonth),
    staleTime: 20_000,
  });

  const contractByRoomId = useMemo(() => {
    const map = new Map<string, ContractDetailDTO>();
    for (const c of activeContractsQuery.data ?? []) {
      map.set(c.roomId, c);
    }
    return map;
  }, [activeContractsQuery.data]);

  const activeRoomsWithContract = useMemo(() => {
    const rooms = roomsQuery.data ?? [];
    return rooms
      .map((room) => ({ room, contract: contractByRoomId.get(room.id) ?? null }))
      .filter((entry): entry is { room: LandlordRoomItemDTO; contract: ContractDetailDTO } =>
        Boolean(entry.contract),
      );
  }, [roomsQuery.data, contractByRoomId]);

  const readingsQueries = useQueries({
    queries: activeRoomsWithContract.map(({ room }) => ({
      queryKey: metersInvoicesKeys.roomReadings(userId, room.id),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        metersInvoicesApi.listRoomMeterReadings(room.id, { page: 1, limit: 24 }, signal),
      enabled: Boolean(user?.id),
      staleTime: 20_000,
    })),
  });

  const lockedInvoiceByContractId = useMemo(() => {
    const map = new Map<string, InvoiceSummaryDTO>();
    for (const inv of invoicesQuery.data ?? []) {
      if (LOCKED_INVOICE_STATUSES.has(inv.status)) {
        map.set(inv.contractId, inv);
      }
    }
    return map;
  }, [invoicesQuery.data]);

  const rows: LiveMeterRoomRow[] = useMemo(
    () =>
      activeRoomsWithContract.map(({ room, contract }, index) => {
        const rq = readingsQueries[index];
        const items = rq?.data?.items ?? [];
        const currentElectric =
          items.find((r) => r.meterType === 'ELECTRICITY' && r.billingMonth === billingMonth) ??
          null;
        const currentWater =
          items.find((r) => r.meterType === 'WATER' && r.billingMonth === billingMonth) ?? null;
        const handover = contract.handoverRecord
          ? {
              electricityE0: Number(contract.handoverRecord.electricityE0),
              waterW0: Number(contract.handoverRecord.waterW0),
            }
          : null;

        return {
          room,
          contract,
          lockedInvoice: lockedInvoiceByContractId.get(contract.id) ?? null,
          currentElectric,
          currentWater,
          prevElectric: resolveSuggestedPreviousReading(
            items,
            'ELECTRICITY',
            handover,
            billingMonth,
          ),
          prevWater: resolveSuggestedPreviousReading(items, 'WATER', handover, billingMonth),
          readingsLoading: Boolean(rq?.isLoading),
          readingsError: rq?.isError ? (rq.error as Error)?.message ?? 'Lỗi tải chỉ số' : null,
        };
      }),
    [activeRoomsWithContract, readingsQueries, lockedInvoiceByContractId, billingMonth],
  );

  const invalidateRoomReadings = async (roomIds: string[]) => {
    await Promise.all([
      ...roomIds.map((roomId) =>
        queryClient.invalidateQueries({
          queryKey: metersInvoicesKeys.roomReadings(userId, roomId),
        }),
      ),
      queryClient.invalidateQueries({
        queryKey: metersInvoicesKeys.monthlyLocks(userId, billingMonth),
      }),
    ]);
  };

  return {
    propertiesQuery,
    properties: propertiesQuery.data ?? [],
    roomsQuery,
    activeContractsQuery,
    invoicesQuery,
    rows,
    invalidateRoomReadings,
    refetchAll: async () => {
      await Promise.all([
        roomsQuery.refetch(),
        activeContractsQuery.refetch(),
        invoicesQuery.refetch(),
        ...readingsQueries.map((rq) => rq.refetch()),
      ]);
    },
  };
}

import { useMemo } from 'react';

import { dmyToIsoDate } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { buildStandardViewingSlots } from '@/features/viewing-appointments/utils/pr3a1Mappers';

import type { TimeSlotOption } from '../types';
import { validateTourDate } from '../utils/validation';

export function useAvailableTourSlots(_roomId: string, date: string) {
  const isDateValid = validateTourDate(date) === null;
  const data = useMemo<TimeSlotOption[]>(() => {
    if (!isDateValid) return [];
    const isoDate = dmyToIsoDate(date);
    if (!isoDate) return [];
    return buildStandardViewingSlots(isoDate).map((slot) => ({
      id: slot.startAtIso,
      timeRange: slot.label,
      period:
        slot.period === 'Sáng'
          ? 'morning'
          : slot.period === 'Chiều'
            ? 'afternoon'
            : 'evening',
      isFull: false,
    }));
  }, [date, isDateValid]);

  return {
    data,
    isLoading: false,
    isError: false,
    refetch: async () => ({ data }),
  };
}

export default useAvailableTourSlots;

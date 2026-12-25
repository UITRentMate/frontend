import { useMemo } from 'react';

import { buildStandardViewingSlots } from '@/features/viewing-appointments/utils/pr3a1Mappers';

import type { TimeSlotOption } from '../types';
import { parseDate, validateTourDate } from '../utils/validation';

function dmyToIsoDate(dateStr: string): string | null {
  const parsed = parseDate(dateStr);
  if (!parsed) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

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

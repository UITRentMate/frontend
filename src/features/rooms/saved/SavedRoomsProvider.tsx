import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import type { SavedRoomsProviderProps, SavedRoomsValue } from '../types';
import type { Room } from '@/types/room';

const SavedRoomsContext = createContext<SavedRoomsValue | null>(null);

/** Danh sách phòng đã lưu trong phiên hiện tại. */
export function SavedRoomsProvider({ children }: SavedRoomsProviderProps) {
  const [saved, setSaved] = useState<Room[]>([]);
  const toggle = useCallback(
    (room: Room) =>
      setSaved((cur) =>
        cur.some((r) => r.id === room.id) ? cur.filter((r) => r.id !== room.id) : [...cur, room],
      ),
    [],
  );
  const value = useMemo(
    () => ({ saved, toggle, isSaved: (id: string) => saved.some((r) => r.id === id) }),
    [saved, toggle],
  );
  return <SavedRoomsContext.Provider value={value}>{children}</SavedRoomsContext.Provider>;
}

export function useSavedRooms() {
  const ctx = useContext(SavedRoomsContext);
  if (!ctx) throw new Error('useSavedRooms phải nằm trong SavedRoomsProvider');
  return ctx;
}

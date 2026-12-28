import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import type { Room } from '@/types/room';

import type { SavedRoomsProviderProps, SavedRoomsValue } from '../types';
import {
  getSavedRoomsStorageKey,
  parseSavedRooms,
  readSavedRooms,
  writeSavedRooms,
} from './savedRoomsStorage';

const SavedRoomsContext = createContext<SavedRoomsValue | null>(null);

/** Danh sách phòng đã lưu trên localStorage, tách riêng theo tài khoản. */
export function SavedRoomsProvider({ children }: SavedRoomsProviderProps) {
  const { user } = useAuth();
  const storageKey = getSavedRoomsStorageKey(user?.id);
  const [savedState, setSavedState] = useState<{ key: string; rooms: Room[] }>(() => ({
    key: storageKey,
    rooms: readSavedRooms(storageKey),
  }));

  useEffect(() => {
    setSavedState((cur) =>
      cur.key === storageKey ? cur : { key: storageKey, rooms: readSavedRooms(storageKey) },
    );
  }, [storageKey]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      setSavedState({ key: storageKey, rooms: parseSavedRooms(event.newValue) });
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageKey]);

  const saved = useMemo(
    () => (savedState.key === storageKey ? savedState.rooms : readSavedRooms(storageKey)),
    [savedState, storageKey],
  );

  const toggle = useCallback(
    (room: Room) => {
      setSavedState((cur) => {
        const base = cur.key === storageKey ? cur.rooms : readSavedRooms(storageKey);
        const next = base.some((r) => r.id === room.id)
          ? base.filter((r) => r.id !== room.id)
          : [...base, room];
        writeSavedRooms(storageKey, next);
        return { key: storageKey, rooms: next };
      });
    },
    [storageKey],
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

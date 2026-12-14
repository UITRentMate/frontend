import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Room } from '../../../types/room';

interface SavedRoomsValue {
  saved: Room[];
  isSaved: (id: string) => boolean;
  toggle: (room: Room) => void;
}

const SavedRoomsContext = createContext<SavedRoomsValue | null>(null);

/** Danh sách phòng đã lưu: chỉ tồn tại khi trang đang mở (đúng như Figma), chưa lưu lên server. */
export function SavedRoomsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Room[]>([]);
  const toggle = useCallback((room: Room) => setSaved((cur) => (cur.some((r) => r.id === room.id) ? cur.filter((r) => r.id !== room.id) : [...cur, room])), []);
  const value = useMemo(() => ({ saved, toggle, isSaved: (id: string) => saved.some((r) => r.id === id) }), [saved, toggle]);
  return <SavedRoomsContext.Provider value={value}>{children}</SavedRoomsContext.Provider>;
}

export function useSavedRooms() {
  const ctx = useContext(SavedRoomsContext);
  if (!ctx) throw new Error('useSavedRooms phải nằm trong SavedRoomsProvider');
  return ctx;
}

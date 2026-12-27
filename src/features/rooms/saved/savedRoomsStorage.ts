import type { Room } from '@/types/room';

const STORAGE_KEY_PREFIX = 'rentmate_saved_rooms_v1';

export function getSavedRoomsStorageKey(userId?: string | null): string {
  const scope = userId?.trim();
  return scope ? `${STORAGE_KEY_PREFIX}:${scope}` : `${STORAGE_KEY_PREFIX}:guest`;
}

export function parseSavedRooms(raw: string | null): Room[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const rooms: Room[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as Partial<Room>).id === 'string' &&
        (item as Room).id.trim().length > 0 &&
        typeof (item as Partial<Room>).name === 'string'
      ) {
        const room = item as Room;
        if (!seen.has(room.id)) {
          seen.add(room.id);
          rooms.push(room);
        }
      }
    }
    return rooms;
  } catch {
    return [];
  }
}

export function readSavedRooms(storageKey: string): Room[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseSavedRooms(window.localStorage.getItem(storageKey));
  } catch {
    return [];
  }
}

export function writeSavedRooms(storageKey: string, rooms: Room[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(rooms));
  } catch {
    // Bỏ qua nếu localStorage bị chặn hoặc đầy dung lượng
  }
}

import type { Building, Room, RoomFilters } from '../../../types/room';
import { mockBuildings } from '../data/mockBuildings';
import { mockRooms } from '../data/mockRooms';
import { EMPTY_FILTERS, matchesFilters } from '../filters';

/**
 * Lớp truy cập dữ liệu. Hiện đọc từ mock; khi Backend sẵn sàng
 * chỉ cần thay thân các hàm này bằng lời gọi API (giữ nguyên chữ ký).
 */
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

/** Homepage: phòng đang còn trống. */
export async function getAvailableRooms(filters: RoomFilters = EMPTY_FILTERS): Promise<Room[]> {
  await delay();
  return mockRooms.filter((r) => r.collection === 'home' && r.status === 'available' && matchesFilters(r, filters));
}

/** Landing: phòng nổi bật. */
export async function getFeaturedRooms(): Promise<Room[]> {
  await delay(200);
  return mockRooms.filter((r) => r.collection === 'landing');
}

export async function getRoomById(id: string): Promise<Room | null> {
  await delay(250);
  return mockRooms.find((r) => r.id === id) ?? null;
}

export async function getBuildings(): Promise<Building[]> {
  await delay(200);
  return mockBuildings;
}

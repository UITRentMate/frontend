import {
  applyBboxToSearchParams,
  parseBboxFromSearchParams,
} from '@/features/maps/utils/mapHelpers';
import { normalizeText } from '../../lib/format';
import type { Room, RoomFilters } from '../../types/room';

export const EMPTY_FILTERS: RoomFilters = { keyword: '', district: '', maxPrice: 0, amenity: '' };

/** Danh sách khu vực theo Figma (thứ tự cố định). */
export const REGIONS = ['Q. Bình Thạnh', 'TP. Thủ Đức', 'Q. Cầu Giấy', 'Q. Đống Đa', 'Quận 10', 'Q. Tân Bình'];
export const POPULAR_REGIONS = REGIONS.slice(0, 5);
export const AMENITY_FILTERS = ['Ban công', 'Máy lạnh', 'Máy giặt riêng', 'Bếp từ riêng', 'Thang máy'];
export const MAX_PRICE_OPTIONS = [3, 4, 5, 6].map((m) => m * 1_000_000);
export const MAX_ROOM_CAPACITY = 50;
export const SUGGESTIONS = ['Gần trường đại học', 'Có ban công', 'Dưới 3 triệu/tháng'];
export const LISTING_DESCRIPTION = 'Danh sách các phòng đã được xác minh thực tế và sẵn sàng vào ở ngay.';

/**
 * Các luật tìm kiếm theo mô tả (giống hành vi trong Figma): không dùng AI,
 * chỉ là so khớp chuỗi trên dữ liệu phòng. Muốn bỏ hẳn "tìm theo mô tả" (ticket ghi ngoài phạm vi
 * NLP) thì xóa TRAITS + phần parse trong matchesFilters, giữ lại so khớp từ khóa cuối hàm.
 */
const TRAITS: { pattern: RegExp; keywords: string[] }[] = [
  { pattern: /dai hoc|truong|bach khoa/, keywords: ['dai hoc', 'truong', 'bach khoa'] },
  { pattern: /ban cong/, keywords: ['ban cong'] },
  { pattern: /yen tinh/, keywords: ['yen tinh'] },
  { pattern: /nau an|bep/, keywords: ['bep'] },
  { pattern: /may lanh/, keywords: ['may lanh'] },
  { pattern: /gac lung/, keywords: ['gac lung'] },
];

const roomText = (r: Room) => normalizeText([r.name, r.shortAddress ?? '', ...r.roomAmenities.map((a) => a.label)].join(' '));

function parsePositiveNumberParam(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value.trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
  return parsed;
}

function parsePositiveIntegerParam(value: string | null): number | undefined {
  const parsed = parsePositiveNumberParam(value);
  if (parsed === undefined || !Number.isInteger(parsed)) return undefined;
  return parsed;
}

export const DEFAULT_DISCOVERY_PAGE_SIZE = 12;

export function parsePageFromSearchParams(searchParams: URLSearchParams): number {
  const parsed = parsePositiveIntegerParam(searchParams.get('page'));
  return parsed ?? 1;
}

export function applyPageToSearchParams(
  current: URLSearchParams,
  page: number,
): URLSearchParams {
  const params = new URLSearchParams(current);
  if (Number.isInteger(page) && page > 1) {
    params.set('page', String(page));
  } else {
    params.delete('page');
  }
  return params;
}

export function parseRoomFiltersFromSearchParams(
  searchParams: URLSearchParams,
  base: RoomFilters = EMPTY_FILTERS,
): RoomFilters {
  const keyword = (searchParams.get('keyword') ?? '').trim();
  const district = (searchParams.get('district') ?? '').trim();
  const parsedMinPrice = parsePositiveNumberParam(searchParams.get('minPrice'));
  const maxPrice = parsePositiveNumberParam(searchParams.get('maxPrice')) ?? 0;
  const minPrice =
    parsedMinPrice !== undefined && maxPrice > 0 && maxPrice < parsedMinPrice
      ? undefined
      : parsedMinPrice;
  const minArea = parsePositiveNumberParam(searchParams.get('minArea'));
  const rawCapacity = parsePositiveIntegerParam(searchParams.get('capacity'));
  const capacity =
    rawCapacity !== undefined ? Math.min(rawCapacity, MAX_ROOM_CAPACITY) : undefined;
  const amenity = (searchParams.get('amenity') ?? '').trim();

  const bbox = parseBboxFromSearchParams(searchParams);

  return {
    ...base,
    keyword,
    district,
    amenity,
    minPrice,
    maxPrice,
    minArea,
    capacity,
    ...(bbox ? bbox : {}),
  };
}

export function applyRoomFiltersToSearchParams(
  current: URLSearchParams,
  next: RoomFilters,
): URLSearchParams {
  const params = new URLSearchParams(current);

  const keyword = next.keyword.trim();
  if (keyword) params.set('keyword', keyword);
  else params.delete('keyword');

  const district = next.district.trim();
  if (district) params.set('district', district);
  else params.delete('district');

  const amenity = next.amenity.trim();
  if (amenity) params.set('amenity', amenity);
  else params.delete('amenity');

  if (next.minPrice && next.minPrice > 0) params.set('minPrice', String(next.minPrice));
  else params.delete('minPrice');

  if (next.maxPrice > 0) params.set('maxPrice', String(next.maxPrice));
  else params.delete('maxPrice');

  if (next.minArea && next.minArea > 0) params.set('minArea', String(next.minArea));
  else params.delete('minArea');

  if (next.capacity && next.capacity > 0) params.set('capacity', String(next.capacity));
  else params.delete('capacity');

  const nextBbox =
    next.minLat !== undefined &&
    next.maxLat !== undefined &&
    next.minLng !== undefined &&
    next.maxLng !== undefined
      ? {
          minLat: next.minLat,
          maxLat: next.maxLat,
          minLng: next.minLng,
          maxLng: next.maxLng,
        }
      : undefined;

  return applyBboxToSearchParams(params, nextBbox);
}

export function matchesFilters(room: Room, f: RoomFilters): boolean {
  if (f.district && room.address.district !== f.district) return false;
  if (f.minPrice && room.priceVnd < f.minPrice) return false;
  if (f.maxPrice && room.priceVnd > f.maxPrice) return false;
  if (f.minArea && room.areaM2 < f.minArea) return false;
  if (f.capacity && room.maxOccupants < f.capacity) return false;
  if (f.amenity && !room.roomAmenities.some((a) => normalizeText(a.label).includes(normalizeText(f.amenity)))) return false;

  const query = normalizeText(f.keyword);
  if (!query) return true;

  const price = query.match(/(duoi|toi da|khong qua|tam|gia)\s*(\d+(?:[.,]\d+)?)\s*trieu/);
  if (price) {
    const limit = Number(price[2].replace(',', '.')) * 1_000_000;
    if (price[1] === 'duoi' ? room.priceVnd >= limit : room.priceVnd > limit) return false;
  }
  const locations = REGIONS.filter((region) => {
    const word = normalizeText(region).replace(/^(q\.|tp\.) /, '');
    return query.includes(word) || (word === 'quan 10' && /\bq\.?\s*10\b/.test(query));
  });
  if (locations.length && !locations.includes(room.address.district)) return false;

  const text = roomText(room);
  const traits = TRAITS.filter(({ pattern }) => pattern.test(query));
  if (!traits.every((t) => t.keywords.some((k) => text.includes(k)))) return false;
  if (price || locations.length || traits.length) return true;
  return text.includes(query);
}

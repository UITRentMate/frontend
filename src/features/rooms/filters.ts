import { normalizeText } from '../../lib/format';
import type { Room, RoomFilters } from '../../types/room';

export const EMPTY_FILTERS: RoomFilters = { keyword: '', district: '', maxPrice: 0, amenity: '' };

/** Danh sách khu vực theo Figma (thứ tự cố định). */
export const REGIONS = ['Q. Bình Thạnh', 'TP. Thủ Đức', 'Q. Cầu Giấy', 'Q. Đống Đa', 'Quận 10', 'Q. Tân Bình'];
export const POPULAR_REGIONS = REGIONS.slice(0, 5);
export const AMENITY_FILTERS = ['Ban công', 'Máy lạnh', 'Máy giặt riêng', 'Bếp từ riêng', 'Thang máy'];
export const MAX_PRICE_OPTIONS = [3, 4, 5, 6].map((m) => m * 1_000_000);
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

export function matchesFilters(room: Room, f: RoomFilters): boolean {
  if (f.district && room.address.district !== f.district) return false;
  if (f.maxPrice && room.priceVnd > f.maxPrice) return false;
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

const num = new Intl.NumberFormat('vi-VN');

export const formatNumber = (v: number) => num.format(v);
export const formatVnd = (v: number) => `${num.format(v)} ₫`;
export const formatArea = (m2: number) => `${num.format(m2)} m²`;
export const formatAddress = (a: { street: string; ward: string; district: string; city: string }) =>
  [a.street, a.ward, a.district, a.city].filter(Boolean).join(', ');
export const formatShortAddress = (r: { shortAddress?: string; address: { ward: string; district: string } }) =>
  r.shortAddress ?? [r.address.ward, r.address.district].filter(Boolean).join(', ');

/** Chuẩn hóa để tìm kiếm tiếng Việt không dấu. */
export const normalizeText = (v: string) =>
  v.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

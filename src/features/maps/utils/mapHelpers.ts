export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

export const DEFAULT_HCMC_CENTER: readonly [number, number] = [10.776889, 106.700806];
export const DEFAULT_DISCOVERY_ZOOM = 12;
export const DEFAULT_DETAIL_ZOOM = 15;
export const DEFAULT_PICKER_ZOOM = 15;

export interface MapBoundsBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface MapRoomPointInput {
  roomId: string;
  propertyId: string;
  propertyName: string;
  address: string;
  monthlyRent: number;
  coverImageUrl: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface PropertyMapPoint {
  propertyId: string;
  propertyName: string;
  address: string;
  latitude: number;
  longitude: number;
  minRent: number;
  vacantCount: number;
  coverImageUrl: string | null;
  firstRoomId: string;
}

export interface NominatimSearchResult {
  placeId: string;
  displayName: string;
  latitude: number;
  longitude: number;
}

export function isValidCoordinatePair(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function isValidBbox(box: MapBoundsBox | null | undefined): box is MapBoundsBox {
  if (!box) return false;
  return (
    isValidCoordinatePair(box.minLat, box.minLng) &&
    isValidCoordinatePair(box.maxLat, box.maxLng) &&
    box.minLat <= box.maxLat &&
    box.minLng <= box.maxLng
  );
}

export function formatCompactVndPrice(priceVnd: number): string {
  if (!Number.isFinite(priceVnd) || priceVnd <= 0) return 'Liên hệ';
  if (priceVnd >= 1_000_000) {
    const millions = Math.round((priceVnd / 1_000_000) * 10) / 10;
    const text = Number.isInteger(millions)
      ? String(millions)
      : millions.toFixed(1).replace('.', ',');
    return `${text}tr`;
  }
  const thousands = Math.round(priceVnd / 1_000);
  return `${thousands}k`;
}

export function groupRoomsByPropertyForMap(
  rooms: readonly MapRoomPointInput[],
): PropertyMapPoint[] {
  const byProperty = new Map<string, PropertyMapPoint>();

  for (const room of rooms) {
    if (!isValidCoordinatePair(room.latitude, room.longitude)) continue;
    const lat = room.latitude as number;
    const lng = room.longitude as number;
    const existing = byProperty.get(room.propertyId);
    if (existing) {
      existing.vacantCount += 1;
      if (room.monthlyRent > 0 && room.monthlyRent < existing.minRent) {
        existing.minRent = room.monthlyRent;
      }
      if (!existing.coverImageUrl && room.coverImageUrl) {
        existing.coverImageUrl = room.coverImageUrl;
      }
      continue;
    }
    byProperty.set(room.propertyId, {
      propertyId: room.propertyId,
      propertyName: room.propertyName,
      address: room.address,
      latitude: lat,
      longitude: lng,
      minRent: room.monthlyRent,
      vacantCount: 1,
      coverImageUrl: room.coverImageUrl ?? null,
      firstRoomId: room.roomId,
    });
  }

  return Array.from(byProperty.values());
}

function parseStrictFiniteParam(raw: string | null): number | undefined {
  if (raw === null) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || !/^-?\d+(\.\d+)?$/.test(trimmed)) return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : undefined;
}

export function parseBboxFromSearchParams(params: URLSearchParams): MapBoundsBox | undefined {
  const minLat = parseStrictFiniteParam(params.get('minLat'));
  const maxLat = parseStrictFiniteParam(params.get('maxLat'));
  const minLng = parseStrictFiniteParam(params.get('minLng'));
  const maxLng = parseStrictFiniteParam(params.get('maxLng'));
  if (
    minLat === undefined ||
    maxLat === undefined ||
    minLng === undefined ||
    maxLng === undefined
  ) {
    return undefined;
  }
  const candidate: MapBoundsBox = { minLat, maxLat, minLng, maxLng };
  return isValidBbox(candidate) ? candidate : undefined;
}

export function applyBboxToSearchParams(
  current: URLSearchParams,
  bbox?: MapBoundsBox,
): URLSearchParams {
  const params = new URLSearchParams(current);
  if (bbox && isValidBbox(bbox)) {
    params.set('minLat', bbox.minLat.toFixed(6));
    params.set('maxLat', bbox.maxLat.toFixed(6));
    params.set('minLng', bbox.minLng.toFixed(6));
    params.set('maxLng', bbox.maxLng.toFixed(6));
  } else {
    params.delete('minLat');
    params.delete('maxLat');
    params.delete('minLng');
    params.delete('maxLng');
  }
  return params;
}

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  const query = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function buildOsmLinkUrl(lat: number, lng: number, zoom = DEFAULT_DETAIL_ZOOM): string {
  const latText = lat.toFixed(6);
  const lngText = lng.toFixed(6);
  return `https://www.openstreetmap.org/?mlat=${latText}&mlon=${lngText}#map=${zoom}/${latText}/${lngText}`;
}

export async function searchAddressWithNominatim(
  query: string,
  signal?: AbortSignal,
): Promise<NominatimSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('q', trimmed);
  url.searchParams.set('countrycodes', 'vn');
  url.searchParams.set('limit', '5');
  url.searchParams.set('accept-language', 'vi');

  const response = await fetch(url.toString(), {
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Không thể tra cứu địa chỉ lúc này. Bạn có thể kéo thả ghim trực tiếp trên bản đồ.');
  }

  const raw: unknown = await response.json();
  if (!Array.isArray(raw)) return [];

  const results: NominatimSearchResult[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue;
    const rec = item as Record<string, unknown>;
    const lat = Number(rec.lat);
    const lng = Number(rec.lon);
    const displayName = typeof rec.display_name === 'string' ? rec.display_name : '';
    if (!isValidCoordinatePair(lat, lng) || !displayName) continue;
    results.push({
      placeId: String(rec.place_id ?? `${lat},${lng}`),
      displayName,
      latitude: Math.round(lat * 1_000_000) / 1_000_000,
      longitude: Math.round(lng * 1_000_000) / 1_000_000,
    });
  }
  return results;
}

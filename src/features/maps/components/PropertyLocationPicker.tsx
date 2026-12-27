import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Search, Trash2 } from 'lucide-react';
import type L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';

import { Button } from '@/components/ui/Button';

import { createPinDivIcon } from '../utils/leafletIcons';
import {
  DEFAULT_HCMC_CENTER,
  DEFAULT_PICKER_ZOOM,
  isValidCoordinatePair,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  searchAddressWithNominatim,
  type NominatimSearchResult,
} from '../utils/mapHelpers';

interface PropertyLocationPickerProps {
  addressHint: string;
  latitude?: number | null;
  longitude?: number | null;
  onChange: (coords: { latitude: number | null; longitude: number | null }) => void;
}

function PickerMapEvents({
  position,
  onPick,
}: {
  position: [number, number] | null;
  onPick: (lat: number, lng: number) => void;
}) {
  const map = useMap();
  const prevRef = useRef<string>('');

  useEffect(() => {
    if (!position) return;
    const key = `${position[0].toFixed(5)},${position[1].toFixed(5)}`;
    if (prevRef.current === key) return;
    prevRef.current = key;
    map.setView(position, Math.max(map.getZoom(), DEFAULT_PICKER_ZOOM), { animate: true });
  }, [map, position]);

  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

export function PropertyLocationPicker({
  addressHint,
  latitude,
  longitude,
  onChange,
}: PropertyLocationPickerProps) {
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState<NominatimSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const markerRef = useRef<L.Marker | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const hasValidCoords = isValidCoordinatePair(latitude, longitude);
  const markerPos: [number, number] | null = hasValidCoords
    ? [latitude as number, longitude as number]
    : null;
  const pinIcon = useMemo(() => createPinDivIcon('Vị trí khu trọ'), []);

  const handlePick = (lat: number, lng: number) => {
    setSearchError('');
    onChange({ latitude: roundCoord(lat), longitude: roundCoord(lng) });
  };

  const handleSearch = async () => {
    const query = (searchText.trim() || addressHint.trim());
    if (!query) {
      setSearchError('Vui lòng nhập địa chỉ phía trên hoặc gõ từ khóa vị trí cần tìm.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    setSearchError('');
    setResults([]);
    try {
      const items = await searchAddressWithNominatim(query, controller.signal);
      if (items.length === 0) {
        setSearchError(
          'Không tìm thấy địa chỉ phù hợp trên OpenStreetMap. Bạn có thể nhấp hoặc kéo thả ghim trực tiếp trên bản đồ.',
        );
      } else {
        setResults(items);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setSearchError(
        err instanceof Error
          ? err.message
          : 'Không thể tra cứu địa chỉ lúc này. Bạn có thể kéo thả ghim trực tiếp trên bản đồ.',
      );
    } finally {
      if (abortRef.current === controller) {
        setIsSearching(false);
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleSearch();
              }
            }}
            placeholder={addressHint.trim() || 'Nhập địa chỉ hoặc địa điểm lân cận...'}
            aria-label="Tìm địa chỉ trên bản đồ"
            className="min-h-9 w-full rounded-sm border border-border-subtle bg-white px-3 text-xs text-text-primary focus-visible:outline-2 focus-visible:outline-brand-500"
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          isLoading={isSearching}
          onClick={() => {
            void handleSearch();
          }}
        >
          <Search className="mr-1.5 size-3.5 shrink-0" aria-hidden="true" />
          Tìm địa chỉ trên bản đồ
        </Button>
        {hasValidCoords && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setResults([]);
              onChange({ latitude: null, longitude: null });
            }}
          >
            <Trash2 className="mr-1 size-3.5 shrink-0" aria-hidden="true" />
            Xóa ghim
          </Button>
        )}
      </div>

      {searchError && (
        <p role="alert" className="text-[11px] font-medium text-warning-text">
          {searchError}
        </p>
      )}

      {results.length > 0 && (
        <ul className="max-h-40 divide-y divide-border-subtle overflow-y-auto rounded-sm border border-border-subtle bg-white">
          {results.map((item) => (
            <li key={item.placeId}>
              <button
                type="button"
                onClick={() => {
                  handlePick(item.latitude, item.longitude);
                  setResults([]);
                }}
                className="flex w-full cursor-pointer items-start gap-2 px-3 py-2 text-left text-xs text-text-primary transition hover:bg-brand-50"
              >
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-500" aria-hidden="true" />
                <span className="line-clamp-2">{item.displayName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative h-60 w-full overflow-hidden rounded-lg border border-border-subtle bg-[#e8eef5]">
        <MapContainer
          center={markerPos ?? (DEFAULT_HCMC_CENTER as [number, number])}
          zoom={hasValidCoords ? DEFAULT_PICKER_ZOOM : 12}
          className="z-0 size-full"
        >
          <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} maxZoom={19} />
          <PickerMapEvents position={markerPos} onPick={handlePick} />
          {markerPos && (
            <Marker
              ref={markerRef}
              position={markerPos}
              draggable
              icon={pinIcon}
              eventHandlers={{
                dragend: () => {
                  const latlng = markerRef.current?.getLatLng();
                  if (latlng) handlePick(latlng.lat, latlng.lng);
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      <p className="text-[11px] text-text-muted tabular-nums">
        {hasValidCoords
          ? `Đã ghim tọa độ: ${(latitude as number).toFixed(6)}, ${(longitude as number).toFixed(6)} — nhấp hoặc kéo thả ghim để tinh chỉnh.`
          : 'Nhấp trực tiếp lên bản đồ hoặc bấm "Tìm địa chỉ trên bản đồ" để ghim vị trí khu trọ (không bắt buộc).'}
      </p>
    </div>
  );
}

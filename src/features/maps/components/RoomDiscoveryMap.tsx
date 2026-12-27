import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LocateFixed, Minus, Plus, Search, X } from 'lucide-react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import Supercluster from 'supercluster';

import { SafeImage } from '@/components/ui/SafeImage';
import { useToast } from '@/components/ui/ToastProvider';
import { FALLBACK_ROOM_IMAGE } from '@/features/rooms/utils/discoveryMappers';
import { ROUTES } from '@/routes/paths';

import { createClusterBubbleIcon, createPricePillIcon } from '../utils/leafletIcons';
import {
  DEFAULT_DISCOVERY_ZOOM,
  DEFAULT_HCMC_CENTER,
  formatCompactVndPrice,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  type MapBoundsBox,
  type PropertyMapPoint,
} from '../utils/mapHelpers';

interface PointProperties {
  propertyId: string;
  vacantCount: number;
}

interface ClusterProperties {
  vacantCount: number;
}

interface RoomDiscoveryMapProps {
  points: PropertyMapPoint[];
  highlightedPropertyId?: string | null;
  activeBbox?: MapBoundsBox;
  onSearchArea: (bbox: MapBoundsBox) => void;
  onClearArea: () => void;
  onSelectProperty?: (property: PropertyMapPoint) => void;
  className?: string;
}

interface ViewportControllerProps {
  points: PropertyMapPoint[];
  activeBbox?: MapBoundsBox;
  onViewportChange: (bbox: MapBoundsBox, zoom: number, userMoved: boolean) => void;
  onMapReady: (map: L.Map) => void;
}

function ViewportController({
  points,
  activeBbox,
  onViewportChange,
  onMapReady,
}: ViewportControllerProps) {
  const map = useMap();
  const hasFittedRef = useRef(false);
  const programmaticMoveRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [mapSizeReady, setMapSizeReady] = useState(() => {
    const s = map.getSize();
    return s.x > 0 && s.y > 0;
  });

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  useEffect(() => {
    const container = map.getContainer();
    const checkSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        map.invalidateSize({ animate: false });
        setMapSizeReady(true);
      }
    };
    if (typeof ResizeObserver === 'undefined') {
      checkSize();
      return undefined;
    }
    const observer = new ResizeObserver(checkSize);
    observer.observe(container);
    return () => {
      observer.disconnect();
    };
  }, [map]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mapSizeReady || hasFittedRef.current) return;
    if (!activeBbox && points.length === 0) return;

    hasFittedRef.current = true;
    programmaticMoveRef.current = true;
    if (activeBbox) {
      const bounds = L.latLngBounds(
        [activeBbox.minLat, activeBbox.minLng],
        [activeBbox.maxLat, activeBbox.maxLng],
      );
      map.fitBounds(bounds, { padding: [16, 16], maxZoom: 16, animate: false });
    } else if (points.length === 1) {
      map.setView([points[0].latitude, points[0].longitude], 15, { animate: false });
    } else {
      const bounds = L.latLngBounds(
        points.map((p) => [p.latitude, p.longitude] as [number, number]),
      );
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15, animate: false });
    }
    const b = map.getBounds();
    onViewportChange(
      {
        minLat: b.getSouth(),
        maxLat: b.getNorth(),
        minLng: b.getWest(),
        maxLng: b.getEast(),
      },
      map.getZoom(),
      false,
    );
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      programmaticMoveRef.current = false;
      timerRef.current = null;
    }, 120);
  }, [activeBbox, map, mapSizeReady, onViewportChange, points]);

  useMapEvents({
    dragstart() {
      hasFittedRef.current = true;
    },
    moveend() {
      const b = map.getBounds();
      onViewportChange(
        {
          minLat: b.getSouth(),
          maxLat: b.getNorth(),
          minLng: b.getWest(),
          maxLng: b.getEast(),
        },
        map.getZoom(),
        !programmaticMoveRef.current,
      );
    },
    zoomend() {
      const b = map.getBounds();
      onViewportChange(
        {
          minLat: b.getSouth(),
          maxLat: b.getNorth(),
          minLng: b.getWest(),
          maxLng: b.getEast(),
        },
        map.getZoom(),
        !programmaticMoveRef.current,
      );
    },
  });

  return null;
}

export function RoomDiscoveryMap({
  points,
  highlightedPropertyId = null,
  activeBbox,
  onSearchArea,
  onClearArea,
  onSelectProperty,
  className = '',
}: RoomDiscoveryMapProps) {
  const toast = useToast();
  const mapRef = useRef<L.Map | null>(null);
  const [bbox, setBbox] = useState<MapBoundsBox | null>(activeBbox ?? null);
  const [zoom, setZoom] = useState<number>(DEFAULT_DISCOVERY_ZOOM);
  const [isDirty, setIsDirty] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const handleMapReady = useCallback((map: L.Map) => {
    mapRef.current = map;
    const b = map.getBounds();
    setBbox({
      minLat: b.getSouth(),
      maxLat: b.getNorth(),
      minLng: b.getWest(),
      maxLng: b.getEast(),
    });
    setZoom(map.getZoom());
  }, []);

  const handleViewportChange = useCallback(
    (nextBbox: MapBoundsBox, nextZoom: number, userMoved: boolean) => {
      setBbox(nextBbox);
      setZoom(nextZoom);
      if (userMoved) {
        setIsDirty(true);
      }
    },
    [],
  );

  const pointsById = useMemo(() => {
    const map = new Map<string, PropertyMapPoint>();
    for (const point of points) {
      map.set(point.propertyId, point);
    }
    return map;
  }, [points]);

  const clusterIndex = useMemo(() => {
    const sc = new Supercluster<PointProperties, ClusterProperties>({
      radius: 56,
      maxZoom: 16,
      map: (props) => ({ vacantCount: props.vacantCount }),
      reduce: (acc, props) => {
        acc.vacantCount += props.vacantCount;
      },
    });
    sc.load(
      points.map((point) => ({
        type: 'Feature',
        properties: {
          propertyId: point.propertyId,
          vacantCount: point.vacantCount,
        },
        geometry: {
          type: 'Point',
          coordinates: [point.longitude, point.latitude],
        },
      })),
    );
    return sc;
  }, [points]);

  const clusters = useMemo(() => {
    const boundsTuple: [number, number, number, number] = bbox
      ? [bbox.minLng, bbox.minLat, bbox.maxLng, bbox.maxLat]
      : [106.3, 10.5, 107.1, 11.1];
    return clusterIndex.getClusters(boundsTuple, Math.round(zoom));
  }, [bbox, clusterIndex, zoom]);

  const handleSearchThisArea = () => {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    const nextBox: MapBoundsBox = {
      minLat: Math.max(-90, b.getSouth()),
      maxLat: Math.min(90, b.getNorth()),
      minLng: Math.max(-180, b.getWest()),
      maxLng: Math.min(180, b.getEast()),
    };
    setIsDirty(false);
    onSearchArea(nextBox);
  };

  const handleClearArea = () => {
    setIsDirty(false);
    onClearArea();
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error('Trình duyệt không hỗ trợ định vị GPS.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        mapRef.current?.flyTo([lat, lng], 14, { duration: 0.6 });
      },
      () => {
        setIsLocating(false);
        toast.error('Không thể lấy vị trí hiện tại. Vui lòng cấp quyền định vị cho trình duyệt.');
      },
      { timeout: 8000 },
    );
  };

  return (
    <div
      className={`relative isolate z-0 h-[460px] w-full overflow-hidden rounded-xl border border-zinc-200 bg-[#e8eef5] lg:h-[calc(100vh-140px)] lg:min-h-[520px] ${className}`}
    >
      <MapContainer
        center={DEFAULT_HCMC_CENTER as [number, number]}
        zoom={DEFAULT_DISCOVERY_ZOOM}
        zoomControl={false}
        className="z-0 size-full"
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} maxZoom={19} />
        <ViewportController
          points={points}
          activeBbox={activeBbox}
          onViewportChange={handleViewportChange}
          onMapReady={handleMapReady}
        />

        {clusters.map((feature) => {
          const [lng, lat] = feature.geometry.coordinates;
          const props = feature.properties as unknown as Record<string, unknown>;
          const isCluster = Boolean(props.cluster);

          if (isCluster) {
            const clusterId = Number(props.cluster_id);
            const roomCount = Number(props.vacantCount ?? props.point_count ?? 0);
            return (
              <Marker
                key={`cluster-${clusterId}`}
                position={[lat, lng]}
                icon={createClusterBubbleIcon(roomCount)}
                eventHandlers={{
                  click: () => {
                    const expansionZoom = Math.min(
                      clusterIndex.getClusterExpansionZoom(clusterId),
                      17,
                    );
                    mapRef.current?.flyTo([lat, lng], expansionZoom, { duration: 0.45 });
                  },
                }}
              />
            );
          }

          const propertyId = String(props.propertyId);
          const property = pointsById.get(propertyId);
          if (!property) return null;
          const isHighlighted = highlightedPropertyId === propertyId;
          const detailUrl = ROUTES.ROOM_DETAIL.replace(
            ':id',
            encodeURIComponent(property.firstRoomId),
          );

          return (
            <Marker
              key={property.propertyId}
              position={[property.latitude, property.longitude]}
              zIndexOffset={isHighlighted ? 500 : 100}
              icon={createPricePillIcon(formatCompactVndPrice(property.minRent), isHighlighted)}
            >
              <Popup
                className="rentmate-map-popup"
                maxWidth={260}
                minWidth={230}
                autoPanPaddingTopLeft={[16, 60]}
              >
                <div className="space-y-2">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-zinc-100">
                    <SafeImage
                      src={property.coverImageUrl || FALLBACK_ROOM_IMAGE}
                      alt={property.propertyName}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-ink">{property.propertyName}</p>
                    <p className="line-clamp-2 text-xs text-muted">{property.address}</p>
                    <p className="pt-1 text-xs font-semibold text-brand tabular-nums">
                      Từ {formatCompactVndPrice(property.minRent)}/tháng · {property.vacantCount}{' '}
                      phòng trống
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={detailUrl}
                      className="rentmate-map-cta inline-flex min-h-8 flex-1 items-center justify-center rounded-md bg-brand px-2.5 text-xs font-semibold text-white transition hover:bg-[#14229c]"
                    >
                      Xem phòng
                    </Link>
                    {onSelectProperty && (
                      <button
                        type="button"
                        onClick={() => onSelectProperty(property)}
                        className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-ink transition hover:border-brand/40"
                      >
                        Lọc khu
                      </button>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Top-left: search current map bounds */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        {(isDirty || !activeBbox) && (
          <button
            type="button"
            onClick={handleSearchThisArea}
            className="pointer-events-auto inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-ink shadow-soft-md transition hover:border-brand/50 hover:text-brand"
          >
            <Search className="size-3.5" aria-hidden="true" />
            Tìm trong khu vực này
          </button>
        )}
        {activeBbox && (
          <button
            type="button"
            onClick={handleClearArea}
            className="pointer-events-auto inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand shadow-soft-sm transition hover:bg-brand-100"
          >
            <X className="size-3.5" aria-hidden="true" />
            Bỏ lọc vùng bản đồ
          </button>
        )}
      </div>

      {/* Bottom-right: zoom & GPS controls */}
      <div className="absolute right-3 bottom-7 z-10 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          title="Vị trí của tôi"
          aria-label="Di chuyển tới vị trí của tôi"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-ink shadow-soft-sm transition hover:border-brand/40 hover:text-brand disabled:opacity-60"
        >
          <LocateFixed className="size-4" aria-hidden="true" />
        </button>
        <div className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-soft-sm">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            title="Phóng to"
            aria-label="Phóng to bản đồ"
            className="inline-flex size-9 cursor-pointer items-center justify-center border-b border-zinc-200 text-ink transition hover:bg-zinc-50"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            title="Thu nhỏ"
            aria-label="Thu nhỏ bản đồ"
            className="inline-flex size-9 cursor-pointer items-center justify-center text-ink transition hover:bg-zinc-50"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {points.length === 0 && (
        <div className="pointer-events-none absolute inset-x-4 bottom-12 z-10 flex justify-center">
          <p className="rounded-lg border border-zinc-200 bg-white/95 px-3.5 py-2 text-xs font-medium text-muted shadow-soft-sm">
            Không có khu trọ có tọa độ trong bộ lọc hiện tại.
          </p>
        </div>
      )}
    </div>
  );
}

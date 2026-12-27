import { ExternalLink, Navigation } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

import { createPinDivIcon } from '../utils/leafletIcons';
import {
  buildGoogleMapsDirectionsUrl,
  buildOsmLinkUrl,
  DEFAULT_DETAIL_ZOOM,
  isValidCoordinatePair,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
} from '../utils/mapHelpers';

interface PropertyMiniMapProps {
  propertyName: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
}

export function PropertyMiniMap({
  propertyName,
  address,
  latitude,
  longitude,
}: PropertyMiniMapProps) {
  if (!isValidCoordinatePair(latitude, longitude)) {
    return null;
  }

  const lat = latitude as number;
  const lng = longitude as number;
  const directionsUrl = buildGoogleMapsDirectionsUrl(lat, lng);
  const osmUrl = buildOsmLinkUrl(lat, lng, DEFAULT_DETAIL_ZOOM);

  return (
    <div className="mt-4 space-y-2.5">
      <div className="relative isolate z-0 h-60 w-full overflow-hidden rounded-xl border border-line bg-[#e8eef5]">
        <MapContainer
          key={`${lat},${lng}`}
          center={[lat, lng]}
          zoom={DEFAULT_DETAIL_ZOOM}
          scrollWheelZoom={false}
          className="z-0 size-full"
        >
          <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} maxZoom={19} />
          <Marker position={[lat, lng]} icon={createPinDivIcon(propertyName)}>
            <Popup>
              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-ink">{propertyName}</p>
                <p className="text-muted">{address}</p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-soft tabular-nums">
          Tọa độ: {lat.toFixed(6)}, {lng.toFixed(6)}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 font-semibold text-white transition hover:bg-[#14229c]"
          >
            <Navigation className="size-3.5" aria-hidden="true" />
            Chỉ đường
          </a>
          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3 py-1.5 font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            OpenStreetMap
          </a>
        </div>
      </div>
    </div>
  );
}

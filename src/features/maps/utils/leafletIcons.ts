import L from 'leaflet';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Pure CSS SVG pin marker so Vite never breaks Leaflet's default PNG icon asset URLs.
 */
export function createPinDivIcon(label = ''): L.DivIcon {
  const safeAria = escapeHtmlAttr(label);
  return L.divIcon({
    className: 'rentmate-map-pin-wrapper',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -36],
    html: `<span class="rentmate-map-pin" role="img" aria-label="${safeAria}">
      <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 1C8.163 1 1 8.163 1 17C1 28.5 17 41 17 41C17 41 33 28.5 33 17C33 8.163 25.837 1 17 1Z" fill="#1b2ec2" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="17" cy="17" r="6" fill="#FFFFFF"/>
      </svg>
    </span>`,
  });
}

export function createPricePillIcon(priceLabel: string, active: boolean): L.DivIcon {
  const safeText = escapeHtmlAttr(priceLabel);
  return L.divIcon({
    className: 'rentmate-map-pill-wrapper',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -18],
    html: `<span class="rentmate-map-pill${active ? ' rentmate-map-pill--active' : ''}">${safeText}</span>`,
  });
}

export function createClusterBubbleIcon(roomCount: number): L.DivIcon {
  const safeCount = Number.isFinite(roomCount) ? Math.max(0, Math.round(roomCount)) : 0;
  return L.divIcon({
    className: 'rentmate-map-cluster-wrapper',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<span class="rentmate-map-cluster">${safeCount}</span>`,
  });
}

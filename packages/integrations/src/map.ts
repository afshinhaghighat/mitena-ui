import type { Map as LeafletMap, Marker } from "leaflet";

export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
  /** Extra line in the popup. */
  description?: string;
}

export interface MapOptions {
  center: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  /** Tile URL template. Defaults to OpenStreetMap; use your own provider in production. */
  tiles?: string;
  attribution?: string;
  /** Scroll-wheel zoom only after the map is focused or clicked, so the page keeps scrolling. Default true. */
  scrollGuard?: boolean;
}

export interface MountedMap {
  map: LeafletMap;
  markers: Marker[];
  /** Pans to a marker and opens its popup. */
  focusMarker(index: number): void;
  destroy(): void;
}

const OSM = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Leaflet map with Mitena UI markers, popups and controls. Markers are
 * keyboard reachable and labelled; Leaflet is loaded on demand. Remember to
 * import "leaflet/dist/leaflet.css" (or load it from a CDN) once.
 */
export async function mountMap(el: HTMLElement, options: MapOptions): Promise<MountedMap> {
  const L = (await import("leaflet")).default;
  const { center, zoom = 12, markers = [], tiles = OSM, attribution = OSM_ATTRIBUTION, scrollGuard = true } = options;
  const map = L.map(el, { center, zoom, scrollWheelZoom: !scrollGuard, zoomControl: true, attributionControl: true });
  L.tileLayer(tiles, { attribution, maxZoom: 19 }).addTo(map);
  const icon = L.divIcon({ className: "mi-map-marker", html: '<span data-part="pin"></span>', iconSize: [28, 36], iconAnchor: [14, 34], popupAnchor: [0, -30] });
  const placed = markers.map((m) =>
    L.marker([m.lat, m.lng], { icon, title: m.label, alt: m.label, keyboard: true, riseOnHover: true })
      .bindPopup(`<strong>${escapeHtml(m.label)}</strong>${m.description ? `<br><span>${escapeHtml(m.description)}</span>` : ""}`, { className: "mi-map-popup", closeButton: true })
      .addTo(map),
  );
  if (placed.length > 1) map.fitBounds(L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number])), { padding: [32, 32], maxZoom: zoom });
  const enableWheel = () => map.scrollWheelZoom.enable();
  const disableWheel = () => map.scrollWheelZoom.disable();
  if (scrollGuard) {
    el.addEventListener("focus", enableWheel);
    el.addEventListener("click", enableWheel);
    el.addEventListener("mouseleave", disableWheel);
    el.addEventListener("blur", disableWheel);
  }
  return {
    map,
    markers: placed,
    focusMarker(index) {
      const m = placed[index];
      if (!m) return;
      map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 14), { duration: 0.6 });
      m.openPopup();
    },
    destroy() {
      el.removeEventListener("focus", enableWheel);
      el.removeEventListener("click", enableWheel);
      el.removeEventListener("mouseleave", disableWheel);
      el.removeEventListener("blur", disableWheel);
      map.remove();
    },
  };
}

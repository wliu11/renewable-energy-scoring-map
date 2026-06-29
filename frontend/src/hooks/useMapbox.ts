import { useEffect, useRef, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import type { Coordinates, MapConfig } from "@/types";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? "";

const DEFAULT_CONFIG: MapConfig = {
  center: [-98.5795, 39.8283], // geographic center of the contiguous US
  zoom: 4,
  style: "mapbox://styles/mapbox/dark-v11",
};

interface UseMapboxOptions {
  onLocationSelect: (coords: Coordinates) => void;
}

interface UseMapboxReturn {
  containerRef: React.RefObject<HTMLDivElement>;
  setMarker: (coords: Coordinates) => void;
}

/**
 * Encapsulates all Mapbox GL JS lifecycle management:
 * - Initializes and tears down the map instance
 * - Handles click events and translates them to app-level coordinates
 * - Manages a single "selected location" marker
 */
export function useMapbox({ onLocationSelect }: UseMapboxOptions): UseMapboxReturn {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  // ── Initialize map ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: DEFAULT_CONFIG.style,
      center: DEFAULT_CONFIG.center,
      zoom: DEFAULT_CONFIG.zoom,
      attributionControl: false,
    });

    map.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      "bottom-left"
    );
    map.addControl(new mapboxgl.NavigationControl(), "bottom-right");

    map.on("click", (e) => {
      onLocationSelect({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    });

    // Improve cursor UX — show pointer to hint the map is clickable
    map.on("load", () => {
      map.getCanvas().style.cursor = "crosshair";
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Place / move marker ─────────────────────────────────────────────────
  const setMarker = useCallback((coords: Coordinates) => {
    const map = mapRef.current;
    if (!map) return;

    // Create a custom marker element
    if (!markerRef.current) {
      const el = document.createElement("div");
      el.className = "energy-marker";
      el.innerHTML = `
        <div class="marker-ring"></div>
        <div class="marker-dot"></div>
      `;

      markerRef.current = new mapboxgl.Marker({ element: el, anchor: "center" })
        .setLngLat([coords.lng, coords.lat])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([coords.lng, coords.lat]);
    }

    // Smoothly pan to the selected location
    map.flyTo({
      center: [coords.lng, coords.lat],
      zoom: Math.max(map.getZoom(), 6),
      speed: 1.4,
      curve: 1.2,
    });
  }, []);

  return { containerRef, setMarker };
}

import { useEffect } from "react";
import { useMapbox } from "@/hooks/useMapbox";
import type { Coordinates } from "@/types";

interface MapViewProps {
  onLocationSelect: (coords: Coordinates) => void;
  selectedCoords: Coordinates | null;
}

/**
 * Full-bleed Mapbox map container.
 * Delegates all GL JS logic to the useMapbox hook so this
 * component stays purely declarative.
 */
export function MapView({ onLocationSelect, selectedCoords }: MapViewProps) {
  const { containerRef, setMarker } = useMapbox({ onLocationSelect });

  // Sync external selectedCoords changes (e.g. programmatic selection) to the marker
  useEffect(() => {
    if (selectedCoords) setMarker(selectedCoords);
  }, [selectedCoords, setMarker]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Crosshair hint — fades once a location is chosen */}
      {!selectedCoords && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-fade-in">
          <div className="bg-surface-panel/80 backdrop-blur-sm border border-surface-border rounded-lg px-4 py-2.5">
            <p className="text-accent-muted text-sm font-mono tracking-wide">
              click anywhere to analyze
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

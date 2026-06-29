import { useState, useCallback } from "react";
import { MapView } from "@/components/MapView";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { useAnalysis } from "@/hooks/useAnalysis";
import type { Coordinates } from "@/types";

export default function App() {
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
  const { state, analyze } = useAnalysis();

  const handleLocationSelect = useCallback(
    (coords: Coordinates) => {
      setSelectedCoords(coords);
      analyze(coords);
    },
    [analyze]
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-surface font-sans">
      {/* Map fills the remaining space */}
      <main className="flex-1 relative">
        <MapView
          onLocationSelect={handleLocationSelect}
          selectedCoords={selectedCoords}
        />
      </main>

      {/* Fixed-width side panel */}
      <AnalysisPanel state={state} selectedCoords={selectedCoords} />
    </div>
  );
}

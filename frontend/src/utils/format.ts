import type { Coordinates, EnergySource } from "@/types";

/** Format decimal degrees to a readable DMS-style string */
export function formatCoords(coords: Coordinates): string {
  const lat = Math.abs(coords.lat).toFixed(4);
  const lng = Math.abs(coords.lng).toFixed(4);
  const latDir = coords.lat >= 0 ? "N" : "S";
  const lngDir = coords.lng >= 0 ? "E" : "W";
  return `${lat}° ${latDir},  ${lng}° ${lngDir}`;
}

/** Map an energy score (0–10) to a Tailwind color class */
export function scoreToColorClass(score: number): string {
  if (score >= 7.5) return "text-accent-green";
  if (score >= 5) return "text-solar";
  if (score >= 2.5) return "text-accent-muted";
  return "text-accent-red";
}

/** Width percentage for score bar (score is 0–10) */
export function scoreToPercent(score: number): number {
  return Math.min(Math.max((score / 10) * 100, 0), 100);
}

/** Human-readable label for each energy source recommendation */
export const SOURCE_LABELS: Record<EnergySource, string> = {
  Solar: "Solar Power",
  Wind: "Wind Power",
  Mixed: "Mixed Renewable",
  Neither: "Low Potential",
};

/** Icon character for each energy source */
export const SOURCE_ICONS: Record<EnergySource, string> = {
  Solar: "☀",
  Wind: "⟁",
  Mixed: "⚡",
  Neither: "—",
};

/** Format an ISO timestamp to local time */
export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

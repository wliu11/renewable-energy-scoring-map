// ─── Coordinates ────────────────────────────────────────────────────────────

export interface Coordinates {
  lat: number;
  lng: number;
}

// ─── API Response ────────────────────────────────────────────────────────────

export type EnergySource = "Solar" | "Wind" | "Mixed" | "Neither";

export interface AnalysisResult {
  solarScore: number;    // 0–10
  windScore: number;     // 0–10
  recommendation: EnergySource;
  location: string;
  coordinates: Coordinates;
  analyzedAt: string;    // ISO timestamp
}

// ─── API Layer ───────────────────────────────────────────────────────────────

export interface ApiError {
  detail: string;
  status: number;
}

export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: ApiError };

// ─── Map ─────────────────────────────────────────────────────────────────────

export interface MapConfig {
  center: [number, number]; // [lng, lat]
  zoom: number;
  style: string;
}

export interface MarkerData {
  coordinates: Coordinates;
  label?: string;
}

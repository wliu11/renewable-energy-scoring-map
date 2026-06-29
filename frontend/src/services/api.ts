import type { AnalysisResult, ApiError, Coordinates } from "@/types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.detail ?? detail;
    } catch {
      // ignore parse errors
    }
    const err: ApiError = { detail, status: res.status };
    throw err;
  }
  return res.json() as Promise<T>;
}

// ─── Endpoints ───────────────────────────────────────────────────────────────

/**
 * Analyze a geographic location for renewable energy potential.
 * Maps to: GET /analyze?lat={lat}&lng={lng}
 */
export async function analyzeLocation(
  coords: Coordinates
): Promise<AnalysisResult> {
  const params = new URLSearchParams({
    lat: coords.lat.toString(),
    lng: coords.lng.toString(),
  });

  const res = await fetch(`${BASE_URL}/analyze?${params.toString()}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  return handleResponse<AnalysisResult>(res);
}

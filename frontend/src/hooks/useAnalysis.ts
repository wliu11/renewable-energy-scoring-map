import { useState, useCallback } from "react";
import { analyzeLocation } from "@/services/api";
import type { AnalysisResult, ApiError, AsyncState, Coordinates } from "@/types";

type AnalysisState = AsyncState<AnalysisResult>;

interface UseAnalysisReturn {
  state: AnalysisState;
  analyze: (coords: Coordinates) => Promise<void>;
  reset: () => void;
}

/**
 * Manages the lifecycle of a location analysis request:
 * idle → loading → success | error
 */
export function useAnalysis(): UseAnalysisReturn {
  const [state, setState] = useState<AnalysisState>({ status: "idle" });

  const analyze = useCallback(async (coords: Coordinates) => {
    setState({ status: "loading" });
    try {
      const data = await analyzeLocation(coords);
      setState({ status: "success", data });
    } catch (err) {
      const apiError = err as ApiError;
      setState({
        status: "error",
        error: {
          detail: apiError.detail ?? "An unexpected error occurred.",
          status: apiError.status ?? 0,
        },
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle" });
  }, []);

  return { state, analyze, reset };
}

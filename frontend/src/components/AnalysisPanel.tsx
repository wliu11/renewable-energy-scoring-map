import type { AnalysisResult, AsyncState, Coordinates } from "@/types";
import {
  formatCoords,
  formatTimestamp,
  SOURCE_LABELS,
  SOURCE_ICONS,
} from "@/utils/format";
import { ScoreBar } from "./ScoreBar";

type PanelState = AsyncState<AnalysisResult> & { selectedCoords?: Coordinates | null };

interface AnalysisPanelProps {
  state: PanelState;
  selectedCoords: Coordinates | null;
}

// ─── Sub-views ───────────────────────────────────────────────────────────────

function IdleView() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6 gap-4 animate-fade-in">
      <div className="w-14 h-14 rounded-full bg-surface-card border border-surface-border flex items-center justify-center text-2xl">
        🗺
      </div>
      <div>
        <p className="text-white/90 font-medium text-sm">Select a location</p>
        <p className="text-accent-muted text-xs mt-1 leading-relaxed">
          Click anywhere on the map to run a renewable energy analysis for that site.
        </p>
      </div>
    </div>
  );
}

function LoadingView({ coords }: { coords: Coordinates | null }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6 gap-4 animate-fade-in">
      <div className="w-14 h-14 rounded-full bg-surface-card border border-surface-border flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-solar/40 border-t-solar rounded-full animate-spin" />
      </div>
      <div>
        <p className="text-white/90 font-medium text-sm">Analyzing site…</p>
        {coords && (
          <p className="text-accent-muted text-xs mt-1 font-mono">
            {formatCoords(coords)}
          </p>
        )}
      </div>
    </div>
  );
}

function ErrorView({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6 gap-4 animate-fade-in">
      <div className="w-14 h-14 rounded-full bg-accent-red/10 border border-accent-red/30 flex items-center justify-center text-2xl">
        ⚠
      </div>
      <div>
        <p className="text-accent-red font-medium text-sm">Analysis failed</p>
        <p className="text-accent-muted text-xs mt-1 leading-relaxed max-w-[200px]">
          {message}
        </p>
      </div>
    </div>
  );
}

function ResultView({ data }: { data: AnalysisResult }) {
  const isPrimary = data.recommendation === "Solar" || data.recommendation === "Wind";

  const recommendationBg =
    data.recommendation === "Solar"
      ? "bg-solar/10 border-solar/30 text-solar"
      : data.recommendation === "Wind"
      ? "bg-wind/10 border-wind/30 text-wind"
      : data.recommendation === "Mixed"
      ? "bg-accent-green/10 border-accent-green/30 text-accent-green"
      : "bg-surface-card border-surface-border text-accent-muted";

  return (
    <div className="flex flex-col h-full animate-slide-in overflow-y-auto">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-surface-border">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-mono text-accent-muted uppercase tracking-widest mb-1">
              Analysis Result
            </p>
            <h2 className="text-white font-semibold text-sm truncate">
              {data.location}
            </h2>
            <p className="text-accent-muted text-xs font-mono mt-0.5">
              {formatCoords(data.coordinates)}
            </p>
          </div>
        </div>
      </div>

      {/* Recommendation badge */}
      <div className="px-5 py-4 border-b border-surface-border">
        <p className="text-xs font-mono text-accent-muted uppercase tracking-widest mb-2">
          Recommended
        </p>
        <div
          className={`inline-flex items-center gap-2 border rounded-md px-3 py-1.5 text-sm font-medium ${recommendationBg}`}
        >
          <span className="text-base leading-none">
            {SOURCE_ICONS[data.recommendation]}
          </span>
          <span>{SOURCE_LABELS[data.recommendation]}</span>
        </div>
        {!isPrimary && (
          <p className="text-accent-muted text-xs mt-2 leading-relaxed">
            This site shows low or mixed potential. Further evaluation is recommended.
          </p>
        )}
      </div>

      {/* Scores */}
      <div className="px-5 py-4 border-b border-surface-border space-y-4">
        <p className="text-xs font-mono text-accent-muted uppercase tracking-widest">
          Energy Scores
        </p>
        <ScoreBar label="Solar" score={data.solarScore} accentClass="bg-solar" />
        <ScoreBar label="Wind" score={data.windScore} accentClass="bg-wind" />
      </div>

      {/* Raw data (dev-friendly) */}
      <div className="px-5 py-4 mt-auto">
        <p className="text-xs font-mono text-accent-muted uppercase tracking-widest mb-2">
          Raw Data
        </p>
        <pre className="text-xs font-mono text-accent-muted bg-surface/60 border border-surface-border rounded-md p-3 overflow-x-auto">
          {JSON.stringify(
            {
              lat: data.coordinates.lat.toFixed(6),
              lng: data.coordinates.lng.toFixed(6),
              solar: data.solarScore,
              wind: data.windScore,
              rec: data.recommendation,
            },
            null,
            2
          )}
        </pre>
        <p className="text-accent-muted/50 text-xs font-mono mt-2">
          analyzed at {formatTimestamp(data.analyzedAt)}
        </p>
      </div>
    </div>
  );
}

// ─── Panel shell ─────────────────────────────────────────────────────────────

export function AnalysisPanel({ state, selectedCoords }: AnalysisPanelProps) {
  return (
    <aside className="w-80 shrink-0 bg-surface-panel border-l border-surface-border flex flex-col h-full">
      {/* Panel header */}
      <div className="px-5 py-4 border-b border-surface-border">
        <div className="flex items-center gap-2">
          <span className="text-base">⚡</span>
          <span className="text-white font-semibold text-sm tracking-tight">
            EnergyMap
          </span>
          <span className="ml-auto text-xs font-mono text-accent-muted/60 bg-surface-card border border-surface-border rounded px-1.5 py-0.5">
            MVP
          </span>
        </div>
        <p className="text-accent-muted text-xs mt-1">
          Renewable site analysis
        </p>
      </div>

      {/* Dynamic content */}
      <div className="flex-1 min-h-0">
        {state.status === "idle" && <IdleView />}
        {state.status === "loading" && <LoadingView coords={selectedCoords} />}
        {state.status === "error" && <ErrorView message={state.error.detail} />}
        {state.status === "success" && <ResultView data={state.data} />}
      </div>
    </aside>
  );
}

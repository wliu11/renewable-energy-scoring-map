import { scoreToPercent, scoreToColorClass } from "@/utils/format";

interface ScoreBarProps {
  label: string;
  score: number;
  accentClass: string;   // e.g. "bg-solar" or "bg-wind"
}

export function ScoreBar({ label, score, accentClass }: ScoreBarProps) {
  const percent = scoreToPercent(score);
  const textClass = scoreToColorClass(score);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-accent-muted uppercase tracking-widest">
          {label}
        </span>
        <span className={`text-sm font-mono font-medium ${textClass}`}>
          {score.toFixed(1)}
          <span className="text-accent-muted text-xs">/10</span>
        </span>
      </div>

      {/* Track */}
      <div className="h-1.5 w-full bg-surface-border rounded-full overflow-hidden">
        {/* Fill */}
        <div
          className={`h-full ${accentClass} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

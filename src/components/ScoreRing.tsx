import type { ComplianceClass } from '../types';
import { complianceTone } from './Badges';
import { formatPct } from '../lib/scoring';

export function ScoreRing({ pct, cls, size = 168 }: { pct: number | null; cls: ComplianceClass; size?: number }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const value = pct ?? 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F0F0EC" strokeWidth={stroke} />
        {pct !== null && (
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke={complianceTone[cls].ring} strokeWidth={stroke}
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)}
            style={{ transition: 'stroke-dashoffset 600ms ease' }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {pct === null ? (
          <span className="px-6 text-sm font-semibold text-ink-mute">Not yet rated</span>
        ) : (
          <>
            <span className="text-3xl font-extrabold tabular-nums text-ink">{formatPct(pct)}</span>
            <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-mute">compliance</span>
          </>
        )}
      </div>
    </div>
  );
}

export function MetricBar({ label, value }: { label: string; value: number | null }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="font-semibold tabular-nums">{value === null ? '—' : `${Math.round(value)}%`}</span>
      </div>
      <div className="h-2 rounded-full bg-canvas">
        <div className="h-2 rounded-full bg-ink/80" style={{ width: `${value ?? 0}%`, transition: 'width 500ms ease' }} />
      </div>
    </div>
  );
}

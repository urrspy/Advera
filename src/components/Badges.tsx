import type { ComplianceClass, ExperienceCategory } from '../types';
import { formatPct } from '../lib/scoring';

export const complianceTone: Record<ComplianceClass, { text: string; bg: string; bar: string; ring: string }> = {
  Excellent: { text: 'text-teal', bg: 'bg-teal-light', bar: 'bg-teal', ring: '#00555F' },
  Reliable: { text: 'text-teal', bg: 'bg-teal-light', bar: 'bg-teal/70', ring: '#3A7D85' },
  'Moderate risk': { text: 'text-rose-dark', bg: 'bg-blush', bar: 'bg-rose', ring: '#F0839C' },
  'High risk': { text: 'text-danger', bg: 'bg-danger-light', bar: 'bg-danger', ring: '#CD505F' },
  'Not yet rated': { text: 'text-ink-mute', bg: 'bg-canvas', bar: 'bg-line', ring: '#E4E9EA' },
};

export function ComplianceBadge({ cls }: { cls: ComplianceClass }) {
  const t = complianceTone[cls];
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${t.bg} ${t.text}`}>{cls}</span>;
}

/** Compact compliance value with bar, used in tables. */
export function ComplianceCell({ pct, cls, videos }: { pct: number | null; cls: ComplianceClass; videos: number }) {
  const t = complianceTone[cls];
  if (pct === null) return <span className="text-sm text-ink-mute">Not yet rated</span>;
  return (
    <div className="min-w-[130px]">
      <div className="flex items-baseline gap-2">
        <span className={`text-sm font-bold tabular-nums ${t.text}`}>{formatPct(pct)}</span>
        <span className="text-xs text-ink-mute">{videos} videos</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full rounded-full bg-canvas">
        <div className={`h-1.5 rounded-full ${t.bar}`} style={{ width: `${Math.max(2, pct)}%` }} />
      </div>
    </div>
  );
}

const expLevel: Record<ExperienceCategory, number> = { Beginner: 1, Emerging: 2, Experienced: 3, Professional: 4, Expert: 5 };

export function ExperienceBadge({ exp }: { exp: ExperienceCategory }) {
  const n = expLevel[exp];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft" title={`${exp} — based on recorded sponsored videos`}>
      <span className="flex items-end gap-[2px]" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`w-[3px] rounded-sm ${i <= n ? 'bg-teal' : 'bg-line'}`} style={{ height: 4 + i * 2 }} />
        ))}
      </span>
      {exp}
    </span>
  );
}

export function PlatformTag({ platform }: { platform: string }) {
  return <span className="inline-flex items-center rounded-md border border-line px-1.5 py-0.5 text-xs font-medium text-ink-soft">{platform}</span>;
}

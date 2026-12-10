import { AlertTriangle, ArrowRight, Film, PenSquare, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHeader } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { ComplianceBadge, ComplianceCell, ExperienceBadge } from '../components/Badges';
import { usePlatformStats, useStore } from '../services/store';
import { EXPERIENCE_ORDER, EXPERIENCE_RANGES, formatPct } from '../lib/scoring';
import { campaignCompliance, fmtDate } from '../lib/format';
import type { ComplianceClass, ExperienceCategory } from '../types';

function Kpi({ label, value, hint, icon: Icon, tone = 'teal' }: { label: string; value: string; hint: string; icon: typeof Users; tone?: 'teal' | 'danger' }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-ink-soft">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone === 'danger' ? 'bg-danger-light text-danger' : 'bg-teal-light text-teal'}`}>
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-3 text-[28px] font-bold tabular-nums leading-none">{value}</p>
      <p className="mt-2 text-xs text-ink-mute">{hint}</p>
    </div>
  );
}

const BUCKETS: { cls: ComplianceClass; range: string; color: string }[] = [
  { cls: 'High risk', range: '<50%', color: '#E5484D' },
  { cls: 'Moderate risk', range: '50–74%', color: '#F5A524' },
  { cls: 'Reliable', range: '75–89%', color: '#3F6212' },
  { cls: 'Excellent', range: '90–100%', color: '#9CC51A' },
];

export default function Dashboard() {
  const { influencers, stats, collaborations, reviewByCollab, brandById, influencerById } = useStore();
  const p = usePlatformStats();
  const [level, setLevel] = useState<ExperienceCategory | 'All'>('All');

  const dist = BUCKETS.map((b) => ({
    name: b.cls,
    label: `${b.cls} (${b.range})`,
    count: influencers.filter((i) => stats.get(i.id)!.complianceClass === b.cls).length,
    color: b.color,
  }));
  const unrated = influencers.length - p.ratedCount;

  const top = influencers
    .filter((i) => stats.get(i.id)!.compliance !== null)
    .filter((i) => level === 'All' || stats.get(i.id)!.experience === level)
    .sort((a, b) => {
      const sa = stats.get(a.id)!, sb = stats.get(b.id)!;
      return sb.compliance! - sa.compliance! || (sb.performance.overall ?? 0) - (sa.performance.overall ?? 0) || sb.reviewedVideos - sa.reviewedVideos;
    })
    .slice(0, 5);

  const recent = [...collaborations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="Advertising transparency across the creators in your network (fictional demo data)."
        actions={<Link to="/review" className="btn-primary"><PenSquare size={16} /> Submit review</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Total influencers" value={String(p.influencerCount)} hint={`${p.ratedCount} rated · ${unrated} not yet rated`} icon={Users} />
        <Kpi label="Average advertising compliance" value={formatPct(p.avgCompliance)} hint="Video-weighted across all reviewed campaigns" icon={ShieldCheck} />
        <Kpi label="Sponsored videos reviewed" value={p.totalVideos.toLocaleString()} hint={`From ${p.reviewCount} brand reviews`} icon={Film} />
        <Kpi label="High-risk influencers" value={String(p.highRisk)} hint="Compliance below 50%" icon={AlertTriangle} tone="danger" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Advertising compliance distribution</h2>
            <span className="text-xs text-ink-mute">Influencers per class</span>
          </div>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dist} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#F0F0EC" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#404040' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#FAFAF8' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E8E8E4', fontSize: 12 }}
                  formatter={(v) => [`${v} influencers`, 'Count']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ''}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {dist.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {unrated > 0 && <p className="mt-2 text-xs text-ink-mute">{unrated} influencer{unrated > 1 ? 's' : ''} not yet rated (excluded from chart).</p>}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Top-performing influencers</h2>
            <Link to="/discover" className="text-sm font-medium text-teal hover:underline">View all</Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-1" role="tablist" aria-label="Experience level">
            {(['All', ...EXPERIENCE_ORDER] as const).map((l) => (
              <button
                key={l} type="button" role="tab" aria-selected={level === l} onClick={() => setLevel(l)}
                title={l === 'All' ? 'All experience levels' : EXPERIENCE_RANGES[l]}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${level === l ? 'bg-ink text-white' : 'text-ink-soft hover:bg-canvas'}`}
              >
                {l}
              </button>
            ))}
          </div>
          {top.length === 0 && (
            <p className="mt-6 text-center text-sm text-ink-mute">No rated influencers at the {level} level yet.</p>
          )}
          <ul className="mt-2 divide-y divide-line">
            {top.map((inf, idx) => {
              const s = stats.get(inf.id)!;
              return (
                <li key={inf.id}>
                  <Link to={`/influencers/${inf.id}`} className="flex items-center gap-3 py-3 hover:bg-canvas/60">
                    <span className="w-4 text-xs font-semibold text-ink-mute">{idx + 1}</span>
                    <Avatar name={inf.name} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{inf.name}</p>
                      <ExperienceBadge exp={s.experience} />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold tabular-nums text-teal">{formatPct(s.compliance)}</p>
                      <p className="text-xs text-ink-mute">{s.reviewedVideos} videos · {s.reviewCount} reviews</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-3">
            <h2 className="font-semibold">Recent collaborations</h2>
            <Link to="/collaborations" className="text-sm font-medium text-teal hover:underline">All collaborations</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-y border-line bg-canvas/60">
                <tr><th className="th">Influencer</th><th className="th">Brand · campaign</th><th className="th">Videos</th><th className="th">Campaign compliance</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recent.map((c) => {
                  const inf = influencerById.get(c.influencerId);
                  const { pct, cls } = campaignCompliance(c);
                  return (
                    <tr key={c.id}>
                      <td className="td"><Link to={`/influencers/${c.influencerId}`} className="font-medium hover:text-teal">{inf?.name}</Link></td>
                      <td className="td"><p className="font-medium">{brandById.get(c.brandId)?.name}</p><p className="text-xs text-ink-mute">{c.campaignName} · {fmtDate(c.collaborationDate)}</p></td>
                      <td className="td tabular-nums">{c.correctlyDisclosedVideos}/{c.totalSponsoredVideos}</td>
                      <td className="td"><ComplianceCell pct={pct} cls={cls} videos={c.totalSponsoredVideos} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-semibold">Recent brand reviews</h2>
          <ul className="mt-3 space-y-4">
            {recent.slice(0, 4).map((c) => {
              const r = reviewByCollab.get(c.id);
              if (!r) return null;
              const avg = Object.values(r.ratings).reduce((a, b) => a + b, 0) / 5;
              const { cls } = campaignCompliance(c);
              return (
                <li key={r.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{brandById.get(c.brandId)?.name} <span className="font-normal text-ink-mute">→ {influencerById.get(c.influencerId)?.name}</span></p>
                    <ComplianceBadge cls={cls} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">“{r.writtenFeedback}”</p>
                  <p className="mt-1 text-xs text-ink-mute">{avg.toFixed(1)} / 5 performance · {r.verification === 'simulated' ? 'Simulated verification' : 'Demo record'}</p>
                </li>
              );
            })}
          </ul>
          <Link to="/review" className="btn-secondary mt-5 w-full">Review a completed collaboration <ArrowRight size={15} /></Link>
        </section>
      </div>
    </>
  );
}

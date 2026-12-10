import { ArrowRight, Info, Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { ComplianceBadge, ComplianceCell, ExperienceBadge, PlatformTag } from '../components/Badges';
import { useStore } from '../services/store';
import { EXPERIENCE_ORDER, EXPERIENCE_RANGES, formatFollowers } from '../lib/scoring';
import type { Category, ExperienceCategory, Platform } from '../types';

const CATEGORIES: Category[] = ['Fashion', 'Beauty', 'Fitness', 'Technology', 'Travel', 'Lifestyle', 'Food', 'Gaming', 'Finance'];
const PLATFORMS: Platform[] = ['Instagram', 'TikTok', 'YouTube'];
const FOLLOWER_BANDS = [
  { id: 'any', label: 'Any audience size', min: 0, max: Infinity },
  { id: 'micro', label: 'Under 100K', min: 0, max: 99_999 },
  { id: 'mid', label: '100K – 1M', min: 100_000, max: 999_999 },
  { id: 'macro', label: '1M+', min: 1_000_000, max: Infinity },
];
const SORTS = [
  { id: 'compliance-desc', label: 'Highest compliance' },
  { id: 'compliance-asc', label: 'Lowest compliance' },
  { id: 'videos', label: 'Most sponsored videos' },
  { id: 'engagement', label: 'Highest engagement' },
  { id: 'followers', label: 'Most followers' },
  { id: 'reviews', label: 'Most brand reviews' },
] as const;
type SortId = (typeof SORTS)[number]['id'];

const DEFAULTS = { q: '', category: '', platform: '', minCompliance: 0, experience: '', followers: 'any', sort: 'compliance-desc' as SortId };

export default function Discover() {
  const { influencers, stats } = useStore();
  const [f, setF] = useState(DEFAULTS);
  const [showFilters, setShowFilters] = useState(true);
  const set = <K extends keyof typeof DEFAULTS>(k: K, v: (typeof DEFAULTS)[K]) => setF((x) => ({ ...x, [k]: v }));
  const activeCount =
    (f.q ? 1 : 0) + (f.category ? 1 : 0) + (f.platform ? 1 : 0) + (f.minCompliance > 0 ? 1 : 0) + (f.experience ? 1 : 0) + (f.followers !== 'any' ? 1 : 0);

  const rows = useMemo(() => {
    const q = f.q.trim().toLowerCase().replace(/^@/, '');
    const band = FOLLOWER_BANDS.find((b) => b.id === f.followers)!;
    const list = influencers.filter((i) => {
      const s = stats.get(i.id)!;
      if (q && !i.name.toLowerCase().includes(q) && !i.username.toLowerCase().includes(q)) return false;
      if (f.category && i.category !== f.category) return false;
      if (f.platform && i.platform !== f.platform) return false;
      if (f.experience && s.experience !== f.experience) return false;
      if (f.minCompliance > 0 && (s.compliance === null || s.compliance < f.minCompliance)) return false;
      if (i.followers < band.min || i.followers > band.max) return false;
      return true;
    });
    const comp = (id: string, dir: 1 | -1) => {
      const c = stats.get(id)!.compliance;
      return c === null ? Infinity : dir * c; // unrated always last
    };
    return list.sort((a, b) => {
      const sa = stats.get(a.id)!, sb = stats.get(b.id)!;
      switch (f.sort) {
        case 'compliance-desc': return comp(a.id, -1) - comp(b.id, -1) || sb.reviewedVideos - sa.reviewedVideos;
        case 'compliance-asc': return comp(a.id, 1) - comp(b.id, 1) || sb.reviewedVideos - sa.reviewedVideos;
        case 'videos': return sb.reviewedVideos - sa.reviewedVideos;
        case 'engagement': return b.engagementRate - a.engagementRate;
        case 'followers': return b.followers - a.followers;
        case 'reviews': return sb.reviewCount - sa.reviewCount || sb.reviewedVideos - sa.reviewedVideos;
      }
    });
  }, [influencers, stats, f]);

  return (
    <>
      <PageHeader
        title="Discover influencers"
        subtitle="Compare creators on advertising transparency, experience and reach."
        actions={
          <button className="btn-secondary lg:hidden" onClick={() => setShowFilters((v) => !v)}>
            <SlidersHorizontal size={16} /> Filters{activeCount ? ` (${activeCount})` : ''}
          </button>
        }
      />

      <div className="card p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search influencers</span>
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
            <input className="input pl-10" placeholder="Search by name or @username" value={f.q} onChange={(e) => set('q', e.target.value)} />
          </label>
          <label className="md:w-56">
            <span className="sr-only">Sort by</span>
            <select className="input" value={f.sort} onChange={(e) => set('sort', e.target.value as SortId)}>
              {SORTS.map((s) => <option key={s.id} value={s.id}>Sort: {s.label}</option>)}
            </select>
          </label>
        </div>
        <div className={`${showFilters ? 'grid' : 'hidden'} mt-3 gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-3 xl:grid-cols-6`}>
          <select className="input" aria-label="Content category" value={f.category} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="input" aria-label="Platform" value={f.platform} onChange={(e) => set('platform', e.target.value)}>
            <option value="">All platforms</option>
            {PLATFORMS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="input" aria-label="Experience category" value={f.experience} onChange={(e) => set('experience', e.target.value as ExperienceCategory | '')}>
            <option value="">Any experience</option>
            {EXPERIENCE_ORDER.map((c) => <option key={c} value={c}>{c} ({EXPERIENCE_RANGES[c]})</option>)}
          </select>
          <select className="input" aria-label="Follower count" value={f.followers} onChange={(e) => set('followers', e.target.value)}>
            {FOLLOWER_BANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
          <div className="flex min-w-0 items-center gap-3 rounded-lg border border-line px-3 py-1.5 sm:col-span-2">
            <label htmlFor="minc" className="shrink-0 whitespace-nowrap text-xs font-medium text-ink-soft">Min. compliance</label>
            <input id="minc" type="range" min={0} max={100} step={5} value={f.minCompliance} onChange={(e) => set('minCompliance', Number(e.target.value))} className="min-w-0 flex-1 accent-teal" />
            <span className="w-11 shrink-0 text-right text-sm font-semibold tabular-nums">{f.minCompliance}%</span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <p className="text-sm text-ink-soft"><span className="font-semibold text-ink">{rows.length}</span> of {influencers.length} influencers match</p>
          <button className="btn-ghost px-2 py-1 text-sm" onClick={() => setF(DEFAULTS)} disabled={activeCount === 0 && f.sort === DEFAULTS.sort}>
            <X size={15} /> Clear filters
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card mt-4 flex flex-col items-center p-12 text-center">
          <Search className="text-ink-mute" />
          <p className="mt-3 font-semibold">No influencers match these filters</p>
          <p className="mt-1 text-sm text-ink-soft">Try lowering the minimum compliance or clearing a filter.</p>
          <button className="btn-secondary mt-4" onClick={() => setF(DEFAULTS)}>Clear filters</button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card mt-4 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-line bg-canvas/60">
                  <tr>
                    <th className="th">Influencer</th>
                    <th className="th">Category</th>
                    <th className="th text-right">Followers</th>
                    <th className="th text-right">Engagement</th>
                    <th className="th">Advertising compliance</th>
                    <th className="th">Experience</th>
                    <th className="th text-right">Reviews</th>
                    <th className="th"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((i) => {
                    const s = stats.get(i.id)!;
                    return (
                      <tr key={i.id} className="hover:bg-canvas/50">
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <Avatar name={i.name} size={38} />
                            <div>
                              <Link to={`/influencers/${i.id}`} className="font-semibold hover:text-teal">{i.name}</Link>
                              {i.application && <span className="ml-2 rounded bg-lime px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">New</span>}
                              <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-mute">@{i.username} <PlatformTag platform={i.platform} /></div>
                            </div>
                          </div>
                        </td>
                        <td className="td text-ink-soft">{i.category}</td>
                        <td className="td text-right font-medium tabular-nums">{formatFollowers(i.followers)}</td>
                        <td className="td text-right tabular-nums">{i.engagementRate.toFixed(1)}%</td>
                        <td className="td"><ComplianceCell pct={s.compliance} cls={s.complianceClass} videos={s.reviewedVideos} /></td>
                        <td className="td"><ExperienceBadge exp={s.experience} /><p className="mt-0.5 text-xs text-ink-mute">{s.reviewedVideos} sponsored videos</p></td>
                        <td className="td text-right tabular-nums">{s.reviewCount}</td>
                        <td className="td text-right"><Link to={`/influencers/${i.id}`} className="btn-secondary px-3 py-1.5 text-xs">View profile</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:hidden">
            {rows.map((i) => {
              const s = stats.get(i.id)!;
              return (
                <div key={i.id} className="card p-4">
                  <div className="flex items-start gap-3">
                    <Avatar name={i.name} size={42} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{i.name}</p>
                      <p className="text-xs text-ink-mute">@{i.username} · {i.platform} · {i.category}</p>
                    </div>
                    <ComplianceBadge cls={s.complianceClass} />
                  </div>
                  <div className="mt-4"><ComplianceCell pct={s.compliance} cls={s.complianceClass} videos={s.reviewedVideos} /></div>
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-canvas p-2"><dt className="text-[10px] uppercase text-ink-mute">Followers</dt><dd className="text-sm font-semibold">{formatFollowers(i.followers)}</dd></div>
                    <div className="rounded-lg bg-canvas p-2"><dt className="text-[10px] uppercase text-ink-mute">Engagement</dt><dd className="text-sm font-semibold">{i.engagementRate.toFixed(1)}%</dd></div>
                    <div className="rounded-lg bg-canvas p-2"><dt className="text-[10px] uppercase text-ink-mute">Reviews</dt><dd className="text-sm font-semibold">{s.reviewCount}</dd></div>
                  </dl>
                  <div className="mt-4 flex items-center justify-between">
                    <ExperienceBadge exp={s.experience} />
                    <Link to={`/influencers/${i.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-teal">View profile <ArrowRight size={14} /></Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs text-ink-mute">
        <Info size={14} className="mt-0.5 shrink-0" />
        Compliance = correctly disclosed ÷ reviewed sponsored videos, from brand-submitted reviews on ADVERE. It is not a legal certification. Experience counts only sponsored videos recorded on ADVERE. All profiles are fictional demonstration data.
      </p>
    </>
  );
}

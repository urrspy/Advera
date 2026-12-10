import { PenSquare, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { ComplianceCell } from '../components/Badges';
import { useStore } from '../services/store';
import { campaignCompliance, fmtDate } from '../lib/format';

export default function Collaborations() {
  const { collaborations, brands, brandById, influencerById, reviewByCollab } = useStore();
  const [brand, setBrand] = useState('');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return collaborations
      .filter((c) => !brand || c.brandId === brand)
      .filter((c) => !s || c.campaignName.toLowerCase().includes(s) || (influencerById.get(c.influencerId)?.name.toLowerCase().includes(s) ?? false))
      .sort((a, b) => b.collaborationDate.localeCompare(a.collaborationDate) || b.createdAt.localeCompare(a.createdAt));
  }, [collaborations, brand, q, influencerById]);

  const videos = rows.reduce((s, c) => s + c.totalSponsoredVideos, 0);
  const ok = rows.reduce((s, c) => s + c.correctlyDisclosedVideos, 0);

  return (
    <>
      <PageHeader
        title="My collaborations"
        subtitle="Every reviewed sponsored campaign. Choose a company to view its collaboration history (simulated brand workspace)."
        actions={<Link to="/review" className="btn-primary"><PenSquare size={16} /> Submit review</Link>}
      />
      <div className="card flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <select className="input md:w-64" aria-label="Company" value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="">All companies</option>
          {[...brands].sort((a, b) => a.name.localeCompare(b.name)).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input className="input pl-10" placeholder="Search campaign or influencer" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <p className="text-sm text-ink-soft md:ml-auto">
          <span className="font-semibold text-ink">{rows.length}</span> campaigns · {ok}/{videos} videos disclosed
        </p>
      </div>

      <div className="card mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-line bg-canvas/60">
              <tr><th className="th">Date</th><th className="th">Company</th><th className="th">Campaign</th><th className="th">Influencer</th><th className="th">Disclosed</th><th className="th">Campaign compliance</th><th className="th">Performance</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((c) => {
                const inf = influencerById.get(c.influencerId);
                const r = reviewByCollab.get(c.id);
                const { pct, cls } = campaignCompliance(c);
                const avg = r ? Object.values(r.ratings).reduce((a, b) => a + b, 0) / 5 : null;
                return (
                  <tr key={c.id} className="hover:bg-canvas/50">
                    <td className="td whitespace-nowrap text-ink-soft">{fmtDate(c.collaborationDate)}</td>
                    <td className="td font-medium">{brandById.get(c.brandId)?.name}</td>
                    <td className="td">{c.campaignName}<p className="text-xs text-ink-mute">{c.platform}{r?.verification === 'simulated' ? ' · Simulated verification' : ''}</p></td>
                    <td className="td">
                      {inf && (
                        <Link to={`/influencers/${inf.id}`} className="flex items-center gap-2 font-medium hover:text-teal">
                          <Avatar name={inf.name} size={28} /> {inf.name}
                        </Link>
                      )}
                    </td>
                    <td className="td tabular-nums">{c.correctlyDisclosedVideos}/{c.totalSponsoredVideos}</td>
                    <td className="td"><ComplianceCell pct={pct} cls={cls} videos={c.totalSponsoredVideos} /></td>
                    <td className="td tabular-nums">{avg === null ? '—' : `${avg.toFixed(1)} / 5`}</td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={7} className="td py-10 text-center text-ink-mute">No collaborations match.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

import { ArrowRight, BadgeCheck, BarChart3, Eye, Handshake, Scale, Search, ShieldCheck, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer, PublicNav } from '../components/PublicNav';
import { Avatar } from '../components/Avatar';
import { ComplianceBadge, ExperienceBadge, complianceTone } from '../components/Badges';
import { usePlatformStats, useStore } from '../services/store';
import { formatFollowers, formatPct } from '../lib/scoring';

function HeroPreview() {
  const { influencers, stats } = useStore();
  const p = usePlatformStats();
  const ids = ['inf-11', 'inf-03', 'inf-01', 'inf-07'];
  const rows = ids.map((id) => influencers.find((i) => i.id === id)).filter(Boolean) as typeof influencers;
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[28px] bg-blush/60" aria-hidden="true" />
      <div className="card overflow-hidden shadow-lift">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" />
          </div>
          <span className="text-[11px] font-medium text-ink-mute">app.advere — Creator shortlist</span>
          <span className="w-10" />
        </div>
        <div className="grid grid-cols-3 gap-3 border-b border-line bg-canvas/60 p-4">
          {[
            { k: 'Avg. compliance', v: formatPct(p.avgCompliance) },
            { k: 'Videos reviewed', v: p.totalVideos.toLocaleString() },
            { k: 'High-risk creators', v: String(p.highRisk) },
          ].map((m) => (
            <div key={m.k} className="rounded-lg border border-line bg-white px-3 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-mute">{m.k}</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums">{m.v}</p>
            </div>
          ))}
        </div>
        <ul className="divide-y divide-line">
          {rows.map((inf) => {
            const s = stats.get(inf.id)!;
            const t = complianceTone[s.complianceClass];
            return (
              <li key={inf.id} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={inf.name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{inf.name}</p>
                  <p className="text-xs text-ink-mute">{inf.platform} · {formatFollowers(inf.followers)} followers · {s.reviewedVideos} sponsored videos</p>
                </div>
                <div className="hidden sm:block"><ExperienceBadge exp={s.experience} /></div>
                <div className="w-[88px] text-right">
                  <p className={`text-sm font-bold tabular-nums ${t.text}`}>{formatPct(s.compliance)}</p>
                  <div className="mt-1 h-1 rounded-full bg-canvas"><div className={`h-1 rounded-full ${t.bar}`} style={{ width: `${s.compliance ?? 0}%` }} /></div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-ink-mute">
          <span className="inline-flex items-center gap-1.5"><BadgeCheck size={14} className="text-teal" /> Scores derived from brand reviews</span>
          <span>Fictional demo data</span>
        </div>
      </div>
      <div className="card absolute -bottom-6 -left-6 hidden w-56 p-4 shadow-lift md:block">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-mute">Follower count ≠ trust</p>
        <div className="mt-2 flex items-center justify-between text-sm"><span>3.8M followers</span><ComplianceBadge cls="High risk" /></div>
        <div className="mt-1.5 flex items-center justify-between text-sm"><span>38K followers</span><ComplianceBadge cls="Excellent" /></div>
      </div>
    </div>
  );
}

const STEPS = [
  { n: '01', t: 'Discover', d: 'Find influencers that match your brand, niche and platform.', icon: Search },
  { n: '02', t: 'Evaluate', d: 'Compare advertising compliance, experience and engagement side by side.', icon: BarChart3 },
  { n: '03', t: 'Collaborate', d: 'Choose reliable creators for your marketing campaigns with confidence.', icon: Handshake },
  { n: '04', t: 'Review', d: 'Rate completed collaborations and improve industry transparency.', icon: Star },
];

const BENEFITS = [
  { t: 'Reduce compliance risk', d: 'Undisclosed sponsored posts expose the brand to regulatory action. See each creator’s disclosure record before you sign.', icon: Scale },
  { t: 'Protect brand reputation', d: 'Hidden advertising erodes consumer trust in the brand, not just the creator. Partner with people who label honestly.', icon: ShieldCheck },
  { t: 'Discover reliable creators', d: 'Smaller creators with spotless records surface next to big names, so reach is no longer the only signal.', icon: Users },
  { t: 'Decide with data', d: 'Video-weighted compliance plus five performance scores from real campaign reviews make creators comparable.', icon: BarChart3 },
  { t: 'Encourage transparency', d: 'Creators who disclose clearly earn visible recognition, giving the whole market a reason to label ads.', icon: Eye },
];

export default function Landing() {
  const p = usePlatformStats();
  return (
    <div className="bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div>
          <p className="eyebrow">The future of transparent influencer marketing</p>
          <h1 className="mt-5 text-[40px] font-extrabold leading-[1.05] text-ink sm:text-[56px]">
            Find influencers you can <span className="relative whitespace-nowrap"><span className="relative z-10">actually trust.</span><span className="absolute bottom-1.5 left-0 -z-0 h-3 w-full bg-blush" aria-hidden="true" /></span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Discover reliable creators, evaluate advertising compliance and build brand partnerships that protect your reputation without sacrificing marketing performance.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/discover" className="btn-primary px-5 py-3 text-[15px]">Discover Influencers <ArrowRight size={17} /></Link>
            <a href="#how-it-works" className="btn-secondary px-5 py-3 text-[15px]">See How It Works</a>
          </div>
          <p className="mt-6 text-sm text-ink-mute">Built for brand, marketing and legal teams who work with creators.</p>
        </div>
        <HeroPreview />
      </section>

      {/* Stats */}
      <section className="border-y border-line bg-canvas">
        <div className="mx-auto max-w-[1200px] px-5 py-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[
              { v: p.influencerCount, k: 'Influencers listed' },
              { v: p.totalVideos.toLocaleString(), k: 'Sponsored videos reviewed' },
              { v: p.reviewCount, k: 'Brand reviews' },
              { v: formatPct(p.avgCompliance), k: 'Average advertising compliance' },
            ].map((s) => (
              <div key={s.k}>
                <p className="text-3xl font-extrabold tabular-nums text-ink sm:text-4xl">{s.v}</p>
                <p className="mt-1 text-sm text-ink-soft">{s.k}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-ink-mute">Demonstration statistics calculated live from ADVERE’s fictional prototype dataset — not real customer traction.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24">
        <div className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">From shortlist to signed partnership, with trust built in.</h2>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
          {STEPS.map(({ n, t, d, icon: Icon }) => (
            <div key={n} className="bg-white p-7">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-rose-dark">{n}</span>
                <Icon size={20} className="text-teal" strokeWidth={1.8} />
              </div>
              <h3 className="mt-8 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-6 rounded-xl border border-line p-7 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold">Advertising compliance</p>
            <p className="mt-1 text-sm text-ink-soft">Correctly disclosed videos ÷ reviewed sponsored videos × 100, weighted by video across every campaign.</p>
          </div>
          <div>
            <p className="text-sm font-semibold">Experience category</p>
            <p className="mt-1 text-sm text-ink-soft">Beginner to Expert, based on recorded sponsored videos. Kept separate from compliance.</p>
          </div>
          <div>
            <p className="text-sm font-semibold">Performance scores</p>
            <p className="mt-1 text-sm text-ink-soft">Guidelines, quality, communication, timeliness and satisfaction — never mixed into compliance.</p>
          </div>
        </div>
      </section>

      {/* Benefits / About */}
      <section id="about" className="scroll-mt-16 bg-ink text-white">
        <div className="mx-auto max-w-[1200px] px-5 py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose">Why ADVERE</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Traditional platforms measure reach. We measure accountability.</h2>
              <p className="mt-5 leading-relaxed text-white/70">
                Brands carry the legal and reputational risk when a paid post is not labelled as an ad. ADVERE treats creators as business partners and makes advertising transparency a criterion you can compare — alongside followers and engagement.
              </p>
              <div className="mt-8 space-y-3 text-sm text-white/80">
                <p><span className="font-semibold text-white">For brands:</span> fewer surprises, comparable data, safer partnerships.</p>
                <p><span className="font-semibold text-white">For creators:</span> a record that proves reliability beyond follower count.</p>
                <p><span className="font-semibold text-white">For followers:</span> clearly disclosed ads and better-informed purchases.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {BENEFITS.map(({ t, d, icon: Icon }) => (
                <div key={t} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                  <Icon size={20} className="text-rose" strokeWidth={1.8} />
                  <h3 className="mt-4 font-semibold">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1200px] px-5 py-24">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-blush px-8 py-12 md:flex-row md:items-center md:px-14">
          <div>
            <h2 className="text-3xl font-bold">Don’t just measure influence. Measure trust.</h2>
            <p className="mt-2 text-ink-soft">Explore the creator directory and see compliance next to reach.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/discover" className="btn-primary px-5 py-3">Discover Influencers <ArrowRight size={17} /></Link>
            <Link to="/dashboard" className="btn-secondary px-5 py-3">Open dashboard</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

import { ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Handshake, Scale, Search, ShieldCheck, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer, PublicNav } from '../components/PublicNav';
import { Avatar } from '../components/Avatar';
import { ExperienceBadge, complianceTone } from '../components/Badges';
import { usePlatformStats, useStore } from '../services/store';
import { formatFollowers, formatPct } from '../lib/scoring';

function HeroPreview() {
  const { influencers, stats } = useStore();
  const p = usePlatformStats();
  const ids = ['inf-11', 'inf-03', 'inf-01', 'inf-07'];
  const rows = ids.map((id) => influencers.find((i) => i.id === id)).filter(Boolean) as typeof influencers;
  return (
    <div className="relative animate-fade-up [animation-delay:150ms]">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white text-ink shadow-lift">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-xs font-semibold">Creator shortlist</span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-mute"><span className="h-1.5 w-1.5 rounded-full bg-lime-deep" /> Live score</span>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
          {[
            { k: 'Avg. compliance', v: formatPct(p.avgCompliance) },
            { k: 'Videos reviewed', v: p.totalVideos.toLocaleString() },
            { k: 'High risk', v: String(p.highRisk) },
          ].map((m) => (
            <div key={m.k} className="px-4 py-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-mute">{m.k}</p>
              <p className="mt-0.5 text-xl font-extrabold tabular-nums">{m.v}</p>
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
                  <p className="text-xs text-ink-mute">{formatFollowers(inf.followers)} followers · {s.reviewedVideos} sponsored videos</p>
                </div>
                <div className="hidden sm:block"><ExperienceBadge exp={s.experience} /></div>
                <div className="w-[84px] text-right">
                  <p className={`text-sm font-bold tabular-nums ${t.text}`}>{formatPct(s.compliance)}</p>
                  <div className="mt-1 h-1 rounded-full bg-canvas"><div className={`h-1 rounded-full ${t.bar}`} style={{ width: `${s.compliance ?? 0}%` }} /></div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-[11px] text-ink-mute">
          <span className="inline-flex items-center gap-1.5"><BadgeCheck size={13} className="text-teal" /> From brand reviews</span>
          <span>Fictional demo data</span>
        </div>
      </div>
      <div className="absolute -bottom-7 -left-7 hidden rounded-xl bg-lime p-4 text-ink shadow-lift md:block">
        <p className="text-[11px] font-semibold uppercase tracking-wide">Followers ≠ trust</p>
        <div className="mt-2 space-y-1 text-sm">
          {['inf-07', 'inf-03'].map((id) => {
            const inf = influencers.find((i) => i.id === id);
            if (!inf) return null;
            return (
              <p key={id} className="flex justify-between gap-6">
                <span>{formatFollowers(inf.followers)} followers</span>
                <span className="font-bold tabular-nums">{formatPct(stats.get(id)!.compliance, 0)}</span>
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  { n: '01', t: 'Discover', d: 'Find creators that fit your brand.', icon: Search },
  { n: '02', t: 'Evaluate', d: 'Compare compliance, experience and engagement.', icon: BarChart3 },
  { n: '03', t: 'Collaborate', d: 'Pick reliable partners for campaigns.', icon: Handshake },
  { n: '04', t: 'Review', d: 'Rate the campaign. Scores update instantly.', icon: Star },
];

const BENEFITS = [
  { t: 'Lower legal risk', d: 'See disclosure records before you sign.', icon: Scale },
  { t: 'Protected reputation', d: 'Partner with creators who label ads honestly.', icon: ShieldCheck },
  { t: 'Hidden gems', d: 'Small, transparent creators rank next to big names.', icon: Users },
  { t: 'Data, not guesswork', d: 'Compliance and performance from real campaigns.', icon: BarChart3 },
];

export default function Landing() {
  const p = usePlatformStats();
  return (
    <div className="bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-[1200px] items-center gap-16 px-5 pb-28 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div className="animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">The future of transparent influencer marketing</p>
            <h1 className="mt-6 text-[44px] font-extrabold leading-[1.02] sm:text-[68px]">
              Find influencers you can <span className="text-lime">actually trust.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/65">
              Discover reliable creators, evaluate advertising compliance and build brand partnerships that protect your reputation without sacrificing marketing performance.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/discover" className="btn-primary px-6 py-3.5 text-[15px]">Discover Influencers <ArrowRight size={17} /></Link>
              <a href="#how-it-works" className="btn border border-white/20 px-6 py-3.5 text-[15px] text-white hover:bg-white/10">See How It Works</a>
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-y-8 px-5 py-14 md:grid-cols-4">
          {[
            { v: p.influencerCount, k: 'Influencers listed' },
            { v: p.totalVideos.toLocaleString(), k: 'Sponsored videos reviewed' },
            { v: p.reviewCount, k: 'Brand reviews' },
            { v: formatPct(p.avgCompliance), k: 'Avg. ad compliance' },
          ].map((s) => (
            <div key={s.k} className="border-l-2 border-lime pl-5">
              <p className="text-4xl font-extrabold tabular-nums tracking-tight sm:text-5xl">{s.v}</p>
              <p className="mt-1 text-sm text-ink-mute">{s.k}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto max-w-[1200px] px-5 pb-6 text-xs text-ink-mute">Demonstration statistics from ADVERE’s fictional prototype dataset.</p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-28">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-4 max-w-2xl text-4xl font-extrabold sm:text-5xl">Trust, built into every partnership.</h2>
        <div className="mt-14 grid gap-4 md:grid-cols-4">
          {STEPS.map(({ n, t, d, icon: Icon }) => (
            <div key={n} className="lift group rounded-2xl border border-line p-7 hover:border-ink">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink-mute">{n}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-canvas transition-colors group-hover:bg-lime"><Icon size={18} strokeWidth={1.9} /></span>
              </div>
              <h3 className="mt-10 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why ADVERE */}
      <section id="about" className="scroll-mt-16 bg-ink text-white">
        <div className="mx-auto grid max-w-[1200px] gap-14 px-5 py-28 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Why ADVERE</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">Others measure reach.<br /><span className="text-lime">We measure trust.</span></h2>
            <p className="mt-6 max-w-md text-white/60">When a paid post isn’t labelled as an ad, the brand takes the risk. ADVERE makes disclosure a score you can compare.</p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
            {BENEFITS.map(({ t, d, icon: Icon }) => (
              <div key={t} className="bg-ink p-7 transition-colors hover:bg-white/[0.04]">
                <Icon size={20} className="text-lime" strokeWidth={1.9} />
                <h3 className="mt-5 text-lg font-bold">{t}</h3>
                <p className="mt-1.5 text-sm text-white/55">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1200px] px-5 py-24">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-lime px-8 py-14 md:flex-row md:items-center md:px-14">
          <h2 className="max-w-xl text-3xl font-extrabold leading-tight text-ink sm:text-4xl">Don’t just measure influence. Measure trust.</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/discover" className="btn bg-ink px-6 py-3.5 text-[15px] text-white hover:bg-ink-soft">Explore creators <ArrowUpRight size={17} /></Link>
            <Link to="/apply" className="btn border border-ink/20 px-6 py-3.5 text-[15px] text-ink hover:bg-ink/5">Apply as influencer</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

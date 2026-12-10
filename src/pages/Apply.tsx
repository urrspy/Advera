import { AlertCircle, ArrowRight, BadgeCheck, CheckCircle2, CircleDashed, Clock, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer, PublicNav } from '../components/PublicNav';
import { useToast } from '../components/Toast';
import { useStore } from '../services/store';
import {
  checkInstagram, checkTikTok, checkYouTube, overallDecision,
  type Check, type OverallDecision, type PlatformResult, type YouTubeChannelData,
} from '../lib/eligibility';
import type { Category, Platform } from '../types';

const CATEGORIES: Category[] = ['Fashion', 'Beauty', 'Fitness', 'Technology', 'Travel', 'Lifestyle', 'Food', 'Gaming', 'Finance'];
const toNum = (s: string): number | null => (s.trim() === '' ? null : Number(s.replace(/[\s,]/g, '')));
const cleanHandle = (s: string) => s.trim().replace(/^https?:\/\/(www\.)?(youtube|tiktok|instagram)\.com\//i, '').replace(/^@/, '').replace(/\/.*$/, '');

async function fetchChannel(handle: string): Promise<{ channel: YouTubeChannelData | null; error: string | null }> {
  try {
    const r = await fetch(`/api/youtube-channel?handle=${encodeURIComponent(handle)}`);
    const body = await r.json().catch(() => null);
    if (!r.ok) return { channel: null, error: body?.error ?? `Verification service error (HTTP ${r.status}).` };
    return { channel: body.channel as YouTubeChannelData, error: null };
  } catch {
    return { channel: null, error: 'Could not reach the verification service.' };
  }
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-ink-mute">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function PlatformToggle({ label, on, onChange, children }: { label: string; on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <div className={`rounded-xl border p-4 transition-colors ${on ? 'border-ink bg-canvas' : 'border-line'}`}>
      <label className="flex cursor-pointer items-center justify-between">
        <span className="font-semibold">{label}</span>
        <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-teal" />
      </label>
      {on && <div className="mt-4 grid gap-3 sm:grid-cols-3">{children}</div>}
    </div>
  );
}

const ICON: Record<Check['status'], ReactNode> = {
  pass: <CheckCircle2 size={16} className="shrink-0 text-teal" />,
  'self-pass': <CheckCircle2 size={16} className="shrink-0 text-rose-dark" />,
  fail: <XCircle size={16} className="shrink-0 text-danger" />,
  unknown: <CircleDashed size={16} className="shrink-0 text-ink-mute" />,
};

const DECISION: Record<OverallDecision, { title: string; body: string; tone: string; icon: ReactNode }> = {
  'approved-verified': {
    title: 'Eligible — channel verified',
    body: 'Your YouTube channel was verified live against the subscriber and upload thresholds. You can publish your ADVERE profile.',
    tone: 'bg-lime text-ink', icon: <BadgeCheck size={22} />,
  },
  'approved-pending': {
    title: 'Eligible — pending manual review',
    body: 'Your self-reported numbers meet at least one platform’s threshold. Your profile can be published with a “self-reported” label until ADVERE verifies it.',
    tone: 'bg-amber-50 text-ink border border-amber-200', icon: <Clock size={22} className="text-rose-dark" />,
  },
  'not-eligible': {
    title: 'Not eligible yet',
    body: 'None of your platforms meets the minimum monetisation requirements yet. Keep growing and apply again.',
    tone: 'bg-danger-light text-ink', icon: <XCircle size={22} className="text-danger" />,
  },
  incomplete: {
    title: 'More information needed',
    body: 'Some requirements could not be checked. Fill in the missing numbers and run the check again.',
    tone: 'bg-canvas text-ink border border-line', icon: <AlertCircle size={22} />,
  },
};

export default function Apply() {
  const navigate = useNavigate();
  const toast = useToast();
  const { addInfluencer, usernameTaken } = useStore();
  const [f, setF] = useState({
    name: '', category: '' as Category | '', location: '', bio: '', engagement: '', primary: '' as Platform | '', adult: false, consent: false,
    yt: false, ytHandle: '', ytHours: '', ytShorts: '',
    tt: false, ttHandle: '', ttFollowers: '', ttViews: '',
    ig: false, igHandle: '', igFollowers: '', igPro: false,
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<PlatformResult[] | null>(null);
  const [channel, setChannel] = useState<YouTubeChannelData | null>(null);

  const platformsOn: Platform[] = [f.yt && 'YouTube', f.tt && 'TikTok', f.ig && 'Instagram'].filter(Boolean) as Platform[];

  function validate(): string {
    if (!f.name.trim()) return 'Enter your name.';
    if (!f.category) return 'Choose a content category.';
    if (platformsOn.length === 0) return 'Add at least one social media account.';
    if (f.yt && !cleanHandle(f.ytHandle)) return 'Enter your YouTube @handle.';
    if (f.tt && !cleanHandle(f.ttHandle)) return 'Enter your TikTok @handle.';
    if (f.ig && !cleanHandle(f.igHandle)) return 'Enter your Instagram @handle.';
    for (const [label, v] of [['YouTube watch hours', f.ytHours], ['Shorts views', f.ytShorts], ['TikTok followers', f.ttFollowers], ['TikTok views', f.ttViews], ['Instagram followers', f.igFollowers]] as const) {
      const n = toNum(v);
      if (n !== null && (!Number.isFinite(n) || n < 0 || !Number.isInteger(n))) return `${label} must be a whole number.`;
    }
    const eng = toNum(f.engagement);
    if (eng === null || !Number.isFinite(eng) || eng < 0 || eng > 100) return 'Engagement rate must be between 0 and 100%.';
    if (!f.primary || !platformsOn.includes(f.primary)) return 'Choose your primary platform from the accounts you added.';
    if (!f.consent) return 'Please confirm the accounts are yours and the numbers are accurate.';
    return '';
  }

  async function run(e: FormEvent) {
    e.preventDefault();
    const v = validate();
    setError(v);
    setResults(null);
    if (v) return;
    setRunning(true);
    const out: PlatformResult[] = [];
    let ch: YouTubeChannelData | null = null;
    if (f.yt) {
      const h = cleanHandle(f.ytHandle);
      const { channel: c, error: err } = await fetchChannel(h);
      ch = c;
      out.push(checkYouTube(h, c, err, { watchHours: toNum(f.ytHours), shortsViews: toNum(f.ytShorts) }));
    }
    if (f.tt) out.push(checkTikTok(cleanHandle(f.ttHandle), toNum(f.ttFollowers), toNum(f.ttViews), f.adult));
    if (f.ig) out.push(checkInstagram(cleanHandle(f.igHandle), toNum(f.igFollowers), f.igPro, f.adult));
    setChannel(ch);
    setResults(out);
    setRunning(false);
    setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  const decision = results ? overallDecision(results) : null;

  function publish() {
    if (!results || !decision || !f.primary) return;
    const handle = cleanHandle(f.primary === 'YouTube' ? f.ytHandle : f.primary === 'TikTok' ? f.ttHandle : f.igHandle);
    if (usernameTaken(handle)) {
      setError(`@${handle} is already listed on ADVERE.`);
      return;
    }
    const followers =
      f.primary === 'YouTube' ? channel?.subscribers ?? 0 : f.primary === 'TikTok' ? toNum(f.ttFollowers) ?? 0 : toNum(f.igFollowers) ?? 0;
    const r = addInfluencer({
      name: f.name,
      username: handle,
      biography: f.bio || `${f.category} creator on ${platformsOn.join(', ')}.`,
      category: f.category as Category,
      platform: f.primary,
      followers,
      engagementRate: toNum(f.engagement) ?? 0,
      location: f.location,
      application: {
        status: decision === 'approved-verified' ? 'verified' : 'self-reported',
        checkedAt: new Date().toISOString(),
        youtube: channel ? { channelId: channel.id, title: channel.title, subscribers: channel.subscribers, videos: channel.videos, views: channel.views } : undefined,
      },
    });
    if (!r.ok) {
      setError(r.error);
      return;
    }
    toast({ title: 'Profile published', body: 'You start as “Not yet rated”. Your compliance score builds from brand reviews.' });
    navigate(`/influencers/${r.influencer.id}`);
  }

  return (
    <div className="bg-canvas">
      <PublicNav />
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-[900px] px-5 pb-16 pt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">For creators</p>
          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Apply as an influencer.</h1>
          <p className="mt-4 max-w-xl text-white/60">Connect your accounts. We check them against each platform’s monetisation requirements before brands can find you.</p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-lime" /> YouTube verified live</span>
            <span className="inline-flex items-center gap-2"><Clock size={16} className="text-lime" /> TikTok & Instagram reviewed manually</span>
            <span className="inline-flex items-center gap-2"><BadgeCheck size={16} className="text-lime" /> Start as “Not yet rated”</span>
          </div>
        </div>
      </section>

      <form onSubmit={run} noValidate className="mx-auto -mt-6 max-w-[900px] space-y-5 px-5 pb-24">
        <Section title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">Full name</span><input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label><span className="label">Content category</span>
              <select className="input" value={f.category} onChange={(e) => set('category', e.target.value as Category)}>
                <option value="">Select…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label><span className="label">Location</span><input className="input" value={f.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Vilnius, LT" /></label>
            <label><span className="label">Average engagement rate (%)</span><input className="input" inputMode="decimal" value={f.engagement} onChange={(e) => set('engagement', e.target.value)} placeholder="e.g. 4.5" /></label>
            <label className="sm:col-span-2"><span className="label">Short bio</span><textarea rows={2} className="input" value={f.bio} onChange={(e) => set('bio', e.target.value)} /></label>
          </div>
        </Section>

        <Section title="Your accounts" hint="Add every platform you create on. One qualifying platform is enough.">
          <div className="space-y-3">
            <PlatformToggle label="YouTube" on={f.yt} onChange={(v) => set('yt', v)}>
              <label><span className="label">Channel @handle</span><input className="input" value={f.ytHandle} onChange={(e) => set('ytHandle', e.target.value)} placeholder="@yourchannel" /></label>
              <label><span className="label">Watch hours (12 mo)</span><input className="input" inputMode="numeric" value={f.ytHours} onChange={(e) => set('ytHours', e.target.value)} placeholder="From YouTube Studio" /></label>
              <label><span className="label">Shorts views (90 d)</span><input className="input" inputMode="numeric" value={f.ytShorts} onChange={(e) => set('ytShorts', e.target.value)} placeholder="Optional" /></label>
            </PlatformToggle>
            <PlatformToggle label="TikTok" on={f.tt} onChange={(v) => set('tt', v)}>
              <label><span className="label">@handle</span><input className="input" value={f.ttHandle} onChange={(e) => set('ttHandle', e.target.value)} placeholder="@you" /></label>
              <label><span className="label">Followers</span><input className="input" inputMode="numeric" value={f.ttFollowers} onChange={(e) => set('ttFollowers', e.target.value)} /></label>
              <label><span className="label">Views (last 30 days)</span><input className="input" inputMode="numeric" value={f.ttViews} onChange={(e) => set('ttViews', e.target.value)} /></label>
            </PlatformToggle>
            <PlatformToggle label="Instagram" on={f.ig} onChange={(v) => set('ig', v)}>
              <label><span className="label">@handle</span><input className="input" value={f.igHandle} onChange={(e) => set('igHandle', e.target.value)} placeholder="@you" /></label>
              <label><span className="label">Followers</span><input className="input" inputMode="numeric" value={f.igFollowers} onChange={(e) => set('igFollowers', e.target.value)} /></label>
              <label className="flex items-end gap-2 pb-3 text-sm"><input type="checkbox" checked={f.igPro} onChange={(e) => set('igPro', e.target.checked)} className="h-4 w-4 accent-teal" /> Professional account</label>
            </PlatformToggle>
          </div>
          <label className="mt-5 block sm:w-1/2"><span className="label">Primary platform</span>
            <select className="input" value={f.primary} onChange={(e) => set('primary', e.target.value as Platform)}>
              <option value="">Select…</option>{platformsOn.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
        </Section>

        <Section title="Confirm">
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={f.adult} onChange={(e) => set('adult', e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal" /> I am 18 or older.</label>
          <label className="mt-3 flex items-start gap-3 text-sm"><input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal" /> These accounts are mine and the numbers I entered are accurate. I agree to disclose sponsored content as #ad.</label>
          {error && <p className="mt-4 flex items-center gap-2 rounded-lg bg-danger-light px-3 py-2 text-sm font-medium text-danger"><AlertCircle size={15} /> {error}</p>}
          <button type="submit" disabled={running} className="btn-primary mt-5 w-full py-3.5 text-[15px] sm:w-auto">
            {running ? <><Loader2 size={17} className="animate-spin" /> Checking accounts…</> : <>Run eligibility check <ArrowRight size={17} /></>}
          </button>
        </Section>

        {results && decision && (
          <div id="result" className="scroll-mt-20 space-y-4">
            <div className={`flex items-start gap-4 rounded-2xl p-6 ${DECISION[decision].tone}`}>
              {DECISION[decision].icon}
              <div className="flex-1">
                <p className="text-xl font-extrabold">{DECISION[decision].title}</p>
                <p className="mt-1 text-sm opacity-80">{DECISION[decision].body}</p>
                {(decision === 'approved-verified' || decision === 'approved-pending') && (
                  <button type="button" onClick={publish} className="btn mt-4 bg-ink text-white hover:bg-ink-soft">Publish my ADVERE profile <ArrowRight size={16} /></button>
                )}
              </div>
            </div>

            {channel && (
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5">
                {channel.thumbnailUrl && <img src={channel.thumbnailUrl} alt="" className="h-14 w-14 rounded-full" />}
                <div className="flex-1">
                  <p className="font-bold">{channel.title} <span className="font-normal text-ink-mute">{channel.handle}</span></p>
                  <p className="text-sm text-ink-soft">
                    {channel.subscribers === null ? 'Subscribers hidden' : `${channel.subscribers.toLocaleString('en-GB')} subscribers`} · {channel.videos?.toLocaleString('en-GB')} videos · {channel.views?.toLocaleString('en-GB')} views
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-lime px-2 py-1 text-xs font-semibold"><span className="h-1.5 w-1.5 rounded-full bg-ink" /> Live · YouTube Data API</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {results.map((r) => (
                <div key={r.platform} className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-baseline justify-between">
                    <p className="font-bold">{r.platform} <span className="font-normal text-ink-mute">@{r.handle}</span></p>
                    <span className="text-xs text-ink-mute">{r.programme}</span>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {r.checks.map((c) => (
                      <li key={c.label} className="flex gap-2.5 text-sm">
                        {ICON[c.status]}
                        <div><p className="font-medium">{c.label}</p><p className="text-xs text-ink-mute">{c.detail}</p></div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-mute">
              <CheckCircle2 size={12} className="mr-1 inline text-teal" />verified live ·{' '}
              <CheckCircle2 size={12} className="mr-1 inline text-rose-dark" />self-reported, needs manual review ·{' '}
              Thresholds follow each platform’s published monetisation programme. TikTok and Instagram offer no free public API, so their figures cannot be verified automatically. Passing this check does not guarantee monetisation by the platform.
            </p>
          </div>
        )}
      </form>
      <Footer />
    </div>
  );
}

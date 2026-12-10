import { AlertCircle, ArrowRight, ChevronDown, Info, Sparkles } from 'lucide-react';
import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/AppShell';
import { ComplianceBadge, ExperienceBadge } from '../components/Badges';
import { StarRating } from '../components/StarRating';
import { VideoEvidenceChecker } from '../components/VideoEvidenceChecker';
import { useToast } from '../components/Toast';
import { useStore } from '../services/store';
import { classifyCompliance, compliancePercent, formatPct, previewAfter } from '../lib/scoring';
import { DEMO_INFLUENCER_ID } from '../data/seed';
import type { Platform, Ratings } from '../types';

const PLATFORMS: Platform[] = ['Instagram', 'TikTok', 'YouTube'];
const RATING_LABELS: { key: keyof Ratings; label: string }[] = [
  { key: 'brandGuidelines', label: 'Brand guideline adherence' },
  { key: 'contentQuality', label: 'Content quality' },
  { key: 'communication', label: 'Communication' },
  { key: 'timeliness', label: 'Timeliness' },
  { key: 'satisfaction', label: 'Overall satisfaction' },
];

const today = () => new Date().toISOString().slice(0, 10);
const isWhole = (s: string) => /^\d+$/.test(s.trim());

function Field({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-mute">{hint}</p>}
      {error && <p className="mt-1 flex items-center gap-1 text-xs font-medium text-danger"><AlertCircle size={12} /> {error}</p>}
    </div>
  );
}

export default function SubmitReview() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { influencers, influencerById, stats, submitReview, isDuplicate } = useStore();

  const initialInf = params.get('influencer') && influencerById.has(params.get('influencer')!) ? params.get('influencer')! : '';
  const [form, setForm] = useState({
    companyName: '',
    influencerId: initialInf,
    campaignName: '',
    platform: (initialInf ? influencerById.get(initialInf)!.platform : '') as Platform | '',
    collaborationDate: today(),
    total: '',
    disclosed: '',
    feedback: '',
    evidenceUrl: params.get('evidence') ?? '',
    confirmed: false,
  });
  const [ratings, setRatings] = useState<Ratings>({ brandGuidelines: 0, contentQuality: 0, communication: 0, timeliness: 0, satisfaction: 0 });
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showChecker, setShowChecker] = useState(Boolean(params.get('evidence')));
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.companyName.trim()) e.companyName = 'Company name is required.';
    if (!form.influencerId) e.influencerId = 'Select an influencer.';
    if (!form.campaignName.trim()) e.campaignName = 'Campaign name is required.';
    if (!form.platform) e.platform = 'Select a platform.';
    if (!form.collaborationDate) e.collaborationDate = 'Collaboration date is required.';
    else if (form.collaborationDate > today()) e.collaborationDate = 'Reviews are for completed collaborations — the date cannot be in the future.';
    if (!form.total.trim()) e.total = 'Required.';
    else if (!isWhole(form.total) || Number(form.total) < 1) e.total = 'Must be a positive whole number.';
    else if (Number(form.total) > 1000) e.total = 'Must be 1000 or fewer per campaign.';
    if (!form.disclosed.trim()) e.disclosed = 'Required.';
    else if (!isWhole(form.disclosed)) e.disclosed = 'Must be a non-negative whole number.';
    else if (isWhole(form.total) && Number(form.disclosed) > Number(form.total)) e.disclosed = 'Cannot exceed total sponsored videos.';
    for (const { key } of RATING_LABELS) if (ratings[key] < 1 || ratings[key] > 5) e.ratings = 'Rate every criterion from 1 to 5 stars.';
    if (form.feedback.trim().length < 10) e.feedback = 'Write at least 10 characters of feedback.';
    if (form.evidenceUrl.trim() && !/^https?:\/\/\S+\.\S+/.test(form.evidenceUrl.trim())) e.evidenceUrl = 'Enter a full URL starting with http(s)://';
    if (!form.confirmed) e.confirmed = 'Please confirm the collaboration took place.';
    if (form.companyName.trim() && form.influencerId && form.campaignName.trim() && isDuplicate({ companyName: form.companyName, influencerId: form.influencerId, campaignName: form.campaignName }))
      e.campaignName = 'Your company has already reviewed this campaign with this influencer.';
    return e;
  }, [form, ratings, isDuplicate]);

  const show = (k: string) => (touched ? errors[k] : undefined);

  const totalN = isWhole(form.total) ? Number(form.total) : NaN;
  const disclosedN = isWhole(form.disclosed) ? Number(form.disclosed) : NaN;
  const countsValid = totalN >= 1 && disclosedN >= 0 && disclosedN <= totalN;
  const current = form.influencerId ? stats.get(form.influencerId) : undefined;
  const campaignPct = countsValid ? compliancePercent(disclosedN, totalN) : null;
  const after = current && countsValid ? previewAfter(current, totalN, disclosedN) : null;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setSubmitError('');
    if (Object.keys(errors).length) {
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }
    const result = submitReview({
      companyName: form.companyName,
      influencerId: form.influencerId,
      campaignName: form.campaignName,
      platform: form.platform as Platform,
      collaborationDate: form.collaborationDate,
      totalSponsoredVideos: totalN,
      correctlyDisclosedVideos: disclosedN,
      ratings,
      writtenFeedback: form.feedback,
      evidenceUrl: form.evidenceUrl,
    });
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    const inf = influencerById.get(form.influencerId)!;
    toast({
      title: 'Review submitted',
      body: after ? `${inf.name} is now at ${formatPct(after.compliance)} compliance across ${after.videos} videos (${after.experience}).` : undefined,
    });
    navigate(`/influencers/${inf.id}`);
  }

  function fillDemo() {
    const inf = influencerById.get(DEMO_INFLUENCER_ID)!;
    setForm((f) => ({
      ...f,
      companyName: 'Arcline Audio',
      influencerId: inf.id,
      platform: inf.platform,
      campaignName: 'Holiday Sound Series',
      total: '10',
      disclosed: '4',
      feedback: 'Strong creative output, but six of the ten videos went live without the agreed paid-partnership disclosure.',
      confirmed: true,
    }));
    setRatings({ brandGuidelines: 3, contentQuality: 5, communication: 4, timeliness: 4, satisfaction: 3 });
  }

  return (
    <>
      <PageHeader
        title="Submit a brand review"
        subtitle="Review an influencer after a completed sponsored collaboration. Scores update instantly across ADVERE."
        actions={<button type="button" onClick={fillDemo} className="btn-ghost text-xs"><Sparkles size={14} /> Fill demo example</button>}
      />

      <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-semibold">Collaboration details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Company name" error={show('companyName')}>
                <input className={`input ${show('companyName') ? 'input-error' : ''}`} value={form.companyName} onChange={(e) => set('companyName', e.target.value)} placeholder="e.g. Northwind Apparel" />
              </Field>
              <Field label="Influencer" error={show('influencerId')}>
                <select
                  className={`input ${show('influencerId') ? 'input-error' : ''}`} value={form.influencerId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setForm((f) => ({ ...f, influencerId: id, platform: id ? influencerById.get(id)!.platform : f.platform }));
                  }}
                >
                  <option value="">Select influencer…</option>
                  {[...influencers].sort((a, b) => a.name.localeCompare(b.name)).map((i) => <option key={i.id} value={i.id}>{i.name} (@{i.username})</option>)}
                </select>
              </Field>
              <Field label="Campaign name" error={show('campaignName')}>
                <input className={`input ${show('campaignName') ? 'input-error' : ''}`} value={form.campaignName} onChange={(e) => set('campaignName', e.target.value)} placeholder="e.g. Spring Launch 2026" />
              </Field>
              <Field label="Social media platform" error={show('platform')}>
                <select className={`input ${show('platform') ? 'input-error' : ''}`} value={form.platform} onChange={(e) => set('platform', e.target.value as Platform)}>
                  <option value="">Select platform…</option>
                  {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Collaboration date" error={show('collaborationDate')}>
                <input type="date" max={today()} className={`input ${show('collaborationDate') ? 'input-error' : ''}`} value={form.collaborationDate} onChange={(e) => set('collaborationDate', e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="font-semibold">Advertising disclosure</h2>
            <p className="mt-1 text-sm text-ink-soft">Count every sponsored video in this campaign and how many met your disclosure requirements.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Sponsored videos in campaign" error={show('total')}>
                <input inputMode="numeric" className={`input ${show('total') ? 'input-error' : ''}`} value={form.total} onChange={(e) => set('total', e.target.value)} placeholder="e.g. 10" />
              </Field>
              <Field label="Correctly disclosed videos" error={show('disclosed')}>
                <input inputMode="numeric" className={`input ${show('disclosed') ? 'input-error' : ''}`} value={form.disclosed} onChange={(e) => set('disclosed', e.target.value)} placeholder="e.g. 9" />
              </Field>
            </div>
            {countsValid && <p className="mt-3 text-sm text-ink-soft">{totalN - disclosedN} video{totalN - disclosedN === 1 ? '' : 's'} did not meet your disclosure requirements.</p>}
          </section>

          <section className="card p-6">
            <h2 className="font-semibold">Performance ratings</h2>
            <p className="mt-1 text-sm text-ink-soft">These scores are shown separately and never affect advertising compliance.</p>
            <div className="mt-3 divide-y divide-line">
              {RATING_LABELS.map(({ key, label }) => (
                <StarRating key={key} label={label} value={ratings[key]} onChange={(v) => setRatings((r) => ({ ...r, [key]: v }))} />
              ))}
            </div>
            {show('ratings') && <p className="mt-2 flex items-center gap-1 text-xs font-medium text-danger"><AlertCircle size={12} /> {errors.ratings}</p>}
          </section>

          <section className="card p-6">
            <h2 className="font-semibold">Feedback &amp; evidence</h2>
            <div className="mt-5 space-y-4">
              <Field label="Written feedback" error={show('feedback')}>
                <textarea rows={4} className={`input ${show('feedback') ? 'input-error' : ''}`} value={form.feedback} onChange={(e) => set('feedback', e.target.value)} placeholder="How did the collaboration go? Were disclosures handled as agreed?" />
              </Field>
              <Field label="Link to sponsored content (optional)" error={show('evidenceUrl')} hint="Any public URL. YouTube links can be checked below.">
                <input className={`input ${show('evidenceUrl') ? 'input-error' : ''}`} value={form.evidenceUrl} onChange={(e) => set('evidenceUrl', e.target.value)} placeholder="https://…" />
              </Field>
              <div className="rounded-lg border border-line">
                <button type="button" onClick={() => setShowChecker((v) => !v)} className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold">
                  Check a YouTube video with the Video Evidence Checker
                  <ChevronDown size={16} className={`transition-transform ${showChecker ? 'rotate-180' : ''}`} />
                </button>
                {showChecker && (
                  <div className="border-t border-line p-4">
                    <VideoEvidenceChecker compact initialUrl={form.evidenceUrl} onUseEvidence={(url) => set('evidenceUrl', url)} />
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="card p-6">
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={form.confirmed} onChange={(e) => set('confirmed', e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal" />
              <span className="text-sm">
                I confirm that my company actually worked with this influencer on the campaign described above.
                <span className="mt-1 block text-xs text-ink-mute">Prototype: company identity verification is simulated. Reviews submitted here are labelled “Simulated verification”, not verified partnerships.</span>
              </span>
            </label>
            {show('confirmed') && <p className="mt-2 flex items-center gap-1 text-xs font-medium text-danger"><AlertCircle size={12} /> {errors.confirmed}</p>}
          </section>
        </div>

        {/* Live preview */}
        <aside className="xl:sticky xl:top-8 xl:self-start">
          <div className="card p-5">
            <h2 className="font-semibold">Live preview</h2>
            <div className="mt-4 space-y-4">
              <div className="rounded-lg bg-canvas p-4">
                <p className="text-xs font-medium text-ink-mute">Campaign advertising compliance</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="text-2xl font-bold tabular-nums">{campaignPct === null ? '—' : formatPct(campaignPct)}</p>
                  {campaignPct !== null && <ComplianceBadge cls={classifyCompliance(campaignPct)} />}
                </div>
                {countsValid && <p className="text-xs text-ink-mute">{disclosedN} of {totalN} videos correctly disclosed</p>}
              </div>

              {current ? (
                <div className="rounded-lg border border-line p-4">
                  <p className="text-xs font-medium text-ink-mute">{influencerById.get(form.influencerId)!.name} — overall compliance</p>
                  <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                    <div>
                      <p className="text-lg font-bold tabular-nums">{current.compliance === null ? '—' : formatPct(current.compliance)}</p>
                      <p className="text-[11px] text-ink-mute">{current.disclosedVideos}/{current.reviewedVideos} videos</p>
                    </div>
                    <ArrowRight size={16} className="text-ink-mute" />
                    <div>
                      <p className="text-lg font-bold tabular-nums text-teal">{after ? formatPct(after.compliance) : '—'}</p>
                      <p className="text-[11px] text-ink-mute">{after ? `${after.disclosed}/${after.videos} videos` : 'enter counts'}</p>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="text-xs font-medium text-ink-mute">Experience category</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <ExperienceBadge exp={current.experience} />
                      <ArrowRight size={14} className="text-ink-mute" />
                      {after ? <ExperienceBadge exp={after.experience} /> : <span className="text-xs text-ink-mute">—</span>}
                    </div>
                    {after && after.experience !== current.experience && (
                      <p className="mt-2 rounded-md bg-blush px-2 py-1.5 text-xs font-medium text-ink">Category will change: {current.experience} → {after.experience}</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-line p-4 text-sm text-ink-mute">Select an influencer to preview the updated score.</p>
              )}
            </div>

            {submitError && <p className="mt-4 rounded-md bg-danger-light px-3 py-2 text-sm font-medium text-danger">{submitError}</p>}
            <button type="submit" className="btn-primary mt-4 w-full py-3">Submit review</button>
            <p className="mt-3 flex items-start gap-1.5 text-xs text-ink-mute">
              <Info size={13} className="mt-0.5 shrink-0" /> Saved in this browser (local demo mode). Compliance scores are brand-submitted assessments, not legal certification.
            </p>
          </div>
        </aside>
      </form>
    </>
  );
}

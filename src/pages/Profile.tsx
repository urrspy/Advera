import { ArrowLeft, BadgeCheck, Clock, Info, MapPin, PenSquare } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { ComplianceBadge, ComplianceCell, ExperienceBadge, PlatformTag } from '../components/Badges';
import { MetricBar, ScoreRing } from '../components/ScoreRing';
import { VideoEvidenceChecker } from '../components/VideoEvidenceChecker';
import { useStore } from '../services/store';
import { EXPERIENCE_RANGES, formatFollowers } from '../lib/scoring';
import { campaignCompliance, fmtDate } from '../lib/format';

export default function Profile() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { influencerById, stats, collaborations, reviewByCollab, brandById } = useStore();
  const inf = influencerById.get(id);

  if (!inf) {
    return (
      <div className="card p-12 text-center">
        <p className="font-semibold">Influencer not found</p>
        <Link to="/discover" className="btn-secondary mt-4">Back to directory</Link>
      </div>
    );
  }
  const s = stats.get(inf.id)!;
  const history = collaborations.filter((c) => c.influencerId === inf.id).sort((a, b) => b.collaborationDate.localeCompare(a.collaborationDate) || b.createdAt.localeCompare(a.createdAt));
  const reviewLink = `/review?influencer=${inf.id}`;

  return (
    <>
      <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/discover'))} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header */}
      <section className="card p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <Avatar name={inf.name} size={72} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{inf.name}</h1>
                <ComplianceBadge cls={s.complianceClass} />
              </div>
              <p className="mt-0.5 text-sm text-ink-soft">@{inf.username}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
                <PlatformTag platform={inf.platform} />
                <span>{inf.category}</span>
                <span className="inline-flex items-center gap-1"><MapPin size={13} /> {inf.location}</span>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">{inf.biography}</p>
              {inf.application && (
                <p className={`mt-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${inf.application.status === 'verified' ? 'bg-lime text-ink' : 'bg-amber-50 text-rose-dark'}`}>
                  {inf.application.status === 'verified' ? <BadgeCheck size={14} /> : <Clock size={14} />}
                  {inf.application.status === 'verified'
                    ? `Applied via ADVERE · YouTube channel verified${inf.application.youtube?.subscribers != null ? ` (${inf.application.youtube.subscribers.toLocaleString('en-GB')} subscribers)` : ''}`
                    : 'Applied via ADVERE · self-reported, pending manual review'}
                </p>
              )}
            </div>
          </div>
          <Link to={reviewLink} className="btn-primary shrink-0"><PenSquare size={16} /> Submit a review</Link>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
          {[
            { k: 'Followers', v: formatFollowers(inf.followers) },
            { k: 'Engagement rate', v: `${inf.engagementRate.toFixed(1)}%` },
            { k: 'Recorded sponsored videos', v: String(s.reviewedVideos) },
            { k: 'Experience', v: <ExperienceBadge exp={s.experience} />, hint: EXPERIENCE_RANGES[s.experience] },
          ].map((m) => (
            <div key={m.k} className="bg-white p-4">
              <dt className="text-xs text-ink-mute">{m.k}</dt>
              <dd className="mt-1 text-lg font-bold">{m.v}</dd>
              {m.hint && <dd className="text-xs text-ink-mute">{m.hint}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Compliance */}
        <section className="card p-6">
          <h2 className="font-semibold">Advertising compliance</h2>
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            <ScoreRing pct={s.compliance} cls={s.complianceClass} />
            <dl className="grid w-full flex-1 grid-cols-2 gap-3">
              <div className="rounded-lg bg-teal-light p-3"><dt className="text-xs text-teal">Correctly disclosed</dt><dd className="text-xl font-bold tabular-nums text-teal">{s.disclosedVideos}</dd></div>
              <div className="rounded-lg bg-danger-light p-3"><dt className="text-xs text-danger">Did not meet requirements</dt><dd className="text-xl font-bold tabular-nums text-danger">{s.undisclosedVideos}</dd></div>
              <div className="rounded-lg bg-canvas p-3"><dt className="text-xs text-ink-mute">Reviewed sponsored videos</dt><dd className="text-xl font-bold tabular-nums">{s.reviewedVideos}</dd></div>
              <div className="rounded-lg bg-canvas p-3"><dt className="text-xs text-ink-mute">Brand reviews</dt><dd className="text-xl font-bold tabular-nums">{s.reviewCount}</dd></div>
            </dl>
          </div>
          <p className="mt-5 flex items-start gap-2 text-xs text-ink-mute">
            <Info size={14} className="mt-0.5 shrink-0" />
            Based on {s.reviewedVideos} sponsored videos assessed in {s.reviewCount} brand review{s.reviewCount === 1 ? '' : 's'}. Brand-submitted assessments, not an official legal certification.
          </p>
        </section>

        {/* Performance */}
        <section className="card p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Collaboration performance</h2>
            <span className="text-sm text-ink-soft">Overall <span className="font-bold text-ink">{s.performance.overall === null ? '—' : `${Math.round(s.performance.overall)}%`}</span></span>
          </div>
          <div className="mt-5 space-y-4">
            <MetricBar label="Brand guideline adherence" value={s.performance.brandGuidelines} />
            <MetricBar label="Content quality" value={s.performance.contentQuality} />
            <MetricBar label="Communication" value={s.performance.communication} />
            <MetricBar label="Timeliness" value={s.performance.timeliness} />
            <MetricBar label="Overall satisfaction" value={s.performance.satisfaction} />
          </div>
          <p className="mt-5 text-xs text-ink-mute">Average star rating ÷ 5 × 100. Measured separately — performance never changes the compliance score.</p>
        </section>
      </div>

      {/* History */}
      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-5 pb-3">
          <h2 className="font-semibold">Brand collaborations &amp; reviews</h2>
          <span className="text-sm text-ink-mute">{history.length} recorded</span>
        </div>
        {history.length === 0 ? (
          <div className="border-t border-line p-10 text-center">
            <p className="font-semibold">Not yet rated</p>
            <p className="mt-1 text-sm text-ink-soft">No brand has reviewed a collaboration with {inf.name.split(' ')[0]} yet.</p>
            <Link to={reviewLink} className="btn-primary mt-4">Submit the first review</Link>
          </div>
        ) : (
          <ul className="divide-y divide-line border-t border-line">
            {history.map((c) => {
              const r = reviewByCollab.get(c.id);
              const { pct, cls } = campaignCompliance(c);
              return (
                <li key={c.id} className="grid gap-4 p-5 md:grid-cols-[1.1fr_0.8fr_1.6fr]">
                  <div>
                    <p className="font-semibold">{brandById.get(c.brandId)?.name}</p>
                    <p className="text-sm text-ink-soft">{c.campaignName}</p>
                    <p className="mt-1 text-xs text-ink-mute">{fmtDate(c.collaborationDate)} · {c.platform}</p>
                    <p className="mt-1 text-xs">
                      {r?.verification === 'simulated'
                        ? <span className="rounded bg-blush px-1.5 py-0.5 font-medium text-ink">Simulated verification</span>
                        : <span className="text-ink-mute">Fictional demo record</span>}
                    </p>
                  </div>
                  <div>
                    <ComplianceCell pct={pct} cls={cls} videos={c.totalSponsoredVideos} />
                    <p className="mt-1 text-xs text-ink-mute">{c.correctlyDisclosedVideos} of {c.totalSponsoredVideos} correctly disclosed</p>
                  </div>
                  <div>
                    {r && (
                      <>
                        <p className="text-sm leading-relaxed text-ink-soft">“{r.writtenFeedback}”</p>
                        <p className="mt-2 text-xs text-ink-mute">
                          Guidelines {r.ratings.brandGuidelines}/5 · Quality {r.ratings.contentQuality}/5 · Communication {r.ratings.communication}/5 · Timeliness {r.ratings.timeliness}/5 · Satisfaction {r.ratings.satisfaction}/5
                        </p>
                        {r.evidenceUrl && (
                          <a href={r.evidenceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs font-medium text-teal hover:underline">Evidence link</a>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="mt-6">
        <VideoEvidenceChecker
          onUseEvidence={(url) => navigate(`${reviewLink}&evidence=${encodeURIComponent(url)}`)}
          useLabel="Use in a review of this influencer"
        />
        <p className="mt-2 text-xs text-ink-mute">Live YouTube metadata is shown for evidence only and is never attached to this profile’s compliance score.</p>
      </div>
    </>
  );
}

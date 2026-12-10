/**
 * Automated creator eligibility check for "Apply as influencer".
 * Thresholds mirror the platforms' published monetisation programmes (checked Dec 2026):
 *  - YouTube Partner Program: 1,000 subscribers + 4,000 watch hours (12 mo) or 10M Shorts views (90 d)
 *    (expanded tier: 500 subscribers + 3 uploads in 90 d + 3,000 watch hours or 3M Shorts views)
 *  - TikTok Creator Rewards: 18+, 10,000 followers, 100,000 views in the last 30 days
 *  - Instagram Creator Marketplace (brand partnerships): 18+, professional public account, 1,000 followers
 * Only YouTube subscriber and upload counts can be verified live (YouTube Data API).
 * Everything else is self-reported and flagged for manual review.
 */
export type CheckStatus = 'pass' | 'fail' | 'self-pass' | 'unknown';

export interface Check { label: string; status: CheckStatus; detail: string }

export interface PlatformResult {
  platform: 'YouTube' | 'TikTok' | 'Instagram';
  handle: string;
  programme: string;
  checks: Check[];
  /** verified = every passing check is live-verified; self-reported = passes rely on applicant data */
  outcome: 'verified' | 'self-reported' | 'not-eligible' | 'incomplete';
}

export interface YouTubeChannelData {
  id: string;
  handle: string;
  title: string;
  subscribers: number | null;
  subscribersHidden: boolean;
  videos: number | null;
  views: number | null;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  country: string | null;
}

export const RULES = {
  youtube: { subs: 1000, uploads: 3, watchHours: 4000, shortsViews: 10_000_000 },
  tiktok: { followers: 10_000, views30d: 100_000 },
  instagram: { followers: 1000 },
} as const;

const fmt = (n: number) => n.toLocaleString('en-GB');

function outcomeOf(checks: Check[]): PlatformResult['outcome'] {
  if (checks.some((c) => c.status === 'fail')) return 'not-eligible';
  if (checks.some((c) => c.status === 'unknown')) return 'incomplete';
  return checks.every((c) => c.status === 'pass') ? 'verified' : 'self-reported';
}

export function checkYouTube(
  handle: string,
  channel: YouTubeChannelData | null,
  lookupError: string | null,
  selfReported: { watchHours: number | null; shortsViews: number | null },
): PlatformResult {
  const checks: Check[] = [];
  if (!channel) {
    checks.push({ label: 'Channel exists', status: lookupError?.startsWith('No YouTube channel') ? 'fail' : 'unknown', detail: lookupError ?? 'Not checked' });
  } else {
    checks.push({ label: 'Channel exists', status: 'pass', detail: `Found “${channel.title}” via YouTube Data API` });
    if (channel.subscribers === null) {
      checks.push({ label: `≥ ${fmt(RULES.youtube.subs)} subscribers`, status: 'unknown', detail: 'Subscriber count is hidden on this channel' });
    } else {
      checks.push({
        label: `≥ ${fmt(RULES.youtube.subs)} subscribers`,
        status: channel.subscribers >= RULES.youtube.subs ? 'pass' : 'fail',
        detail: `${fmt(channel.subscribers)} subscribers (live)`,
      });
    }
    checks.push({
      label: `≥ ${RULES.youtube.uploads} public videos`,
      status: (channel.videos ?? 0) >= RULES.youtube.uploads ? 'pass' : 'fail',
      detail: `${fmt(channel.videos ?? 0)} public videos (live)`,
    });
  }
  const wh = selfReported.watchHours, sv = selfReported.shortsViews;
  if (wh === null && sv === null) {
    checks.push({ label: '4,000 watch hours or 10M Shorts views', status: 'unknown', detail: 'Not provided (private YouTube Studio data)' });
  } else {
    const ok = (wh ?? 0) >= RULES.youtube.watchHours || (sv ?? 0) >= RULES.youtube.shortsViews;
    checks.push({
      label: '4,000 watch hours or 10M Shorts views',
      status: ok ? 'self-pass' : 'fail',
      detail: `Self-reported: ${wh !== null ? `${fmt(wh)} watch hours` : ''}${wh !== null && sv !== null ? ', ' : ''}${sv !== null ? `${fmt(sv)} Shorts views` : ''}`,
    });
  }
  return { platform: 'YouTube', handle, programme: 'YouTube Partner Program', checks, outcome: outcomeOf(checks) };
}

export function checkTikTok(handle: string, followers: number | null, views30d: number | null, adult: boolean): PlatformResult {
  const checks: Check[] = [
    { label: 'Age 18+', status: adult ? 'self-pass' : 'fail', detail: adult ? 'Confirmed by applicant' : 'Applicant must be 18 or older' },
    followers === null
      ? { label: `≥ ${fmt(RULES.tiktok.followers)} followers`, status: 'unknown', detail: 'Not provided' }
      : { label: `≥ ${fmt(RULES.tiktok.followers)} followers`, status: followers >= RULES.tiktok.followers ? 'self-pass' : 'fail', detail: `Self-reported: ${fmt(followers)}` },
    views30d === null
      ? { label: `≥ ${fmt(RULES.tiktok.views30d)} views (30 days)`, status: 'unknown', detail: 'Not provided' }
      : { label: `≥ ${fmt(RULES.tiktok.views30d)} views (30 days)`, status: views30d >= RULES.tiktok.views30d ? 'self-pass' : 'fail', detail: `Self-reported: ${fmt(views30d)}` },
  ];
  return { platform: 'TikTok', handle, programme: 'TikTok Creator Rewards', checks, outcome: outcomeOf(checks) };
}

export function checkInstagram(handle: string, followers: number | null, professional: boolean, adult: boolean): PlatformResult {
  const checks: Check[] = [
    { label: 'Age 18+', status: adult ? 'self-pass' : 'fail', detail: adult ? 'Confirmed by applicant' : 'Applicant must be 18 or older' },
    { label: 'Professional (creator/business) account', status: professional ? 'self-pass' : 'fail', detail: professional ? 'Confirmed by applicant' : 'Switch to a professional account first' },
    followers === null
      ? { label: `≥ ${fmt(RULES.instagram.followers)} followers`, status: 'unknown', detail: 'Not provided' }
      : { label: `≥ ${fmt(RULES.instagram.followers)} followers`, status: followers >= RULES.instagram.followers ? 'self-pass' : 'fail', detail: `Self-reported: ${fmt(followers)}` },
  ];
  return { platform: 'Instagram', handle, programme: 'Instagram Creator Marketplace', checks, outcome: outcomeOf(checks) };
}

export type OverallDecision = 'approved-verified' | 'approved-pending' | 'not-eligible' | 'incomplete';

/** Approved if at least one platform qualifies. "Verified" only when a platform's live-checkable criteria all passed live. */
export function overallDecision(results: PlatformResult[]): OverallDecision {
  if (results.length === 0) return 'incomplete';
  const ytLiveOk = results.some(
    (r) => r.platform === 'YouTube' && r.outcome === 'self-reported' && r.checks.filter((c) => c.status === 'pass').length >= 3,
  );
  if (results.some((r) => r.outcome === 'verified') || ytLiveOk) return 'approved-verified';
  if (results.some((r) => r.outcome === 'self-reported')) return 'approved-pending';
  if (results.some((r) => r.outcome === 'incomplete')) return 'incomplete';
  return 'not-eligible';
}

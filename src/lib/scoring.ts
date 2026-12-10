import type {
  Collaboration, ComplianceClass, ExperienceCategory, InfluencerStats,
  PerformanceScores, Ratings, Review,
} from '../types';

/** Experience is based only on RECORDED sponsored videos on ADVERE. */
export function experienceFor(videos: number): ExperienceCategory {
  if (videos <= 10) return 'Beginner';
  if (videos <= 25) return 'Emerging';
  if (videos <= 50) return 'Experienced';
  if (videos <= 100) return 'Professional';
  return 'Expert';
}

export const EXPERIENCE_ORDER: ExperienceCategory[] = ['Beginner', 'Emerging', 'Experienced', 'Professional', 'Expert'];

export const EXPERIENCE_RANGES: Record<ExperienceCategory, string> = {
  Beginner: '0–10 videos',
  Emerging: '11–25 videos',
  Experienced: '26–50 videos',
  Professional: '51–100 videos',
  Expert: '101+ videos',
};

/** Video-weighted compliance: total disclosed / total reviewed × 100. Null when nothing reviewed. */
export function compliancePercent(disclosed: number, total: number): number | null {
  if (total <= 0) return null;
  return (disclosed / total) * 100;
}

export function classifyCompliance(pct: number | null): ComplianceClass {
  if (pct === null) return 'Not yet rated';
  if (pct >= 90) return 'Excellent';
  if (pct >= 75) return 'Reliable';
  if (pct >= 50) return 'Moderate risk';
  return 'High risk';
}

export function formatPct(pct: number | null, digits = 1): string {
  if (pct === null) return 'Not yet rated';
  const r = Number(pct.toFixed(digits));
  return `${Number.isInteger(r) ? r.toFixed(0) : r.toFixed(digits)}%`;
}

const RATING_KEYS: (keyof Ratings)[] = ['brandGuidelines', 'contentQuality', 'communication', 'timeliness', 'satisfaction'];

/** Performance score = (average rating / 5) × 100, per criterion. Independent of compliance. */
export function performanceScores(reviews: Review[]): PerformanceScores {
  const empty: PerformanceScores = {
    brandGuidelines: null, contentQuality: null, communication: null, timeliness: null, satisfaction: null, overall: null,
  };
  if (reviews.length === 0) return empty;
  const out = { ...empty };
  let sum = 0;
  for (const k of RATING_KEYS) {
    const avg = reviews.reduce((s, r) => s + r.ratings[k], 0) / reviews.length;
    out[k] = (avg / 5) * 100;
    sum += out[k] as number;
  }
  out.overall = sum / RATING_KEYS.length;
  return out;
}

export function computeStats(collabs: Collaboration[], reviews: Review[]): InfluencerStats {
  // de-duplicate collaborations by id so nothing is double counted
  const unique = Array.from(new Map(collabs.map((c) => [c.id, c])).values());
  const reviewedVideos = unique.reduce((s, c) => s + c.totalSponsoredVideos, 0);
  const disclosedVideos = unique.reduce((s, c) => s + c.correctlyDisclosedVideos, 0);
  const compliance = compliancePercent(disclosedVideos, reviewedVideos);
  return {
    reviewedVideos,
    disclosedVideos,
    undisclosedVideos: reviewedVideos - disclosedVideos,
    compliance,
    complianceClass: classifyCompliance(compliance),
    experience: experienceFor(reviewedVideos),
    collaborationCount: unique.length,
    reviewCount: reviews.length,
    performance: performanceScores(reviews),
  };
}

/** Preview what an influencer's stats would become after adding one campaign. */
export function previewAfter(stats: InfluencerStats, total: number, disclosed: number) {
  const videos = stats.reviewedVideos + total;
  const ok = stats.disclosedVideos + disclosed;
  const compliance = compliancePercent(ok, videos);
  return { videos, disclosed: ok, compliance, experience: experienceFor(videos), complianceClass: classifyCompliance(compliance) };
}

export function normalise(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

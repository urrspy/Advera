import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Brand, Collaboration, DataSet, Influencer, InfluencerStats, NewInfluencerInput, Review, ReviewInput } from '../types';
import { computeStats, normalise } from '../lib/scoring';
import { loadData, resetData, saveData } from './localStore';

export type SubmitResult = { ok: true; collaboration: Collaboration } | { ok: false; error: string };
export type AddInfluencerResult = { ok: true; influencer: Influencer } | { ok: false; error: string };

interface StoreValue extends DataSet {
  stats: Map<string, InfluencerStats>;
  brandById: Map<string, Brand>;
  influencerById: Map<string, Influencer>;
  reviewByCollab: Map<string, Review>;
  submitReview: (input: ReviewInput) => SubmitResult;
  isDuplicate: (input: Pick<ReviewInput, 'companyName' | 'influencerId' | 'campaignName'>) => boolean;
  addInfluencer: (input: NewInfluencerInput) => AddInfluencerResult;
  usernameTaken: (username: string) => boolean;
  reset: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

function uid(prefix: string): string {
  const rnd = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rnd}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataSet>(() => loadData());

  const derived = useMemo(() => {
    const brandById = new Map(data.brands.map((b) => [b.id, b]));
    const influencerById = new Map(data.influencers.map((i) => [i.id, i]));
    const reviewByCollab = new Map(data.reviews.map((r) => [r.collaborationId, r]));
    const stats = new Map<string, InfluencerStats>();
    for (const inf of data.influencers) {
      const collabs = data.collaborations.filter((c) => c.influencerId === inf.id);
      const ids = new Set(collabs.map((c) => c.id));
      stats.set(inf.id, computeStats(collabs, data.reviews.filter((r) => ids.has(r.collaborationId))));
    }
    return { brandById, influencerById, reviewByCollab, stats };
  }, [data]);

  const isDuplicate = useCallback<StoreValue['isDuplicate']>(
    ({ companyName, influencerId, campaignName }) => {
      const brand = data.brands.find((b) => normalise(b.name) === normalise(companyName));
      if (!brand) return false;
      return data.collaborations.some(
        (c) => c.influencerId === influencerId && c.brandId === brand.id && normalise(c.campaignName) === normalise(campaignName),
      );
    },
    [data],
  );

  const submitReview = useCallback<StoreValue['submitReview']>(
    (input) => {
      if (!derived.influencerById.has(input.influencerId)) return { ok: false, error: 'Selected influencer does not exist.' };
      if (!Number.isInteger(input.totalSponsoredVideos) || input.totalSponsoredVideos < 1)
        return { ok: false, error: 'Total sponsored videos must be a positive whole number.' };
      if (!Number.isInteger(input.correctlyDisclosedVideos) || input.correctlyDisclosedVideos < 0)
        return { ok: false, error: 'Correctly disclosed videos must be a non-negative whole number.' };
      if (input.correctlyDisclosedVideos > input.totalSponsoredVideos)
        return { ok: false, error: 'Correctly disclosed videos cannot exceed total sponsored videos.' };
      if (Object.values(input.ratings).some((r) => !Number.isInteger(r) || r < 1 || r > 5))
        return { ok: false, error: 'All ratings must be between 1 and 5.' };
      if (isDuplicate(input)) return { ok: false, error: 'This company has already reviewed this campaign with this influencer.' };

      const now = new Date().toISOString();
      let brand = data.brands.find((b) => normalise(b.name) === normalise(input.companyName));
      const brands = [...data.brands];
      if (!brand) {
        brand = { id: uid('br'), name: input.companyName.trim(), industry: 'Not specified', createdAt: now };
        brands.push(brand);
      }
      const collaboration: Collaboration = {
        id: uid('col'),
        influencerId: input.influencerId,
        brandId: brand.id,
        campaignName: input.campaignName.trim(),
        platform: input.platform,
        totalSponsoredVideos: input.totalSponsoredVideos,
        correctlyDisclosedVideos: input.correctlyDisclosedVideos,
        collaborationDate: input.collaborationDate,
        createdAt: now,
      };
      const review: Review = {
        id: uid('rev'),
        collaborationId: collaboration.id,
        ratings: input.ratings,
        writtenFeedback: input.writtenFeedback.trim(),
        evidenceUrl: input.evidenceUrl?.trim() || undefined,
        verification: 'simulated',
        createdAt: now,
      };
      const next: DataSet = {
        ...data,
        brands,
        collaborations: [...data.collaborations, collaboration],
        reviews: [...data.reviews, review],
      };
      saveData(next);
      setData(next);
      return { ok: true, collaboration };
    },
    [data, derived.influencerById, isDuplicate],
  );

  const usernameTaken = useCallback(
    (username: string) => data.influencers.some((i) => i.username.toLowerCase() === username.trim().replace(/^@/, '').toLowerCase()),
    [data],
  );

  /** New creators start with no collaborations: "Not yet rated", Beginner. Trust is earned through brand reviews. */
  const addInfluencer = useCallback<StoreValue['addInfluencer']>(
    (input) => {
      const username = input.username.trim().replace(/^@/, '');
      if (!input.name.trim() || !username) return { ok: false, error: 'Name and handle are required.' };
      if (usernameTaken(username)) return { ok: false, error: `@${username} is already listed on ADVERE.` };
      if (!Number.isFinite(input.followers) || input.followers < 0) return { ok: false, error: 'Invalid follower count.' };
      if (!Number.isFinite(input.engagementRate) || input.engagementRate < 0 || input.engagementRate > 100)
        return { ok: false, error: 'Engagement rate must be between 0 and 100%.' };
      const influencer: Influencer = {
        id: uid('inf'),
        name: input.name.trim(),
        username,
        biography: input.biography.trim(),
        category: input.category,
        platform: input.platform,
        followers: Math.round(input.followers),
        engagementRate: input.engagementRate,
        location: input.location.trim() || 'Not specified',
        createdAt: new Date().toISOString(),
        application: input.application,
      };
      const next: DataSet = { ...data, influencers: [...data.influencers, influencer] };
      saveData(next);
      setData(next);
      return { ok: true, influencer };
    },
    [data, usernameTaken],
  );

  const reset = useCallback(() => setData(resetData()), []);

  const value: StoreValue = { ...data, ...derived, submitReview, isDuplicate, addInfluencer, usernameTaken, reset };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}

/** Aggregate statistics used by landing page and dashboard. */
export function usePlatformStats() {
  const { influencers, collaborations, reviews, stats } = useStore();
  return useMemo(() => {
    const totalVideos = collaborations.reduce((s, c) => s + c.totalSponsoredVideos, 0);
    const disclosed = collaborations.reduce((s, c) => s + c.correctlyDisclosedVideos, 0);
    const rated = influencers.filter((i) => stats.get(i.id)!.compliance !== null);
    const highRisk = rated.filter((i) => stats.get(i.id)!.complianceClass === 'High risk').length;
    return {
      influencerCount: influencers.length,
      totalVideos,
      reviewCount: reviews.length,
      /** Video-weighted platform average (all disclosed / all reviewed). */
      avgCompliance: totalVideos ? (disclosed / totalVideos) * 100 : null,
      highRisk,
      ratedCount: rated.length,
    };
  }, [influencers, collaborations, reviews, stats]);
}

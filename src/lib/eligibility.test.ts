import { describe, expect, it } from 'vitest';
import { checkInstagram, checkTikTok, checkYouTube, overallDecision } from './eligibility';

const ch = (subs: number | null, videos: number) => ({
  id: 'UC1', handle: '@x', title: 'X', subscribers: subs, subscribersHidden: subs === null, videos, views: 1, thumbnailUrl: null, publishedAt: null, country: null,
});

describe('eligibility', () => {
  it('YouTube with live subs + self-reported watch hours is approved as verified channel', () => {
    const r = checkYouTube('x', ch(5000, 40), null, { watchHours: 5000, shortsViews: null });
    expect(r.outcome).toBe('self-reported');
    expect(overallDecision([r])).toBe('approved-verified');
  });
  it('YouTube below 1,000 subscribers is not eligible', () => {
    const r = checkYouTube('x', ch(400, 40), null, { watchHours: 5000, shortsViews: null });
    expect(overallDecision([r])).toBe('not-eligible');
  });
  it('TikTok self-reported pass is pending review', () => {
    expect(overallDecision([checkTikTok('t', 20000, 150000, true)])).toBe('approved-pending');
  });
  it('under 18 fails', () => {
    expect(checkInstagram('i', 5000, true, false).outcome).toBe('not-eligible');
  });
  it('one qualifying platform is enough', () => {
    expect(overallDecision([checkTikTok('t', 50, 10, true), checkInstagram('i', 2000, true, true)])).toBe('approved-pending');
  });
});

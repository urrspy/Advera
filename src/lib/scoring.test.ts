import { describe, expect, it } from 'vitest';
import { classifyCompliance, compliancePercent, computeStats, experienceFor, previewAfter } from './scoring';
import type { Collaboration } from '../types';

const c = (id: string, total: number, ok: number): Collaboration => ({
  id, influencerId: 'x', brandId: 'b', campaignName: id, platform: 'YouTube',
  totalSponsoredVideos: total, correctlyDisclosedVideos: ok, collaborationDate: '2026-01-01', createdAt: '',
});

describe('compliance', () => {
  it('weights by videos, not by campaign average', () => {
    const s = computeStats([c('a', 10, 9), c('b', 2, 1)], []);
    expect(s.compliance).toBeCloseTo(83.333, 2); // 10/12, not (90+50)/2 = 70
  });
  it('returns null (Not yet rated) with no reviewed videos', () => {
    expect(compliancePercent(0, 0)).toBeNull();
    expect(classifyCompliance(null)).toBe('Not yet rated');
  });
  it('classifies thresholds', () => {
    expect(classifyCompliance(90)).toBe('Excellent');
    expect(classifyCompliance(89.9)).toBe('Reliable');
    expect(classifyCompliance(75)).toBe('Reliable');
    expect(classifyCompliance(50)).toBe('Moderate risk');
    expect(classifyCompliance(49.9)).toBe('High risk');
  });
  it('does not double count duplicate collaboration records', () => {
    const s = computeStats([c('a', 10, 9), c('a', 10, 9)], []);
    expect(s.reviewedVideos).toBe(10);
  });
});

describe('experience', () => {
  it('maps boundaries', () => {
    expect(experienceFor(0)).toBe('Beginner');
    expect(experienceFor(10)).toBe('Beginner');
    expect(experienceFor(11)).toBe('Emerging');
    expect(experienceFor(25)).toBe('Emerging');
    expect(experienceFor(26)).toBe('Experienced');
    expect(experienceFor(50)).toBe('Experienced');
    expect(experienceFor(51)).toBe('Professional');
    expect(experienceFor(100)).toBe('Professional');
    expect(experienceFor(101)).toBe('Expert');
  });
});

describe('demo scenario', () => {
  it('50 videos / 48 disclosed + campaign 10 / 4 → 60 / 52 = 86.7%, Professional', () => {
    const before = computeStats([c('1', 12, 12), c('2', 10, 10), c('3', 8, 7), c('4', 10, 9), c('5', 10, 10)], []);
    expect(before.reviewedVideos).toBe(50);
    expect(before.compliance).toBe(96);
    expect(before.experience).toBe('Experienced');
    const after = previewAfter(before, 10, 4);
    expect(after.videos).toBe(60);
    expect(after.disclosed).toBe(52);
    expect(after.compliance!.toFixed(1)).toBe('86.7');
    expect(after.experience).toBe('Professional');
  });
});

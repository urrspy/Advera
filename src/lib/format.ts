import { classifyCompliance, compliancePercent } from './scoring';
import type { Collaboration } from '../types';

export function fmtDate(d: string) {
  return new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function campaignCompliance(c: Collaboration) {
  const pct = compliancePercent(c.correctlyDisclosedVideos, c.totalSponsoredVideos);
  return { pct, cls: classifyCompliance(pct) };
}

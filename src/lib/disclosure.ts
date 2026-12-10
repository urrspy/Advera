/**
 * Advertising disclosure assistant.
 * Keyword detection is SUPPORTING EVIDENCE only. It cannot determine legal compliance:
 * a detected keyword does not prove compliance, and a missing keyword does not prove
 * undisclosed advertising.
 */
export const DISCLOSURE_TERMS: { label: string; pattern: RegExp }[] = [
  { label: '#ad', pattern: /#ad\b/gi },
  { label: '#advertisement', pattern: /#advertisement\b/gi },
  { label: '#sponsored', pattern: /#sponsored\b/gi },
  { label: '#paidpartnership', pattern: /#paidpartnership\b/gi },
  { label: 'paid partnership', pattern: /\bpaid partnership\b/gi },
  { label: 'this video is sponsored by', pattern: /\bthis video is sponsored by\b/gi },
  { label: 'sponsored by', pattern: /\bsponsored by\b/gi },
  { label: 'paid promotion', pattern: /\bpaid promotion\b/gi },
  { label: 'includes paid promotion', pattern: /\bincludes paid promotion\b/gi },
  { label: 'in partnership with', pattern: /\bin partnership with\b/gi },
  { label: 'advertisement', pattern: /\badvertisement\b/gi },
  { label: 'sponsor', pattern: /\bsponsor(ed)?\b/gi },
];

export interface Match { start: number; end: number; label: string }

export type DisclosureStatus = 'detected' | 'none' | 'manual';

export function findDisclosures(text: string): Match[] {
  const raw: Match[] = [];
  for (const t of DISCLOSURE_TERMS) {
    t.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = t.pattern.exec(text)) !== null) {
      raw.push({ start: m.index, end: m.index + m[0].length, label: t.label });
    }
  }
  // keep longest non-overlapping matches
  raw.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  const out: Match[] = [];
  let lastEnd = -1;
  for (const m of raw) {
    if (m.start >= lastEnd) {
      out.push(m);
      lastEnd = m.end;
    }
  }
  return out;
}

export function analyseDescription(description: string | null | undefined): { status: DisclosureStatus; matches: Match[]; terms: string[] } {
  if (description == null || description.trim() === '') return { status: 'manual', matches: [], terms: [] };
  const matches = findDisclosures(description);
  const terms = Array.from(new Set(matches.map((m) => m.label)));
  return { status: matches.length ? 'detected' : 'none', matches, terms };
}

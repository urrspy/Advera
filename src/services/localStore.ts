import type { DataSet } from '../types';
import { buildSeed } from '../data/seed';

/**
 * LocalStorage data provider (local demonstration mode).
 * Data lives only in this browser; it is NOT shared between users or devices.
 */
const KEY = 'advere.demo.v1';

export const DATA_MODE = {
  id: 'local' as const,
  label: 'Local demo mode',
  description: 'Reviews you submit are saved in this browser only and are not shared with other users or devices.',
};

function valid(d: unknown): d is DataSet {
  const x = d as DataSet;
  return !!x && Array.isArray(x.influencers) && Array.isArray(x.brands) && Array.isArray(x.collaborations) && Array.isArray(x.reviews);
}

export function loadData(): DataSet {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (valid(parsed)) return parsed;
    }
  } catch {
    /* storage unavailable or corrupt — fall back to seed */
  }
  return buildSeed();
}

export function saveData(d: DataSet): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* ignore quota / private mode errors; app keeps working in memory */
  }
}

export function resetData(): DataSet {
  const seed = buildSeed();
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  saveData(seed);
  return seed;
}

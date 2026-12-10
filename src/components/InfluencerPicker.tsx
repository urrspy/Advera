import { Search, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Avatar } from './Avatar';
import { useStore } from '../services/store';
import { formatFollowers, formatPct } from '../lib/scoring';

/** Search-as-you-type influencer picker (scales to thousands of creators, unlike a dropdown). */
export function InfluencerPicker({ value, onChange, invalid }: { value: string; onChange: (id: string) => void; invalid?: boolean }) {
  const { influencers, influencerById, stats } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/^@/, '');
    if (!s) return [];
    return influencers
      .filter((i) => i.name.toLowerCase().includes(s) || i.username.toLowerCase().includes(s))
      .sort((a, b) => {
        const as = a.name.toLowerCase().startsWith(s) || a.username.toLowerCase().startsWith(s) ? 0 : 1;
        const bs = b.name.toLowerCase().startsWith(s) || b.username.toLowerCase().startsWith(s) ? 0 : 1;
        return as - bs || a.name.localeCompare(b.name);
      })
      .slice(0, 8);
  }, [q, influencers]);

  const selected = value ? influencerById.get(value) : undefined;

  if (selected) {
    const s = stats.get(selected.id)!;
    return (
      <div className="flex items-center gap-3 rounded-lg border border-ink bg-canvas px-3 py-2">
        <Avatar name={selected.name} size={30} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{selected.name}</p>
          <p className="truncate text-xs text-ink-mute">@{selected.username} · {selected.platform} · {formatPct(s.compliance)}</p>
        </div>
        <button
          type="button" aria-label="Change influencer"
          onClick={() => { onChange(''); setQ(''); setTimeout(() => inputRef.current?.focus(), 0); }}
          className="rounded p-1 text-ink-mute hover:bg-white hover:text-ink"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  const pick = (id: string) => { onChange(id); setOpen(false); setQ(''); };

  return (
    <div className="relative">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
      <input
        ref={inputRef}
        role="combobox" aria-expanded={open && q.trim() !== ''} aria-autocomplete="list" aria-controls="influencer-results"
        className={`input pl-9 ${invalid ? 'input-error' : ''}`}
        placeholder="Search by name or @handle"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, matches.length - 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === 'Enter') { e.preventDefault(); if (matches[active]) pick(matches[active].id); }
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {open && q.trim() !== '' && (
        <ul id="influencer-results" role="listbox" className="absolute z-20 mt-1 max-h-80 w-full overflow-auto rounded-lg border border-line bg-white py-1 shadow-lift">
          {matches.length === 0 ? (
            <li className="px-3 py-3 text-sm text-ink-mute">No influencer matches “{q}”.</li>
          ) : (
            matches.map((i, idx) => {
              const s = stats.get(i.id)!;
              return (
                <li key={i.id} role="option" aria-selected={idx === active}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => pick(i.id)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left ${idx === active ? 'bg-canvas' : ''}`}
                  >
                    <Avatar name={i.name} size={28} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{i.name}</p>
                      <p className="truncate text-xs text-ink-mute">@{i.username} · {i.platform} · {formatFollowers(i.followers)} followers</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-ink-soft">{formatPct(s.compliance)}</span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

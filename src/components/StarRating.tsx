import { Star } from 'lucide-react';
import { useState } from 'react';

export function StarRating({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-ink">{label}</span>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onMouseEnter={() => setHover(n)} onClick={() => onChange(n)} className="rounded p-0.5"
          >
            <Star size={20} className={n <= shown ? 'fill-teal text-teal' : 'text-line'} strokeWidth={1.75} />
          </button>
        ))}
        <span className="ml-2 w-6 text-right text-sm tabular-nums text-ink-mute">{value || '–'}</span>
      </div>
    </div>
  );
}

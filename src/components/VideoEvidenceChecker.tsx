import { AlertCircle, CheckCircle2, ExternalLink, Eye, Loader2, MessageSquare, RefreshCw, SearchCheck, ThumbsUp, Youtube } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { extractVideoId } from '../lib/youtubeUrl';
import { analyseDescription, type Match } from '../lib/disclosure';
import { fetchVideoEvidence, type EvidenceResponse } from '../services/youtube';
import { fmtDate } from '../lib/format';

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string; videoId: string | null }
  | { kind: 'done'; data: EvidenceResponse };

function Highlighted({ text, matches }: { text: string; matches: Match[] }) {
  const parts: ReactNode[] = [];
  let i = 0;
  matches.forEach((m, k) => {
    if (m.start > i) parts.push(text.slice(i, m.start));
    parts.push(<mark key={k} className="rounded bg-blush px-0.5 font-semibold text-ink">{text.slice(m.start, m.end)}</mark>);
    i = m.end;
  });
  parts.push(text.slice(i));
  return <>{parts}</>;
}

const fmtNum = (n: number | null) => (n === null ? 'Hidden' : n.toLocaleString());

export function VideoEvidenceChecker({
  initialUrl = '', onUseEvidence, useLabel = 'Use as evidence link', compact = false,
}: { initialUrl?: string; onUseEvidence?: (url: string) => void; useLabel?: string; compact?: boolean }) {
  const [url, setUrl] = useState(initialUrl);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [showFull, setShowFull] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  async function check() {
    const id = extractVideoId(url);
    if (!id) {
      setState({ kind: 'error', message: 'Enter a valid YouTube URL (youtube.com/watch?v=…, youtu.be/… or youtube.com/shorts/…).', videoId: null });
      return;
    }
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    const timer = setTimeout(() => c.abort(), 12000);
    setState({ kind: 'loading' });
    setShowFull(false);
    try {
      const data = await fetchVideoEvidence(id, c.signal);
      setState({ kind: 'done', data });
    } catch (e) {
      const err = e as Error;
      setState({
        kind: 'error',
        videoId: id,
        message: err.name === 'AbortError' ? 'The request timed out. YouTube may be slow or unavailable.' : err.message,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  const analysis = state.kind === 'done' ? analyseDescription(state.data.video.description) : null;
  const desc = state.kind === 'done' ? state.data.video.description ?? '' : '';
  const longDesc = desc.length > 700;

  return (
    <div className={compact ? '' : 'card p-5'}>
      {!compact && (
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-light text-teal"><SearchCheck size={18} /></span>
          <div>
            <h3 className="font-semibold">Video Evidence Checker</h3>
            <p className="text-sm text-ink-soft">Paste a public YouTube video or Shorts link to fetch live metadata and scan the description for disclosure language.</p>
          </div>
        </div>
      )}
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          void check();
        }}
      >
        <label className="flex-1">
          <span className="sr-only">YouTube URL</span>
          <input className="input" placeholder="https://www.youtube.com/watch?v=…" value={url} onChange={(e) => setUrl(e.target.value)} />
        </label>
        <button type="submit" className="btn-primary" disabled={!url.trim() || state.kind === 'loading'}>
          {state.kind === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <Youtube size={16} />} Check video
        </button>
      </form>

      {state.kind === 'loading' && (
        <div className="mt-4 flex animate-pulse gap-4 rounded-lg border border-line p-4">
          <div className="h-20 w-36 rounded bg-canvas" />
          <div className="flex-1 space-y-2"><div className="h-4 w-3/4 rounded bg-canvas" /><div className="h-3 w-1/3 rounded bg-canvas" /></div>
        </div>
      )}

      {state.kind === 'error' && (
        <div className="mt-4 rounded-lg border border-danger/30 bg-danger-light p-4">
          <div className="flex items-start gap-2">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-danger" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink">{state.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {state.videoId && <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => void check()}><RefreshCw size={13} /> Retry</button>}
                {state.videoId && onUseEvidence && (
                  <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => onUseEvidence(url.trim())}>Submit URL as manual evidence</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {state.kind === 'done' && analysis && (
        <div className="mt-4 overflow-hidden rounded-lg border border-line">
          <div className="flex items-center justify-between gap-2 border-b border-line bg-canvas/70 px-4 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" />
              Live data · {state.data.source === 'youtube-data-api' ? 'YouTube Data API v3' : 'YouTube oEmbed (fallback)'}
            </span>
            <span className="text-ink-mute">Real public metadata — not part of ADVERE’s demo profiles</span>
          </div>
          {state.data.notice && <p className="border-b border-line bg-blush/50 px-4 py-2 text-xs text-ink">{state.data.notice}</p>}
          <div className="flex flex-col gap-4 p-4 sm:flex-row">
            {state.data.video.thumbnailUrl && (
              <img src={state.data.video.thumbnailUrl} alt="" className="aspect-video w-full rounded-md object-cover sm:w-52" loading="lazy" />
            )}
            <div className="min-w-0 flex-1">
              <a
                href={`https://www.youtube.com/watch?v=${state.data.video.id}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-start gap-1 font-semibold leading-snug hover:text-teal"
              >
                {state.data.video.title} <ExternalLink size={13} className="mt-1 shrink-0" />
              </a>
              <p className="mt-1 text-sm text-ink-soft">
                {state.data.video.channelTitle}
                {state.data.video.publishedAt && <> · {fmtDate(state.data.video.publishedAt)}</>}
              </p>
              {state.data.source === 'youtube-data-api' && (
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-soft">
                  <span className="inline-flex items-center gap-1"><Eye size={13} /> {fmtNum(state.data.video.viewCount)} views</span>
                  <span className="inline-flex items-center gap-1"><ThumbsUp size={13} /> {fmtNum(state.data.video.likeCount)} likes</span>
                  <span className="inline-flex items-center gap-1"><MessageSquare size={13} /> {fmtNum(state.data.video.commentCount)} comments</span>
                </div>
              )}
              {onUseEvidence && (
                <button type="button" className="btn-secondary mt-3 px-3 py-1.5 text-xs" onClick={() => onUseEvidence(`https://www.youtube.com/watch?v=${state.data.video.id}`)}>
                  {useLabel}
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-mute">Disclosure assistant</p>
            {analysis.status === 'detected' && (
              <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-teal">
                <CheckCircle2 size={16} /> Disclosure language detected: {analysis.terms.join(', ')}
              </p>
            )}
            {analysis.status === 'none' && (
              <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-rose-dark">
                <AlertCircle size={16} /> No disclosure language detected in description
              </p>
            )}
            {analysis.status === 'manual' && (
              <p className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-ink-soft">
                <AlertCircle size={16} /> Manual review required — {state.data.video.description === null ? 'description not available from this source' : 'description is empty'}
              </p>
            )}
            {desc && (
              <div className="mt-3 rounded-md bg-canvas p-3">
                <p className={`whitespace-pre-wrap break-words text-xs leading-relaxed text-ink-soft ${!showFull && longDesc ? 'max-h-40 overflow-hidden' : ''}`}>
                  <Highlighted text={desc} matches={analysis.matches} />
                </p>
                {longDesc && (
                  <button type="button" className="mt-2 text-xs font-semibold text-teal" onClick={() => setShowFull((v) => !v)}>
                    {showFull ? 'Show less' : 'Show full description'}
                  </button>
                )}
              </div>
            )}
            <p className="mt-3 text-xs leading-relaxed text-ink-mute">
              Keyword detection is supporting evidence only. Finding a term does not prove legal compliance, and a missing term does not prove undisclosed advertising — disclosures may also appear verbally, on screen or via the platform’s paid-promotion label. The API cannot tell whether a video is sponsored. The brand’s own assessment determines the review.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

import { AlertCircle, CheckCircle2, CircleDashed, Copy, FileText, Loader2, Sparkles, Trash2, Upload, XCircle } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { PageHeader } from '../components/AppShell';
import { useToast } from '../components/Toast';

interface Rulebook { id: string; brand: string; fileName: string; size: number; base64: string; postedAt: string }
interface Finding { rule: string; status: 'met' | 'not_met' | 'cannot_verify'; evidence: string; fix: string }
interface Analysis { score: number; verdict: string; summary: string; findings: Finding[]; suggestions: string[]; suggestedDisclosure: string }
interface Result { model: string; source: { kind: string; title: string; channel: string; thumbnailUrl: string | null; hasDescription: boolean } | null; analysis: Analysis }

const KEY = 'advere.rulebooks.v1';
const MAX = 3 * 1024 * 1024;
const load = (): Rulebook[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const persist = (r: Rulebook[]) => { try { localStorage.setItem(KEY, JSON.stringify(r)); return true; } catch { return false; } };

const STATUS: Record<Finding['status'], { icon: ReactNode; label: string }> = {
  met: { icon: <CheckCircle2 size={16} className="shrink-0 text-teal" />, label: 'Met' },
  not_met: { icon: <XCircle size={16} className="shrink-0 text-danger" />, label: 'Not met' },
  cannot_verify: { icon: <CircleDashed size={16} className="shrink-0 text-ink-mute" />, label: 'Cannot verify from text' },
};

function scoreTone(n: number) {
  if (n >= 90) return { ring: '#9CC51A', label: 'Compliant' };
  if (n >= 60) return { ring: '#F5A524', label: 'Partially compliant' };
  return { ring: '#E5484D', label: 'Non-compliant' };
}

export default function ComplianceCheck() {
  const toast = useToast();
  const [books, setBooks] = useState<Rulebook[]>(load);
  const [brand, setBrand] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [selected, setSelected] = useState<string>(() => load()[0]?.id ?? '');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  async function post() {
    setError('');
    if (!brand.trim()) return setError('Enter the company name.');
    if (!file) return setError('Choose a PDF rulebook.');
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setError('Only PDF files are supported.');
    if (file.size > MAX) return setError('PDF must be under 3 MB.');
    const base64: string = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1] ?? '');
      r.onerror = () => rej(new Error('read'));
      r.readAsDataURL(file);
    });
    const book: Rulebook = { id: `rb-${Date.now().toString(36)}`, brand: brand.trim(), fileName: file.name, size: file.size, base64, postedAt: new Date().toISOString() };
    const next = [book, ...books];
    if (!persist(next)) toast({ title: 'Rulebook posted for this session', body: 'It is too large to keep after a refresh in local demo mode.' });
    else toast({ title: 'Rulebook posted', body: `${book.brand}'s rules are now available to creators.` });
    setBooks(next);
    setSelected(book.id);
    setBrand('');
    setFile(null);
  }

  function remove(id: string) {
    const next = books.filter((b) => b.id !== id);
    setBooks(next);
    persist(next);
    if (selected === id) setSelected(next[0]?.id ?? '');
  }

  async function analyse() {
    setError('');
    setResult(null);
    const book = books.find((b) => b.id === selected);
    if (!book) return setError('Select a brand rulebook first.');
    if (!url.trim() && !text.trim()) return setError('Paste a YouTube link, or the caption/script of your post.');
    setBusy(true);
    try {
      const r = await fetch('/api/compliance-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandName: book.brand, pdfBase64: book.base64, contentUrl: url, contentText: text }),
      });
      const body = await r.json().catch(() => null);
      if (!r.ok) throw new Error(body?.error ?? `AI service error (HTTP ${r.status}).`);
      setResult(body as Result);
      setTimeout(() => document.getElementById('ai-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch (e) {
      setError((e as Error).message || 'Could not reach the AI service.');
    } finally {
      setBusy(false);
    }
  }

  const a = result?.analysis;
  const score = a ? Math.max(0, Math.min(100, Math.round(Number(a.score) || 0))) : 0;
  const tone = scoreTone(score);

  return (
    <>
      <PageHeader title="AI compliance check" subtitle="Brands post their rulebook. Creators check a post against it before publishing — and get concrete fixes." />

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <p className="eyebrow">For brands</p>
          <h2 className="mt-2 text-lg font-bold">Post your rulebook</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input className="input" placeholder="Company name" value={brand} onChange={(e) => setBrand(e.target.value)} />
            <label className="btn-secondary cursor-pointer">
              <Upload size={16} /> {file ? 'Change PDF' : 'Choose PDF'}
              <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </label>
          </div>
          {file && <p className="mt-2 text-xs text-ink-mute">{file.name} · {(file.size / 1024).toFixed(0)} KB</p>}
          <button type="button" onClick={() => void post()} className="btn-primary mt-4">Post rulebook</button>

          <div className="mt-6 border-t border-line pt-4">
            <p className="text-sm font-semibold">Posted rulebooks</p>
            {books.length === 0 ? (
              <p className="mt-2 text-sm text-ink-mute">None yet. Post a PDF with your disclosure and brand rules.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {books.map((b) => (
                  <li key={b.id} className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${selected === b.id ? 'border-ink bg-canvas' : 'border-line'}`}>
                    <FileText size={18} className="shrink-0 text-ink-soft" />
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setSelected(b.id)}>
                      <p className="truncate text-sm font-semibold">{b.brand}</p>
                      <p className="truncate text-xs text-ink-mute">{b.fileName} · {(b.size / 1024).toFixed(0)} KB</p>
                    </button>
                    <button type="button" aria-label={`Remove ${b.brand} rulebook`} onClick={() => remove(b.id)} className="rounded p-1 text-ink-mute hover:text-danger"><Trash2 size={15} /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="card p-6">
          <p className="eyebrow">For creators</p>
          <h2 className="mt-2 text-lg font-bold">Check your content</h2>
          <label className="mt-4 block"><span className="label">Brand rulebook</span>
            <select className="input" value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">Select…</option>
              {books.map((b) => <option key={b.id} value={b.id}>{b.brand} — {b.fileName}</option>)}
            </select>
          </label>
          <label className="mt-3 block"><span className="label">YouTube link</span>
            <input className="input" placeholder="https://www.youtube.com/watch?v=…" value={url} onChange={(e) => setUrl(e.target.value)} />
          </label>
          <label className="mt-3 block"><span className="label">Caption or script <span className="font-normal text-ink-mute">(required for Instagram/TikTok)</span></span>
            <textarea rows={4} className="input" placeholder="Paste your post caption, video description or script…" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          {error && <p className="mt-3 flex items-center gap-2 rounded-lg bg-danger-light px-3 py-2 text-sm font-medium text-danger"><AlertCircle size={15} className="shrink-0" /> {error}</p>}
          <button type="button" disabled={busy} onClick={() => void analyse()} className="btn-primary mt-4 w-full py-3">
            {busy ? <><Loader2 size={16} className="animate-spin" /> Analysing with AI…</> : <><Sparkles size={16} /> Check compliance with AI</>}
          </button>
          <p className="mt-3 text-xs text-ink-mute">AI reads the PDF and the content’s text (YouTube title and description, or your pasted caption). It cannot watch the video, so spoken or on-screen disclosures are marked “cannot verify”.</p>
        </section>
      </div>

      {result && a && (
        <section id="ai-result" className="mt-6 scroll-mt-6 space-y-6">
          <div className="card flex flex-col gap-6 p-6 md:flex-row md:items-center">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#F0F0EC" strokeWidth="12" />
                <circle cx="60" cy="60" r="52" fill="none" stroke={tone.ring} strokeWidth="12" strokeLinecap="round" strokeDasharray={2 * Math.PI * 52} strokeDashoffset={2 * Math.PI * 52 * (1 - score / 100)} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-extrabold">{score}</span><span className="text-[10px] uppercase tracking-wide text-ink-mute">/ 100</span></div>
            </div>
            <div className="flex-1">
              <p className="text-xl font-extrabold">{tone.label}</p>
              <p className="mt-1 text-sm text-ink-soft">{a.summary}</p>
              {result.source && <p className="mt-2 text-xs text-ink-mute">Analysed: “{result.source.title}” by {result.source.channel} (live YouTube data{result.source.hasDescription ? '' : ', description unavailable'})</p>}
              <p className="mt-1 text-xs text-ink-mute">AI assessment by Google Gemini ({result.model}). Supporting guidance only — not legal advice. The brand’s own review decides.</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="card p-6">
              <h3 className="font-semibold">Rule by rule</h3>
              <ul className="mt-4 divide-y divide-line">
                {(a.findings ?? []).map((f, i) => (
                  <li key={i} className="flex gap-3 py-3">
                    {STATUS[f.status]?.icon ?? STATUS.cannot_verify.icon}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{f.rule}</p>
                      <p className="text-xs text-ink-mute">{STATUS[f.status]?.label ?? f.status}{f.evidence ? ` · ${f.evidence}` : ''}</p>
                      {f.status !== 'met' && f.fix && <p className="mt-1 text-sm text-ink-soft">→ {f.fix}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-semibold">How to improve</h3>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-soft">
                  {(a.suggestions ?? []).map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>
              {a.suggestedDisclosure && (
                <div className="rounded-xl bg-lime p-6">
                  <h3 className="font-semibold">Suggested disclosure</h3>
                  <p className="mt-2 text-sm">{a.suggestedDisclosure}</p>
                  <button type="button" className="btn mt-3 bg-ink px-3 py-1.5 text-xs text-white hover:bg-ink-soft"
                    onClick={() => { void navigator.clipboard?.writeText(a.suggestedDisclosure); toast({ title: 'Copied disclosure text' }); }}>
                    <Copy size={13} /> Copy
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

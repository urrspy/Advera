/**
 * POST /api/compliance-check
 * Body: { brandName, pdfBase64, contentUrl?, contentText? }
 * Sends the brand's rulebook PDF plus the creator content's TEXT (YouTube title/description via the
 * YouTube Data API, or a pasted caption/script) to Google Gemini and returns a structured assessment.
 * Keys (GEMINI_API_KEY, YOUTUBE_API_KEY) stay on the server.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { lookupVideo } from './youtube.js';

const MAX_PDF_BYTES = 3 * 1024 * 1024;
const MODELS = (process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : []).concat(['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.5-flash']);

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<any> {
  const pre = (req as any).body;
  if (pre && typeof pre === 'object') return pre;
  if (typeof pre === 'string') return JSON.parse(pre);
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > 6 * 1024 * 1024) throw new Error('too_large');
    chunks.push(c as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

const PROMPT = (brand: string, content: string) => `You are ADVERE's advertising-compliance reviewer for influencer marketing.
The attached PDF is ${brand || 'a brand'}'s rulebook for sponsored creator content.
Below is the TEXT of one piece of creator content (title, description/caption, script). You cannot see or hear the video itself.

Tasks:
1. Extract the concrete, checkable rules from the PDF (max 10, most important first). Always include whether paid content must be disclosed as advertising and how.
2. For each rule decide: "met", "not_met" or "cannot_verify" (when it depends on visuals/audio or information not in the text). Quote short evidence from the content text when possible.
3. Give a compliance score 0-100: share of verifiable rules met, weighting advertising-disclosure rules double. Never treat "cannot_verify" as met.
4. Give specific, actionable suggestions the creator can apply, and a ready-to-paste disclosure line.
Be strict, factual and concise. Do not invent rules that are not in the PDF except the general requirement that paid content is clearly labelled as advertising.

Respond ONLY with JSON of this shape:
{"score": number, "verdict": "compliant" | "partially_compliant" | "non_compliant", "summary": string,
 "findings": [{"rule": string, "status": "met" | "not_met" | "cannot_verify", "evidence": string, "fix": string}],
 "suggestions": [string], "suggestedDisclosure": string}

CREATOR CONTENT:
"""
${content}
"""`;

async function callGemini(key: string, pdfBase64: string, prompt: string) {
  let lastErr = 'unknown';
  const order = Array.from(new Set(MODELS));
  for (const [i, model] of [...order, ...order].entries()) {
    if (i === order.length) await new Promise((r) => setTimeout(r, 1500));
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 45000);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ parts: [{ inline_data: { mime_type: 'application/pdf', data: pdfBase64 } }, { text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        }),
      });
      const json: any = await r.json().catch(() => null);
      if (r.status === 404 || r.status === 429 || r.status === 503 || r.status === 500) {
        lastErr = json?.error?.message ?? `model ${model} unavailable`;
        continue;
      }
      if (!r.ok) return { ok: false as const, status: r.status, error: json?.error?.message ?? `Gemini error ${r.status}` };
      const text: string = json?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? '').join('') ?? '';
      const cleaned = text.replace(/^```(?:json)?\s*|\s*```$/g, '');
      return { ok: true as const, model, analysis: JSON.parse(cleaned) };
    } catch (e) {
      lastErr = (e as Error).name === 'AbortError' ? 'Gemini timed out' : (e as Error).message;
      if ((e as Error).name === 'AbortError') break;
    } finally {
      clearTimeout(t);
    }
  }
  return { ok: false as const, status: 503, error: `Google Gemini is busy or unavailable right now. Please try again in a moment. (${lastErr})` };
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(res, 503, { error: 'AI compliance check is not configured: add GEMINI_API_KEY to the server environment.' });
  let body: any;
  try {
    body = await readBody(req);
  } catch (e) {
    return send(res, 413, { error: (e as Error).message === 'too_large' ? 'Request too large. Use a PDF under 3 MB.' : 'Invalid request body.' });
  }
  const pdf = typeof body?.pdfBase64 === 'string' ? body.pdfBase64.replace(/^data:application\/pdf;base64,/, '') : '';
  if (!pdf) return send(res, 400, { error: 'Upload the brand rulebook PDF.' });
  if (pdf.length * 0.75 > MAX_PDF_BYTES) return send(res, 413, { error: 'PDF is larger than 3 MB.' });
  if (!pdf.startsWith('JVBER')) return send(res, 400, { error: 'The file is not a valid PDF.' });

  const url = String(body?.contentUrl ?? '').trim().slice(0, 500);
  const pasted = String(body?.contentText ?? '').trim().slice(0, 8000);
  let content = '';
  let source: unknown = null;
  const id = url ? youtubeId(url) : null;
  if (id) {
    const v = await lookupVideo(id, process.env.YOUTUBE_API_KEY);
    if (v.status === 200) {
      const b: any = v.body;
      source = { kind: b.source, title: b.video.title, channel: b.video.channelTitle, thumbnailUrl: b.video.thumbnailUrl, hasDescription: b.video.description != null };
      content += `Platform: YouTube\nTitle: ${b.video.title}\nChannel: ${b.video.channelTitle}\nDescription:\n${b.video.description ?? '(not available)'}\n`;
    }
  } else if (url) {
    content += `Content link: ${url}\n`;
  }
  if (pasted) content += `\nCaption / script provided by the creator:\n${pasted}\n`;
  if (!content.trim() || (!id && !pasted)) {
    return send(res, 400, { error: 'Add a YouTube link, or paste the caption/script for Instagram, TikTok or other content.' });
  }

  const r = await callGemini(key, pdf, PROMPT(String(body?.brandName ?? '').slice(0, 100), content));
  if (!r.ok) return send(res, r.status >= 400 ? r.status : 502, { error: r.error });
  return send(res, 200, { model: r.model, source, analysis: r.analysis });
}

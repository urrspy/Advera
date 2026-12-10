/**
 * GET /api/youtube?id=<videoId>
 * Server-side proxy for the YouTube Data API v3 (videos.list, part=snippet,statistics)
 * with the public YouTube oEmbed endpoint as a fallback. The key is read from
 * process.env.YOUTUBE_API_KEY and is never sent to the browser.
 * Works as a Vercel Node function, as Vite dev middleware, and (via functions/api/youtube.ts)
 * as a Cloudflare Pages Function.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';

const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const TIMEOUT_MS = 6000;

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', status === 200 ? 's-maxage=300, stale-while-revalidate=600' : 'no-store');
  res.end(JSON.stringify(body));
}

async function getJson(url: string): Promise<{ status: number; json: any }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    let json: any = null;
    try {
      json = await r.json();
    } catch {
      json = null;
    }
    return { status: r.status, json };
  } finally {
    clearTimeout(t);
  }
}

const num = (v: unknown) => (v === undefined || v === null || v === '' ? null : Number(v));

async function fromDataApi(id: string, key: string) {
  const url =
    'https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics' +
    `&id=${encodeURIComponent(id)}&key=${encodeURIComponent(key)}`;
  const { status, json } = await getJson(url);
  if (status !== 200) {
    const reason = json?.error?.errors?.[0]?.reason ?? `http_${status}`;
    return { ok: false as const, reason: String(reason) };
  }
  const item = json?.items?.[0];
  if (!item) return { ok: false as const, reason: 'not_found' };
  const sn = item.snippet ?? {};
  const st = item.statistics ?? {};
  const th = sn.thumbnails ?? {};
  return {
    ok: true as const,
    data: {
      source: 'youtube-data-api',
      video: {
        id,
        title: sn.title ?? '',
        channelTitle: sn.channelTitle ?? '',
        thumbnailUrl: (th.maxres ?? th.standard ?? th.high ?? th.medium ?? th.default)?.url ?? null,
        publishedAt: sn.publishedAt ?? null,
        description: typeof sn.description === 'string' ? sn.description : null,
        viewCount: num(st.viewCount),
        likeCount: num(st.likeCount),
        commentCount: num(st.commentCount),
      },
    },
  };
}

async function fromOEmbed(id: string, why: string) {
  const watch = `https://www.youtube.com/watch?v=${id}`;
  const { status, json } = await getJson(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`);
  if (status !== 200 || !json?.title) return { ok: false as const, status };
  return {
    ok: true as const,
    data: {
      source: 'youtube-oembed',
      notice: `${why} Showing basic public metadata from YouTube oEmbed. Description analysis, publication date and statistics are unavailable.`,
      video: {
        id,
        title: json.title,
        channelTitle: json.author_name ?? '',
        thumbnailUrl: json.thumbnail_url ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        publishedAt: null,
        description: null,
        viewCount: null,
        likeCount: null,
        commentCount: null,
      },
    },
  };
}

export interface LookupResult { status: number; body: unknown }

/** Platform-neutral lookup used by both the Vercel and Cloudflare Pages endpoints. */
export async function lookupVideo(id: string, key: string | undefined): Promise<LookupResult> {
  if (!ID_RE.test(id)) return { status: 400, body: { error: 'Invalid YouTube video ID.' } };
  let why = 'YouTube Data API key is not configured on the server.';
  try {
    if (key) {
      const r = await fromDataApi(id, key);
      if (r.ok) return { status: 200, body: r.data };
      if (r.reason === 'not_found') {
        return { status: 404, body: { error: 'No public YouTube video was found for this ID. It may be private, removed or mistyped.' } };
      }
      why =
        r.reason === 'quotaExceeded' || r.reason === 'dailyLimitExceeded'
          ? 'YouTube Data API quota exceeded.'
          : `YouTube Data API unavailable (${r.reason}).`;
    }
  } catch (e) {
    why = (e as Error).name === 'AbortError' ? 'YouTube Data API timed out.' : 'YouTube Data API request failed.';
  }
  try {
    const o = await fromOEmbed(id, why);
    if (o.ok) return { status: 200, body: o.data };
    if (o.status === 401 || o.status === 403 || o.status === 404) {
      return { status: 404, body: { error: 'This video is private, removed or does not allow public metadata.' } };
    }
  } catch {
    /* fall through */
  }
  return {
    status: 502,
    body: { error: `${why} The oEmbed fallback is also unavailable. You can still paste the evidence URL manually and assess it yourself.` },
  };
}

/** Vercel Node function + Vite dev middleware entry point. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method && req.method !== 'GET') return send(res, 405, { error: 'Method not allowed.' });
  const id = new URL(req.url ?? '/', 'http://localhost').searchParams.get('id') ?? '';
  const r = await lookupVideo(id, process.env.YOUTUBE_API_KEY);
  return send(res, r.status, r.body);
}

// ---------------------------------------------------------------------------
// Channel lookup for "Apply as influencer" (channels.list?forHandle=)
// ---------------------------------------------------------------------------
const HANDLE_RE = /^[A-Za-z0-9._-]{3,30}$/;

/** Accepts "@handle", "handle" or a youtube.com/@handle URL. */
export function normaliseHandle(input: string): string | null {
  let h = input.trim();
  const m = h.match(/youtube\.com\/@([^/?#]+)/i);
  if (m) h = m[1];
  h = h.replace(/^@/, '');
  try {
    h = decodeURIComponent(h);
  } catch {
    /* keep as is */
  }
  return HANDLE_RE.test(h) ? h : null;
}

export async function lookupChannel(rawHandle: string, key: string | undefined): Promise<LookupResult> {
  const handle = normaliseHandle(rawHandle);
  if (!handle) return { status: 400, body: { error: 'Invalid YouTube handle. Use the @handle shown on the channel page.' } };
  if (!key) {
    return { status: 503, body: { error: 'Live YouTube verification is not configured on the server (missing API key). Your data will be marked self-reported.' } };
  }
  try {
    const url =
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics' +
      `&forHandle=${encodeURIComponent('@' + handle)}&key=${encodeURIComponent(key)}`;
    const { status, json } = await getJson(url);
    if (status !== 200) {
      const reason = json?.error?.errors?.[0]?.reason ?? `http_${status}`;
      const quota = reason === 'quotaExceeded' || reason === 'dailyLimitExceeded';
      return { status: 503, body: { error: quota ? 'YouTube API quota exceeded. Try again later.' : `YouTube API unavailable (${reason}).` } };
    }
    const item = json?.items?.[0];
    if (!item) return { status: 404, body: { error: `No YouTube channel found for @${handle}.` } };
    const sn = item.snippet ?? {};
    const st = item.statistics ?? {};
    const th = sn.thumbnails ?? {};
    return {
      status: 200,
      body: {
        source: 'youtube-data-api',
        channel: {
          id: item.id,
          handle: sn.customUrl ?? '@' + handle,
          title: sn.title ?? '',
          description: sn.description ?? '',
          country: sn.country ?? null,
          publishedAt: sn.publishedAt ?? null,
          thumbnailUrl: (th.medium ?? th.default ?? th.high)?.url ?? null,
          subscribers: st.hiddenSubscriberCount ? null : num(st.subscriberCount),
          subscribersHidden: Boolean(st.hiddenSubscriberCount),
          videos: num(st.videoCount),
          views: num(st.viewCount),
        },
      },
    };
  } catch (e) {
    return { status: 503, body: { error: (e as Error).name === 'AbortError' ? 'YouTube API timed out.' : 'YouTube API request failed.' } };
  }
}

/** GET /api/youtube-channel?handle=@name — Vercel function (and Vite dev middleware). */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { lookupChannel } from './youtube.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const handle = new URL(req.url ?? '/', 'http://localhost').searchParams.get('handle') ?? '';
  const r = req.method && req.method !== 'GET' ? { status: 405, body: { error: 'Method not allowed.' } } : await lookupChannel(handle, process.env.YOUTUBE_API_KEY);
  res.statusCode = r.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(r.body));
}

/**
 * Cloudflare Pages Function: GET /api/youtube?id=<videoId>
 * Reads YOUTUBE_API_KEY from the Pages project's environment variables (server-side only).
 */
import { lookupVideo } from '../../api/youtube';

interface Ctx { request: Request; env: { YOUTUBE_API_KEY?: string } }

export const onRequestGet = async ({ request, env }: Ctx): Promise<Response> => {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  const r = await lookupVideo(id, env.YOUTUBE_API_KEY);
  return new Response(JSON.stringify(r.body), {
    status: r.status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': r.status === 200 ? 'public, max-age=300' : 'no-store',
    },
  });
};

/** Cloudflare Pages Function: GET /api/youtube-channel?handle=@name */
import { lookupChannel } from '../../api/youtube';

interface Ctx { request: Request; env: { YOUTUBE_API_KEY?: string } }

export const onRequestGet = async ({ request, env }: Ctx): Promise<Response> => {
  const handle = new URL(request.url).searchParams.get('handle') ?? '';
  const r = await lookupChannel(handle, env.YOUTUBE_API_KEY);
  return new Response(JSON.stringify(r.body), {
    status: r.status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
};

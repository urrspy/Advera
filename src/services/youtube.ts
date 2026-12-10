export interface VideoEvidence {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  description: string | null;
  viewCount: number | null;
  likeCount: number | null;
  commentCount: number | null;
}

export interface EvidenceResponse {
  source: 'youtube-data-api' | 'youtube-oembed';
  video: VideoEvidence;
  notice?: string;
}

/** Calls OUR server-side endpoint (/api/youtube). The API key never reaches the browser. */
export async function fetchVideoEvidence(videoId: string, signal?: AbortSignal): Promise<EvidenceResponse> {
  let res: Response;
  try {
    res = await fetch(`/api/youtube?id=${encodeURIComponent(videoId)}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error('Could not reach the ADVERE evidence service. Check your connection and retry.');
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const msg = (body as { error?: string } | null)?.error;
    throw new Error(msg || `Evidence service returned an error (HTTP ${res.status}).`);
  }
  return body as EvidenceResponse;
}

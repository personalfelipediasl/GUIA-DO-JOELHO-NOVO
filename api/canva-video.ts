import type { IncomingMessage, ServerResponse } from 'http';

interface ResolvedCanvaVideo {
  mp4Url: string;
  posterUrl?: string;
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const cache = new Map<string, { data: ResolvedCanvaVideo; expiresAt: number }>();

const CANVA_DESIGN_REGEX =
  /^https:\/\/(?:www\.)?canva\.com\/design\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)(?:\/|$|\?)/i;

function unescapeJsonUrl(raw: string): string {
  return raw.replace(/\\u0026/g, '&').replace(/\\\//g, '/');
}

const SIGNED_URL_BUFFER_MS = 10 * 60 * 1000;

function isSignedMp4NearExpiry(mp4Url?: string): boolean {
  if (!mp4Url) return true;
  try {
    const parsed = new URL(mp4Url);
    const exp = Number(parsed.searchParams.get('exp'));
    if (!Number.isFinite(exp) || exp <= 0) return false;
    return exp * 1000 - SIGNED_URL_BUFFER_MS <= Date.now();
  } catch {
    return false;
  }
}

async function resolveCanvaVideoForVercel(
  rawUrl: string,
  qualityPreference: '720p' | '480p' = '480p',
  forceRefresh: boolean = false
): Promise<ResolvedCanvaVideo | null> {
  const match = rawUrl.trim().match(CANVA_DESIGN_REGEX);
  if (!match) return null;

  const [, designId, shareToken] = match;
  const cacheKey = `${designId}/${shareToken}:${qualityPreference}`;
  if (!forceRefresh) {
    const cached = cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now() && !isSignedMp4NearExpiry(cached.data.mp4Url)) {
      return cached.data;
    }
    cache.delete(cacheKey);
  } else {
    cache.delete(cacheKey);
  }

  const embedUrl = `https://www.canva.com/design/${designId}/${shareToken}/view?embed`;
  const response = await fetch(embedUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return null;
  const html = await response.text();

  const qualityOrder =
    qualityPreference === '480p'
      ? ['480P', '720P', '240P', '1080P']
      : ['720P', '480P', '1080P', '240P'];
  const candidates: Array<{ url: string; quality: string }> = [];
  const qualityRegex =
    /"url":"(https:\/\/media\.canva\.com\/v2\/files\/[^"]+\.mp4[^"]*)"[^}]*"quality":"([^"]+)"/g;

  for (const item of html.matchAll(qualityRegex)) {
    candidates.push({ url: unescapeJsonUrl(item[1]), quality: item[2] });
  }

  let mp4Url: string | undefined;
  for (const q of qualityOrder) {
    const hit = candidates.find((c) => c.quality === q);
    if (hit) {
      mp4Url = hit.url;
      break;
    }
  }

  if (!mp4Url) {
    const fallbackMatch = html.match(/https:\/\/media\.canva\.com\/v2\/files\/[^"\\]+\.mp4[^"\\]*/);
    if (fallbackMatch) {
      mp4Url = unescapeJsonUrl(fallbackMatch[0]);
    }
  }

  if (!mp4Url) return null;

  let posterUrl: string | undefined;
  const posterMatch = html.match(
    /"posterframes":\[\{"A":"(https:\/\/media\.canva\.com\/v2\/files\/[^"]+)"/
  );
  if (posterMatch) {
    posterUrl = unescapeJsonUrl(posterMatch[1]);
  } else {
    const docImgMatch = html.match(/https:\/\/media\.canva\.com\/v2\/document-image\/[^"\\]+/);
    if (docImgMatch) {
      posterUrl = unescapeJsonUrl(docImgMatch[0]);
    }
  }

  const result: ResolvedCanvaVideo = { mp4Url, posterUrl };
  cache.set(cacheKey, { data: result, expiresAt: Date.now() + CACHE_TTL_MS });
  return result;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const requestUrl = new URL(req.url || '/', 'http://localhost');
    const targetUrl = requestUrl.searchParams.get('url') || '';
    const quality = requestUrl.searchParams.get('quality') === '720p' ? '720p' : '480p';
    const fresh = requestUrl.searchParams.get('fresh') === '1';
    const resolved = await resolveCanvaVideoForVercel(targetUrl, quality, fresh);

    if (!resolved) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Video stream not found' }));
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store, must-revalidate');
    res.end(JSON.stringify(resolved));
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Failed to resolve video' }));
  }
}

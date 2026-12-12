import { clientsClaim } from 'workbox-core';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
  type PrecacheEntry,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

export const OFFLINE_VIDEO_CACHE = 'joelho-novo-videos-v1';

interface SwGlobalScope {
  __WB_MANIFEST: Array<PrecacheEntry | string>;
  skipWaiting: () => Promise<void>;
}

(self as unknown as SwGlobalScope).skipWaiting();
clientsClaim();

cleanupOutdatedCaches();
const precacheEntries = ((self as unknown as SwGlobalScope).__WB_MANIFEST || []).filter(
  (entry) => {
    const entryUrl = typeof entry === 'string' ? entry : entry.url;
    return !entryUrl.endsWith('manifest.webmanifest');
  }
);
precacheAndRoute(precacheEntries);

// Serve cached offline videos with full HTTP 206 Partial Content byte-range support (essential for iOS Safari & Android)
async function serveOfflineVideo(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const cache = await caches.open(OFFLINE_VIDEO_CACHE);
  const cached = await cache.match(url.pathname);

  if (!cached) {
    return new Response('Offline video not found', { status: 404 });
  }

  const fullBlob = await cached.blob();
  const total = fullBlob.size;
  if (!total || total <= 0) {
    await cache.delete(url.pathname).catch(() => {});
    return new Response('Invalid offline video cache', { status: 404 });
  }
  const rangeHeader = request.headers.get('range');

  if (!rangeHeader) {
    return new Response(fullBlob, {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Accept-Ranges': 'bytes',
        'Content-Length': String(total),
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  }

  const match = /bytes=(\d*)-(\d*)/i.exec(rangeHeader);
  if (!match) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` },
    });
  }

  let start = match[1] ? Number(match[1]) : 0;
  const MAX_RANGE_CHUNK_BYTES = 1024 * 1024;
  let end = match[2]
    ? Number(match[2])
    : Math.min(start + MAX_RANGE_CHUNK_BYTES - 1, total - 1);

  if (!match[1] && match[2]) {
    const suffixLength = Number(match[2]);
    start = Math.max(0, total - suffixLength);
    end = total - 1;
  }

  end = Math.min(end, total - 1);

  if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= total || start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` },
    });
  }

  const chunk = fullBlob.slice(start, end + 1, 'video/mp4');
  const chunkBuffer = await chunk.arrayBuffer();
  return new Response(chunkBuffer, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': 'video/mp4',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(chunkBuffer.byteLength),
      'Cache-Control': 'public, max-age=31536000',
    },
  });
}

async function serveOfflinePoster(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const cache = await caches.open(OFFLINE_VIDEO_CACHE);
  const cached = await cache.match(url.pathname);
  if (!cached) {
    return new Response('Poster not found', { status: 404 });
  }
  return cached;
}

registerRoute(
  ({ url, request }) =>
    request.method === 'GET' && url.pathname.startsWith('/_offline-video/'),
  ({ request }) => serveOfflineVideo(request)
);

registerRoute(
  ({ url, request }) =>
    request.method === 'GET' && url.pathname.startsWith('/_offline-poster/'),
  ({ request }) => serveOfflinePoster(request)
);

// Let /api/* requests go directly to the network without Service Worker interception (prevents iOS cold-start SW stalls)

// Cache Google Fonts stylesheets & font files for full offline typography
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new CacheFirst({
    cacheName: 'google-fonts-stylesheets',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }),
    ],
  })
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts-webfonts',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }),
    ],
  })
);

// SPA offline navigation fallback (excluding API and virtual offline media paths)
if (import.meta.env.PROD) {
  registerRoute(
    new NavigationRoute(createHandlerBoundToURL('/index.html'), {
      denylist: [/^\/api\//, /^\/_offline-video\//, /^\/_offline-poster\//],
    })
  );
}

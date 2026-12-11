import {
  APP_CARDS,
  ASSISTANT_FLOWS,
  EXERCISES_DATABASE,
  FAQ_ITEMS,
  FORBIDDEN_EXERCISES,
  INTRO_VIDEO_URL,
  MASTER_LESSON_VIDEO_URL,
  SECRET_EXERCISES,
} from '../data/appData';

const DB_NAME = 'joelho-novo-offline-db';
const DB_VERSION = 2;
const VIDEO_STORE = 'videos';
const VIDEO_META_STORE = 'videoMeta';
const SNAPSHOT_STORE = 'appSnapshot';
const OFFLINE_VIDEO_CACHE = 'joelho-novo-videos-v1';
const SYNC_COMPLETED_KEY = 'joelho_novo_offline_synced_v1';

interface StoredVideoRecord {
  key: string;
  embedUrl: string;
  mp4Blob: Blob;
  posterBlob?: Blob;
  sizeBytes: number;
  updatedAt: number;
}

interface StoredVideoMeta {
  key: string;
  sizeBytes: number;
  updatedAt: number;
  posterBlob?: Blob;
}

export interface OfflineSyncState {
  isSyncing: boolean;
  totalVideos: number;
  cachedVideos: number;
  failedVideos: number;
  totalBytes: number;
  isComplete: boolean;
  lastSyncedAt: number | null;
  error: string | null;
}

const CANVA_KEY_REGEX = /canva\.com\/design\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)/i;

export function extractCanvaVideoKey(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const match = rawUrl.trim().match(CANVA_KEY_REGEX);
  if (!match) return null;
  return `${match[1]}/${match[2]}`;
}

export function normalizeCanvaUrl(rawUrl: string): string {
  const key = extractCanvaVideoKey(rawUrl);
  if (!key) return rawUrl.trim();
  const isWatch = rawUrl.includes('/watch');
  return `https://www.canva.com/design/${key}/${isWatch ? 'watch' : 'view'}?embed`;
}

export function getOfflineVideoCachePath(key: string): string {
  return `/_offline-video/${key}.mp4`;
}

export function getOfflinePosterCachePath(key: string): string {
  return `/_offline-poster/${key}.jpg`;
}

export function getAllOfflineCanvaUrls(): string[] {
  const seen = new Set<string>();
  const urls: string[] = [];

  const add = (raw?: string) => {
    const key = extractCanvaVideoKey(raw);
    if (!key || seen.has(key)) return;
    seen.add(key);
    urls.push(normalizeCanvaUrl(raw!));
  };

  add(INTRO_VIDEO_URL);
  add(MASTER_LESSON_VIDEO_URL);

  for (const ex of EXERCISES_DATABASE) {
    if (
      ex.category === 'unilaterais' ||
      ex.category === 'estabilidade' ||
      ex.category === 'extensao_joelho'
    ) {
      continue;
    }
    add(ex.videoUrl);
  }

  for (const ex of FORBIDDEN_EXERCISES) {
    add(ex.videoUrl);
  }

  return urls;
}

// Reference-counted fallback Blob URLs (used only when Service Worker controller is not yet controlling)
const activeObjectUrls = new Map<
  string,
  { mp4Url: string; posterUrl?: string; refCount: number }
>();

let dbPromise: Promise<IDBDatabase> | null = null;

function openOfflineDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = request.result;
      const tx = request.transaction;

      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(VIDEO_META_STORE)) {
        db.createObjectStore(VIDEO_META_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
        db.createObjectStore(SNAPSHOT_STORE, { keyPath: 'key' });
      }

      if (event.oldVersion < 2 && tx && db.objectStoreNames.contains(VIDEO_STORE)) {
        const videoStore = tx.objectStore(VIDEO_STORE);
        const metaStore = tx.objectStore(VIDEO_META_STORE);
        const cursorReq = videoStore.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor) return;
          const record = cursor.value as StoredVideoRecord;
          if (record?.key) {
            metaStore.put({
              key: record.key,
              sizeBytes: record.sizeBytes || record.mp4Blob?.size || 0,
              updatedAt: record.updatedAt || Date.now(),
              posterBlob: record.posterBlob,
            } satisfies StoredVideoMeta);
          }
          cursor.continue();
        };
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open offline database'));
    };
  });

  return dbPromise;
}

export async function persistAppDataSnapshot(): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
      const store = tx.objectStore(SNAPSHOT_STORE);
      store.put({
        key: 'catalog_v1',
        payload: {
          cards: APP_CARDS,
          exercises: EXERCISES_DATABASE,
          forbiddenExercises: FORBIDDEN_EXERCISES,
          secretExercises: SECRET_EXERCISES,
          faqs: FAQ_ITEMS,
          assistantFlows: ASSISTANT_FLOWS,
        },
        updatedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Best effort if IndexedDB is blocked in private mode
  }
}

function ensureMp4MimeBlob(blob: Blob): Blob {
  if (blob.type && blob.type.toLowerCase().startsWith('video/')) {
    return blob;
  }
  return new Blob([blob], { type: 'video/mp4' });
}

async function putVideoInCacheStorage(
  key: string,
  mp4Blob: Blob,
  posterBlob?: Blob
): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(OFFLINE_VIDEO_CACHE);
    const cleanMp4 = ensureMp4MimeBlob(mp4Blob);
    await cache.put(
      getOfflineVideoCachePath(key),
      new Response(cleanMp4, {
        status: 200,
        headers: {
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
          'Content-Length': String(cleanMp4.size),
        },
      })
    );
    if (posterBlob && posterBlob.size > 0) {
      await cache.put(
        getOfflinePosterCachePath(key),
        new Response(posterBlob, {
          status: 200,
          headers: {
            'Content-Type': posterBlob.type || 'image/jpeg',
            'Content-Length': String(posterBlob.size),
          },
        })
      );
    }
    return true;
  } catch {
    return false;
  }
}

export async function acquireOfflineVideo(
  rawUrl: string
): Promise<{ mp4Url: string; posterUrl?: string; isBlobUrl: boolean } | null> {
  const key = extractCanvaVideoKey(rawUrl);
  if (!key) return null;

  // 1. Best path: Service Worker CacheStorage + 206 Partial Content Range streaming (zero RAM bloat, native iOS/Android)
  const swReady = typeof navigator !== 'undefined' && Boolean(navigator.serviceWorker?.controller);
  if (swReady && typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(OFFLINE_VIDEO_CACHE);
      const videoPath = getOfflineVideoCachePath(key);
      const posterPath = getOfflinePosterCachePath(key);
      const match = await cache.match(videoPath);
      if (match) {
        const posterMatch = await cache.match(posterPath);
        return {
          mp4Url: videoPath,
          posterUrl: posterMatch ? posterPath : undefined,
          isBlobUrl: false,
        };
      }
    } catch {
      // Fall through to IndexedDB fallback
    }
  }

  // 2. Fallback: IndexedDB Blob record (and promote to CacheStorage for future SW Range streaming)
  const existing = activeObjectUrls.get(key);
  if (existing) {
    existing.refCount += 1;
    return { mp4Url: existing.mp4Url, posterUrl: existing.posterUrl, isBlobUrl: true };
  }

  try {
    const db = await openOfflineDb();
    const record = await new Promise<StoredVideoRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_STORE).get(key);
      req.onsuccess = () => resolve(req.result as StoredVideoRecord | undefined);
      req.onerror = () => reject(req.error);
    });

    if (!record || !record.mp4Blob) return null;

    if (swReady) {
      const storedInCache = await putVideoInCacheStorage(key, record.mp4Blob, record.posterBlob);
      if (storedInCache) {
        const dtx = db.transaction(VIDEO_STORE, 'readwrite');
        dtx.objectStore(VIDEO_STORE).delete(key);
        return {
          mp4Url: getOfflineVideoCachePath(key),
          posterUrl: record.posterBlob ? getOfflinePosterCachePath(key) : undefined,
          isBlobUrl: false,
        };
      }
    }

    const raced = activeObjectUrls.get(key);
    if (raced) {
      raced.refCount += 1;
      return { mp4Url: raced.mp4Url, posterUrl: raced.posterUrl, isBlobUrl: true };
    }

    const mp4Url = URL.createObjectURL(ensureMp4MimeBlob(record.mp4Blob));
    const posterUrl = record.posterBlob ? URL.createObjectURL(record.posterBlob) : undefined;
    activeObjectUrls.set(key, { mp4Url, posterUrl, refCount: 1 });
    return { mp4Url, posterUrl, isBlobUrl: true };
  } catch {
    return null;
  }
}

export function releaseOfflineVideo(rawUrl?: string): void {
  const key = extractCanvaVideoKey(rawUrl);
  if (!key) return;
  const entry = activeObjectUrls.get(key);
  if (!entry) return;

  entry.refCount -= 1;
  if (entry.refCount <= 0) {
    try {
      URL.revokeObjectURL(entry.mp4Url);
      if (entry.posterUrl) URL.revokeObjectURL(entry.posterUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrls.delete(key);
  }
}

export function releaseAllActiveOfflineVideos(): void {
  for (const [key, entry] of activeObjectUrls.entries()) {
    try {
      URL.revokeObjectURL(entry.mp4Url);
      if (entry.posterUrl) URL.revokeObjectURL(entry.posterUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrls.delete(key);
  }
}

async function hasStoredVideo(key: string): Promise<boolean> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(OFFLINE_VIDEO_CACHE);
      const match = await cache.match(getOfflineVideoCachePath(key));
      if (match) return true;
    } catch {
      // Ignore CacheStorage errors
    }
  }

  try {
    const db = await openOfflineDb();
    return await new Promise<boolean>((resolve) => {
      const tx = db.transaction(VIDEO_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_STORE).getKey(key);
      req.onsuccess = () => resolve(req.result !== undefined);
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

async function saveVideoOffline(
  key: string,
  embedUrl: string,
  mp4Blob: Blob,
  posterBlob?: Blob
): Promise<boolean> {
  const cleanMp4 = ensureMp4MimeBlob(mp4Blob);
  const sizeBytes = cleanMp4.size + (posterBlob?.size || 0);
  const updatedAt = Date.now();

  const cachedInSw = await putVideoInCacheStorage(key, cleanMp4, posterBlob);
  const db = await openOfflineDb();

  await new Promise<void>((resolve, reject) => {
    const stores = cachedInSw ? [VIDEO_META_STORE] : [VIDEO_STORE, VIDEO_META_STORE];
    const tx = db.transaction(stores, 'readwrite');
    if (!cachedInSw) {
      tx.objectStore(VIDEO_STORE).put({
        key,
        embedUrl,
        mp4Blob: cleanMp4,
        posterBlob,
        sizeBytes,
        updatedAt,
      } satisfies StoredVideoRecord);
    }
    tx.objectStore(VIDEO_META_STORE).put({
      key,
      sizeBytes,
      updatedAt,
    } satisfies StoredVideoMeta);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return true;
}

export async function cacheCanvaVideoFromStream(
  embedUrl: string,
  mp4Url: string,
  posterUrl?: string
): Promise<boolean> {
  const key = extractCanvaVideoKey(embedUrl);
  if (!key) return false;
  if (await hasStoredVideo(key)) return true;

  try {
    const mp4Response = await fetch(mp4Url, { mode: 'cors', credentials: 'omit' });
    if (!mp4Response.ok) return false;

    let posterBlob: Blob | undefined;
    if (posterUrl) {
      try {
        const posterRes = await fetch(posterUrl, { mode: 'cors', credentials: 'omit' });
        if (posterRes.ok) {
          posterBlob = await posterRes.blob();
        }
      } catch {
        // Poster is optional offline
      }
    }

    // Stream directly into CacheStorage without allocating multi-MB Blobs in JS heap when available
    if (typeof caches !== 'undefined') {
      try {
        const contentLengthHeader = Number(mp4Response.headers.get('content-length') || 0);
        const cache = await caches.open(OFFLINE_VIDEO_CACHE);
        const videoHeaders = new Headers({
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
        });
        if (contentLengthHeader > 0) {
          videoHeaders.set('Content-Length', String(contentLengthHeader));
        }

        await cache.put(
          getOfflineVideoCachePath(key),
          new Response(mp4Response.body, { status: 200, headers: videoHeaders })
        );

        let storedSize = contentLengthHeader;
        if (!storedSize) {
          const checkResp = await cache.match(getOfflineVideoCachePath(key));
          const len = Number(checkResp?.headers.get('content-length') || 0);
          storedSize = len > 0 ? len : (await checkResp?.arrayBuffer())?.byteLength || 0;
        }

        if (storedSize <= 0) {
          await cache.delete(getOfflineVideoCachePath(key));
          return false;
        }

        if (posterBlob && posterBlob.size > 0) {
          await cache.put(
            getOfflinePosterCachePath(key),
            new Response(posterBlob, {
              status: 200,
              headers: {
                'Content-Type': posterBlob.type || 'image/jpeg',
                'Content-Length': String(posterBlob.size),
              },
            })
          );
        }

        const db = await openOfflineDb();
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction([VIDEO_META_STORE], 'readwrite');
          tx.objectStore(VIDEO_META_STORE).put({
            key,
            sizeBytes: storedSize + (posterBlob?.size || 0),
            updatedAt: Date.now(),
          } satisfies StoredVideoMeta);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });

        return true;
      } catch {
        // Fall through to Blob/IndexedDB fallback below
      }
    }

    if (mp4Response.bodyUsed) return false;
    const rawBlob = await mp4Response.blob();
    if (!rawBlob.size) return false;
    return await saveVideoOffline(key, embedUrl, rawBlob, posterBlob);
  } catch {
    return false;
  }
}

const listeners = new Set<(state: OfflineSyncState) => void>();
const ALL_URLS = getAllOfflineCanvaUrls();

let syncState: OfflineSyncState = {
  isSyncing: false,
  totalVideos: ALL_URLS.length,
  cachedVideos: 0,
  failedVideos: 0,
  totalBytes: 0,
  isComplete: false,
  lastSyncedAt: null,
  error: null,
};

function emitState() {
  for (const listener of listeners) {
    listener({ ...syncState });
  }
}

export function subscribeOfflineSync(listener: (state: OfflineSyncState) => void): () => void {
  listeners.add(listener);
  listener({ ...syncState });
  return () => {
    listeners.delete(listener);
  };
}

export function getOfflineSyncState(): OfflineSyncState {
  return { ...syncState };
}

export async function refreshOfflineInventory(): Promise<OfflineSyncState> {
  const urls = getAllOfflineCanvaUrls();
  try {
    const db = await openOfflineDb();
    const metas = await new Promise<StoredVideoMeta[]>((resolve, reject) => {
      const tx = db.transaction(VIDEO_META_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_META_STORE).getAll();
      req.onsuccess = () => resolve((req.result || []) as StoredVideoMeta[]);
      req.onerror = () => reject(req.error);
    });

    const cachedKeySet = new Set(metas.map((r) => r.key));
    const cachedCount = urls.filter((u) => {
      const key = extractCanvaVideoKey(u);
      return key ? cachedKeySet.has(key) : false;
    }).length;
    const totalBytes = metas.reduce((acc, r) => acc + (r.sizeBytes || 0), 0);

    syncState = {
      ...syncState,
      totalVideos: urls.length,
      cachedVideos: cachedCount,
      totalBytes,
      isComplete: cachedCount >= urls.length && urls.length > 0,
      lastSyncedAt:
        Number(localStorage.getItem(SYNC_COMPLETED_KEY)) ||
        (metas.length ? Math.max(...metas.map((r) => r.updatedAt)) : null),
    };
  } catch {
    // Keep default state
  }
  emitState();
  return { ...syncState };
}

let activeSyncPromise: Promise<OfflineSyncState> | null = null;

export async function syncAllOfflineData(): Promise<OfflineSyncState> {
  if (activeSyncPromise) return activeSyncPromise;

  activeSyncPromise = (async () => {
    const urls = getAllOfflineCanvaUrls();

    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }

    await persistAppDataSnapshot();
    await refreshOfflineInventory();

    if (syncState.isComplete) {
      return { ...syncState };
    }

    if (!navigator.onLine) {
      syncState = {
        ...syncState,
        isSyncing: false,
        error: 'Sem conexão com a internet no momento.',
      };
      emitState();
      return { ...syncState };
    }

    syncState = {
      ...syncState,
      isSyncing: true,
      failedVideos: 0,
      error: null,
    };
    emitState();

    const missingUrls: string[] = [];
    for (const url of urls) {
      const key = extractCanvaVideoKey(url);
      if (key && !(await hasStoredVideo(key))) {
        missingUrls.push(url);
      }
    }

    const waitWhileVideoPlaying = async () => {
      while (typeof document !== 'undefined') {
        const playing = Array.from(document.querySelectorAll('video')).some(
          (v) => !v.paused && !v.ended
        );
        if (!playing) break;
        await new Promise((r) => setTimeout(r, 1500));
      }
    };

    for (const embedUrl of missingUrls) {
      if (!navigator.onLine) break;
      await waitWhileVideoPlaying();
      if (!navigator.onLine) break;
      const key = extractCanvaVideoKey(embedUrl);
      if (!key) continue;

      try {
        const apiRes = await fetch(
          `/api/canva-video?url=${encodeURIComponent(embedUrl)}&quality=480p`
        );
        if (!apiRes.ok) {
          syncState = { ...syncState, failedVideos: syncState.failedVideos + 1 };
          emitState();
          continue;
        }

        const resolved = (await apiRes.json()) as { mp4Url?: string; posterUrl?: string };
        if (!resolved?.mp4Url) {
          syncState = { ...syncState, failedVideos: syncState.failedVideos + 1 };
          emitState();
          continue;
        }

        await waitWhileVideoPlaying();
        const saved = await cacheCanvaVideoFromStream(
          embedUrl,
          resolved.mp4Url,
          resolved.posterUrl
        );
        if (saved) {
          await refreshOfflineInventory();
        } else {
          syncState = { ...syncState, failedVideos: syncState.failedVideos + 1 };
          emitState();
        }
      } catch {
        syncState = { ...syncState, failedVideos: syncState.failedVideos + 1 };
        emitState();
      }

      await new Promise((r) => setTimeout(r, 200));
    }

    await refreshOfflineInventory();

    if (syncState.isComplete) {
      const now = Date.now();
      localStorage.setItem(SYNC_COMPLETED_KEY, String(now));
      syncState = {
        ...syncState,
        isSyncing: false,
        lastSyncedAt: now,
        error: null,
      };
    } else {
      syncState = {
        ...syncState,
        isSyncing: false,
        error: !navigator.onLine
          ? 'Conexão interrompida. O download continuará quando voltar online.'
          : syncState.failedVideos > 0
          ? 'Alguns vídeos não puderam ser baixados agora. Toque para tentar novamente.'
          : null,
      };
    }

    emitState();
    return { ...syncState };
  })().finally(() => {
    activeSyncPromise = null;
  });

  return activeSyncPromise;
}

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

// Reference-counted session object URL cache so Blob URLs are immediately revoked when no player mounts them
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

      // Migrate v1 videos metadata one record at a time via cursor so large MP4 blobs are never buffered at once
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

export async function acquireOfflineVideo(
  rawUrl: string
): Promise<{ mp4Url: string; posterUrl?: string } | null> {
  const key = extractCanvaVideoKey(rawUrl);
  if (!key) return null;

  const existing = activeObjectUrls.get(key);
  if (existing) {
    existing.refCount += 1;
    return { mp4Url: existing.mp4Url, posterUrl: existing.posterUrl };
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

    // Re-check in case another parallel call acquired it while waiting for IndexedDB
    const raced = activeObjectUrls.get(key);
    if (raced) {
      raced.refCount += 1;
      return { mp4Url: raced.mp4Url, posterUrl: raced.posterUrl };
    }

    const mp4Url = URL.createObjectURL(ensureMp4MimeBlob(record.mp4Blob));
    const posterUrl = record.posterBlob ? URL.createObjectURL(record.posterBlob) : undefined;
    activeObjectUrls.set(key, { mp4Url, posterUrl, refCount: 1 });
    return { mp4Url, posterUrl };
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

// Backwards-compatible alias that acquires a ref-counted offline URL
export async function getOfflineVideo(
  rawUrl: string
): Promise<{ mp4Url: string; posterUrl?: string } | null> {
  return acquireOfflineVideo(rawUrl);
}

async function hasStoredVideo(key: string): Promise<boolean> {
  if (activeObjectUrls.has(key)) return true;
  try {
    const db = await openOfflineDb();
    return await new Promise<boolean>((resolve) => {
      const tx = db.transaction(VIDEO_META_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_META_STORE).getKey(key);
      req.onsuccess = () => {
        if (req.result !== undefined) {
          resolve(true);
          return;
        }
        // Fallback check on main video store
        const vtx = db.transaction(VIDEO_STORE, 'readonly');
        const vreq = vtx.objectStore(VIDEO_STORE).getKey(key);
        vreq.onsuccess = () => resolve(vreq.result !== undefined);
        vreq.onerror = () => resolve(false);
      };
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

async function saveVideoRecord(record: StoredVideoRecord): Promise<void> {
  const db = await openOfflineDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([VIDEO_STORE, VIDEO_META_STORE], 'readwrite');
    tx.objectStore(VIDEO_STORE).put(record);
    tx.objectStore(VIDEO_META_STORE).put({
      key: record.key,
      sizeBytes: record.sizeBytes,
      updatedAt: record.updatedAt,
      posterBlob: record.posterBlob,
    } satisfies StoredVideoMeta);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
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
    const mp4Response = await fetch(mp4Url);
    if (!mp4Response.ok) return false;
    const rawBlob = await mp4Response.blob();
    if (!rawBlob.size) return false;
    const mp4Blob = ensureMp4MimeBlob(rawBlob);

    let posterBlob: Blob | undefined;
    if (posterUrl) {
      try {
        const posterRes = await fetch(posterUrl);
        if (posterRes.ok) {
          posterBlob = await posterRes.blob();
        }
      } catch {
        // Poster is optional offline
      }
    }

    await saveVideoRecord({
      key,
      embedUrl,
      mp4Blob,
      posterBlob,
      sizeBytes: mp4Blob.size + (posterBlob?.size || 0),
      updatedAt: Date.now(),
    });
    return true;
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
    // Read ONLY lightweight metadata (no heavy MP4 blobs loaded into RAM!)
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

    // Sequential 1-at-a-time download keeps mobile RAM and network completely smooth
    for (const embedUrl of missingUrls) {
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

      // Brief yield between downloads so UI scrolling & video playback stay fluid
      await new Promise((r) => setTimeout(r, 150));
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

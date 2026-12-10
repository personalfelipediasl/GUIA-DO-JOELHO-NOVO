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
const DB_VERSION = 1;
const VIDEO_STORE = 'videos';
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
    if (ex.category === 'unilaterais' || ex.category === 'estabilidade' || ex.category === 'extensao_joelho') {
      continue;
    }
    add(ex.videoUrl);
  }

  for (const ex of FORBIDDEN_EXERCISES) {
    add(ex.videoUrl);
  }

  return urls;
}

// Persistent session cache of Blob object URLs so players reuse fast local streams without flicker
const objectUrlCache = new Map<string, { mp4Url: string; posterUrl?: string }>();

let dbPromise: Promise<IDBDatabase> | null = null;

function openOfflineDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
        db.createObjectStore(SNAPSHOT_STORE, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open offline database'));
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

export async function getOfflineVideo(
  rawUrl: string
): Promise<{ mp4Url: string; posterUrl?: string } | null> {
  const key = extractCanvaVideoKey(rawUrl);
  if (!key) return null;

  const inMemory = objectUrlCache.get(key);
  if (inMemory) return inMemory;

  try {
    const db = await openOfflineDb();
    const record = await new Promise<StoredVideoRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_STORE).get(key);
      req.onsuccess = () => resolve(req.result as StoredVideoRecord | undefined);
      req.onerror = () => reject(req.error);
    });

    if (!record || !record.mp4Blob) return null;

    const mp4Url = URL.createObjectURL(record.mp4Blob);
    const posterUrl = record.posterBlob ? URL.createObjectURL(record.posterBlob) : undefined;
    const entry = { mp4Url, posterUrl };
    objectUrlCache.set(key, entry);
    return entry;
  } catch {
    return null;
  }
}

async function hasStoredVideo(key: string): Promise<boolean> {
  if (objectUrlCache.has(key)) return true;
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

async function saveVideoRecord(record: StoredVideoRecord): Promise<void> {
  const db = await openOfflineDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readwrite');
    tx.objectStore(VIDEO_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  if (!objectUrlCache.has(record.key)) {
    objectUrlCache.set(record.key, {
      mp4Url: URL.createObjectURL(record.mp4Blob),
      posterUrl: record.posterBlob ? URL.createObjectURL(record.posterBlob) : undefined,
    });
  }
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
    const mp4Blob = await mp4Response.blob();
    if (!mp4Blob.size) return false;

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
    const records = await new Promise<StoredVideoRecord[]>((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_STORE).getAll();
      req.onsuccess = () => resolve((req.result || []) as StoredVideoRecord[]);
      req.onerror = () => reject(req.error);
    });

    const cachedKeySet = new Set(records.map((r) => r.key));
    const cachedCount = urls.filter((u) => {
      const key = extractCanvaVideoKey(u);
      return key ? cachedKeySet.has(key) : false;
    }).length;
    const totalBytes = records.reduce((acc, r) => acc + (r.sizeBytes || 0), 0);

    syncState = {
      ...syncState,
      totalVideos: urls.length,
      cachedVideos: cachedCount,
      totalBytes,
      isComplete: cachedCount >= urls.length && urls.length > 0,
      lastSyncedAt:
        Number(localStorage.getItem(SYNC_COMPLETED_KEY)) ||
        (records.length ? Math.max(...records.map((r) => r.updatedAt)) : null),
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

    // Ask browser for persistent storage so iOS/Android won't evict offline videos
    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }

    await persistAppDataSnapshot();
    await refreshOfflineInventory();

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

    // Determine missing videos
    const missingUrls: string[] = [];
    for (const url of urls) {
      const key = extractCanvaVideoKey(url);
      if (key && !(await hasStoredVideo(key))) {
        missingUrls.push(url);
      }
    }

    // Download 3 videos in parallel using compact 480p stream for fast mobile storage
    const CONCURRENCY = 3;
    let cursor = 0;

    const worker = async () => {
      while (cursor < missingUrls.length) {
        if (!navigator.onLine) break;
        const idx = cursor++;
        const embedUrl = missingUrls[idx];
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
      }
    };

    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, Math.max(1, missingUrls.length)) }, worker));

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

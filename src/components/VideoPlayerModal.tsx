import React, { useState, useEffect, useRef, useId, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { X, CheckCircle, Play, Compass, ArrowRight, WifiOff } from 'lucide-react';
import {
  acquireOfflineVideo,
  releaseOfflineVideo,
} from '../utils/offlineStorage';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface VideoPlayerModalProps {
  title: string;
  description: string;
  videoUrl?: string;
  loop?: boolean;
  onClose: () => void;
  onOpenAssistant?: () => void;
  onNextVideo?: () => void;
}

export const isDirectVideoUrl = (rawUrl?: string): boolean => {
  if (!rawUrl) return false;
  const cleanUrl = rawUrl.trim().split('?')[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v|ogg)$/.test(cleanUrl);
};

export const getEmbedUrl = (rawUrl?: string, loop: boolean = false, autoplay: boolean = true): string => {
  if (!rawUrl) return '';
  let url = rawUrl.trim();

  // If full <iframe> code was provided, extract the src attribute
  const srcMatch = url.match(/src=["']([^"']+)["']/i);
  if (srcMatch && srcMatch[1]) {
    url = srcMatch[1];
  }

  // Canva short links mapping to clean embed URLs
  const canvaShortMap: Record<string, string> = {
    '7brmvj0bgefxte2': 'https://www.canva.com/design/DAHX52HCJrs/6kutZvZnivCHGWEYJgmMzw/view?embed',
    '11vxfhul0s8dcnq': 'https://www.canva.com/design/DAHX56qmeBs/PFmn1xSRh6KKW683hJPsjQ/view?embed',
    '001w9q1auepijmi': 'https://www.canva.com/design/DAHX5_jrOF4/w-dUc3WGt_4lF56gcAuu4A/view?embed',
    'tk0v7d1syuntv7c': 'https://www.canva.com/design/DAHX5xcmX2k/YpxCkezFoZlCv866T2nLKQ/view?embed',
    'i8q4t3pe0mjn1pe': 'https://www.canva.com/design/DAHc-q8y1s8/4TSr0e7WmI0OSLt_01L3mA/watch?embed',
    'iez8gbfjbs6w4ev': 'https://www.canva.com/design/DAHcqkkIYSU/_fIgCfmbdCkcVnVGaElB7A/watch?embed',
    'r72ygpc28jt51vx': 'https://www.canva.com/design/DAHc-xuBm80/hPsWcoIg7i0kxy1LwA5oxg/view?embed',
    'a63xkk3301o0anp': 'https://www.canva.com/design/DAHc-6urpFw/WsAxyktMmVtAJMMn6CkEcA/view?embed',
    '7tnvjghqyb05f92': 'https://www.canva.com/design/DAHc-xtylGE/tSzOXFApjymcrKA5MgCuhA/view?embed',
    'yl70h87kcm2okf8': 'https://www.canva.com/design/DAHc-6CHA3o/g6fgpYZZHoncUlXjXBmqZQ/view?embed',
    'zuqtfn7rtq4vo4p': 'https://www.canva.com/design/DAHc-3bhCys/mXO3kE-EgEVn2q3t0OLUlA/view?embed',
    'et0gzvv3vasb7oh': 'https://www.canva.com/design/DAHc--0t99Y/BfCaPDmVN8WBpvAxTnKTmQ/view?embed',
    'qhssi91ms10x38l': 'https://www.canva.com/design/DAHc--IO0FQ/NyFI0TZJ3BO96Q49839AEg/view?embed',
    'nxklxuj3zym10ts': 'https://www.canva.com/design/DAHc-6GbbY8/xOSTy9eVhC8Zps_6y28Tmg/view?embed',
    's15965dho6l9w5g': 'https://www.canva.com/design/DAHc-02-8xc/ZTY7mQkuFDBdi2Jl8xnPgQ/view?embed',
    'f45nmxt12ny74ch': 'https://www.canva.com/design/DAHc-4jkJUY/nKuT5DjKINggopdSimO5kg/view?embed',
    'rxl5wkc4o9tvm60': 'https://www.canva.com/design/DAHc-xB5GOA/NtRkyJk3jdxurfA391UZGQ/view?embed',
    '2mr97vk2zr6jshx': 'https://www.canva.com/design/DAHdV2Rpb5Q/z1QljjhP3sh0kP80LVogbw/view?embed',
    'w963ojurk3cnjjt': 'https://www.canva.com/design/DAHdV7R8VIs/s7hWfWlyuHuGSUSYcheNFQ/view?embed',
    'cajiinlv85rhrm0': 'https://www.canva.com/design/DAHdV5iwaQs/ywWmNu4rR3MwbMqSS4d15Q/view?embed',
    'k1ohhjqcvkzmem8': 'https://www.canva.com/design/DAHdV1T5qmk/xLFY-8ywgaXVUuwiml0QsQ/view?embed',
    '0z2nv8n1w097z55': 'https://www.canva.com/design/DAHdVwUh-Rk/q6bNliYShcvyvigiIHyNtw/view?embed',
    'zqyy5h9fl184e9z': 'https://www.canva.com/design/DAHdWHpCrGI/qssmv3_uILgqtuQ7gIAVgw/view?embed',
    'qmw7ibcovhpeihr': 'https://www.canva.com/design/DAHdWLGFEZs/qxjieoccly-RE7l8iOslOA/view?embed',
    'p0zy2ig0nljmt33': 'https://www.canva.com/design/DAHdWcqJ_A4/QWumSleWgKonjXDoxlsO9Q/view?embed',
  };

  for (const [slug, embedUrl] of Object.entries(canvaShortMap)) {
    if (url.includes(slug)) {
      return embedUrl;
    }
  }

  // Canva full URLs conversion to embed
  if (url.includes('canva.com/design/')) {
    const canvaDesignMatch = url.match(/canva\.com\/design\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)/);
    if (canvaDesignMatch) {
      return url.includes('/watch')
        ? `https://www.canva.com/design/${canvaDesignMatch[1]}/${canvaDesignMatch[2]}/watch?embed`
        : `https://www.canva.com/design/${canvaDesignMatch[1]}/${canvaDesignMatch[2]}/view?embed`;
    }
    if (!url.includes('embed')) {
      return url.includes('?') ? `${url}&embed` : `${url}?embed`;
    }
    return url;
  }

  // Already Vimeo player embed URL
  if (url.includes('player.vimeo.com/video/')) {
    const [baseUrl, queryString] = url.split('?');
    const searchParams = new URLSearchParams(queryString || '');
    searchParams.set('autoplay', autoplay ? '1' : '0');
    if (!searchParams.has('autopause')) searchParams.set('autopause', '0');
    if (!searchParams.has('playsinline')) searchParams.set('playsinline', '1');
    if (!searchParams.has('title')) searchParams.set('title', '0');
    if (!searchParams.has('byline')) searchParams.set('byline', '0');
    if (!searchParams.has('portrait')) searchParams.set('portrait', '0');
    if (!searchParams.has('badge')) searchParams.set('badge', '0');
    if (!searchParams.has('dnt')) searchParams.set('dnt', '1');
    if (loop) {
      searchParams.set('loop', '1');
    } else {
      searchParams.delete('loop');
    }
    return `${baseUrl}?${searchParams.toString()}`;
  }

  // Standard Vimeo URL with optional hash
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?([0-9]+)(?:\?h=([a-zA-Z0-9_-]+))?/);
  if (vimeoMatch && vimeoMatch[1]) {
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      autopause: '0',
      playsinline: '1',
      title: '0',
      byline: '0',
      portrait: '0',
      badge: '0',
      dnt: '1'
    });
    if (loop) {
      params.set('loop', '1');
    }
    if (vimeoMatch[2]) {
      params.set('h', vimeoMatch[2]);
    }
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?${params.toString()}`;
  }

  let videoId = '';
  const youtuBeMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (youtuBeMatch && youtuBeMatch[1]) {
    videoId = youtuBeMatch[1];
  } else {
    const ytWatchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]+)/);
    if (ytWatchMatch && ytWatchMatch[1]) {
      videoId = ytWatchMatch[1];
    } else {
      const embedMatch = url.match(/youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]+)/);
      if (embedMatch && embedMatch[1]) {
        videoId = embedMatch[1];
      }
    }
  }

  if (videoId) {
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      mute: '0',
      playsinline: '1',
      rel: '0',
      modestbranding: '1',
      controls: '1',
      showinfo: '0',
      iv_load_policy: '3',
      enablejsapi: '1',
      fs: '1'
    });
    if (loop) {
      params.set('loop', '1');
      params.set('playlist', videoId);
    }
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
  }

  const loopQuery = loop ? '&loop=1' : '';
  const autoplayQuery = `autoplay=${autoplay ? '1' : '0'}`;
  if (url.includes('?')) {
    return `${url}&${autoplayQuery}&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3${loopQuery}`;
  }
  return `${url}?${autoplayQuery}&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3${loopQuery}`;
};

export interface ResolvedCanvaMedia {
  mp4Url: string;
  posterUrl?: string;
  isOfflineBlob?: boolean;
}

const REMOTE_CACHE_TTL_MS = 25 * 60 * 1000;
const SIGNED_URL_SAFETY_BUFFER_MS = 2 * 60 * 1000;
const API_RESOLVE_TIMEOUT_MS = 4500;
const MAX_CONCURRENT_API_RESOLVES = 2;
const remoteCanvaMediaCache = new Map<string, { data: ResolvedCanvaMedia; expiresAt: number }>();
const clientCanvaMediaInFlight = new Map<string, Promise<ResolvedCanvaMedia | null>>();

let activeResolveCount = 0;
const resolveWaitQueue: Array<() => void> = [];

function runWithResolveSlot<T>(fn: () => Promise<T>, priority: boolean): Promise<T> {
  if (priority || activeResolveCount < MAX_CONCURRENT_API_RESOLVES) {
    activeResolveCount += 1;
    return fn().finally(() => {
      activeResolveCount = Math.max(0, activeResolveCount - 1);
      const next = resolveWaitQueue.shift();
      if (next) next();
    });
  }

  return new Promise<T>((resolve, reject) => {
    resolveWaitQueue.push(() => {
      activeResolveCount += 1;
      fn()
        .then(resolve, reject)
        .finally(() => {
          activeResolveCount = Math.max(0, activeResolveCount - 1);
          const next = resolveWaitQueue.shift();
          if (next) next();
        });
    });
  });
}

export const isCanvaDesignUrl = (rawUrl?: string): boolean => {
  if (!rawUrl) return false;
  return /canva\.com\/design\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+/i.test(rawUrl);
};

export const isCanvaSignedUrlExpired = (mp4Url?: string): boolean => {
  if (!mp4Url) return true;
  if (mp4Url.startsWith('blob:') || mp4Url.startsWith('/_offline-video/')) return false;
  try {
    const parsed = new URL(mp4Url, typeof window !== 'undefined' ? window.location.origin : 'https://localhost');
    const expParam = parsed.searchParams.get('exp');
    if (!expParam) return false;
    const expSeconds = Number(expParam);
    if (!Number.isFinite(expSeconds) || expSeconds <= 0) return false;
    return expSeconds * 1000 - SIGNED_URL_SAFETY_BUFFER_MS <= Date.now();
  } catch {
    return false;
  }
};

export const clearCanvaMediaSessionCache = (): void => {
  remoteCanvaMediaCache.clear();
  clientCanvaMediaInFlight.clear();
};

export const invalidateCanvaMediaCache = (embedUrl: string): void => {
  remoteCanvaMediaCache.delete(embedUrl);
  clientCanvaMediaInFlight.delete(embedUrl);
  clientCanvaMediaInFlight.delete(`${embedUrl}|fresh`);
};

export const getCachedCanvaMedia = (embedUrl: string): ResolvedCanvaMedia | null => {
  const cached = remoteCanvaMediaCache.get(embedUrl);
  if (cached && cached.expiresAt > Date.now() && !isCanvaSignedUrlExpired(cached.data.mp4Url)) {
    return cached.data;
  }
  remoteCanvaMediaCache.delete(embedUrl);
  return null;
};

export const resolveCanvaMedia = async (
  embedUrl: string,
  options?: { forceRefresh?: boolean; priority?: boolean }
): Promise<ResolvedCanvaMedia | null> => {
  const forceRefresh = Boolean(options?.forceRefresh);
  const priority = Boolean(options?.priority || forceRefresh);
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;

  if (forceRefresh) {
    invalidateCanvaMediaCache(embedUrl);
  }

  // 1. When online: prefer a fresh/valid HTTPS CDN stream (supports native OS byte-range streaming & low RAM)
  if (online) {
    if (!forceRefresh) {
      const cachedRemote = getCachedCanvaMedia(embedUrl);
      if (cachedRemote) return cachedRemote;
    }

    const inFlightKey = forceRefresh ? `${embedUrl}|fresh` : embedUrl;
    const existing = clientCanvaMediaInFlight.get(inFlightKey);
    if (existing) return existing;

    const task = runWithResolveSlot(async (): Promise<ResolvedCanvaMedia | null> => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller
        ? setTimeout(() => controller.abort(), API_RESOLVE_TIMEOUT_MS)
        : null;
      try {
        const apiUrl = `/api/canva-video?url=${encodeURIComponent(embedUrl)}${forceRefresh ? '&fresh=1' : ''}`;
        const response = await fetch(apiUrl, controller ? { signal: controller.signal } : undefined);
        if (response.ok) {
          const data = (await response.json()) as Partial<ResolvedCanvaMedia>;
          if (data && typeof data.mp4Url === 'string' && data.mp4Url) {
            const result: ResolvedCanvaMedia = {
              mp4Url: data.mp4Url,
              posterUrl: typeof data.posterUrl === 'string' ? data.posterUrl : undefined,
              isOfflineBlob: false,
            };
            remoteCanvaMediaCache.set(embedUrl, {
              data: result,
              expiresAt: Date.now() + REMOTE_CACHE_TTL_MS,
            });
            return result;
          }
        }
      } catch {
        // Network error or timeout while navigator.onLine was true -> fall back to offline storage below
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        clientCanvaMediaInFlight.delete(inFlightKey);
      }

      const offlineFallback = await acquireOfflineVideo(embedUrl);
      if (offlineFallback) {
        return {
          mp4Url: offlineFallback.mp4Url,
          posterUrl: offlineFallback.posterUrl,
          isOfflineBlob: offlineFallback.isBlobUrl,
        };
      }
      return null;
    }, priority);

    clientCanvaMediaInFlight.set(inFlightKey, task);
    return task;
  }

  // 2. When offline: serve from SW CacheStorage (206 Range) or ref-counted IndexedDB Blob fallback
  const offline = await acquireOfflineVideo(embedUrl);
  if (offline) {
    return {
      mp4Url: offline.mp4Url,
      posterUrl: offline.posterUrl,
      isOfflineBlob: offline.isBlobUrl,
    };
  }
  return null;
};

const ACTIVE_VIDEO_EVENT = 'joelho:video-activate';

export const MinimalDirectVideoPlayer: React.FC<{
  src: string;
  poster?: string;
  title: string;
  loop?: boolean;
  autoplay?: boolean;
  lazyMount?: boolean;
  onDeactivate?: () => void;
  onResumeCheck?: () => void;
  onError?: () => void;
}> = ({
  src,
  poster,
  title,
  loop = true,
  autoplay = false,
  lazyMount = false,
  onDeactivate,
  onResumeCheck,
  onError,
}) => {
  const instanceId = useId();
  const videoRef = useRef<HTMLVideoElement>(null);
  const savedTimeRef = useRef<number>(0);
  const suppressErrorRef = useRef<boolean>(false);

  const [hasActivated, setHasActivated] = useState<boolean>(() => !lazyMount || autoplay);
  const [decoderEpoch, setDecoderEpoch] = useState<number>(0);
  const [needsTapToPlay, setNeedsTapToPlay] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const stallTimerRef = useRef<number | null>(null);

  const clearStallTimer = useCallback(() => {
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  }, []);

  const armStallWatchdog = useCallback(() => {
    clearStallTimer();
    stallTimerRef.current = window.setTimeout(() => {
      const v = videoRef.current;
      if (!v || v.paused || v.ended) return;
      if (v.readyState < 3 && typeof navigator !== 'undefined' && navigator.onLine) {
        onError?.();
      }
    }, 9000);
  }, [clearStallTimer, onError]);

  const attemptVideoPlay = useCallback((video: HTMLVideoElement, retryOnAbort: boolean = true) => {
    suppressErrorRef.current = false;
    video.muted = false;
    if (savedTimeRef.current > 0 && video.readyState >= 1) {
      video.currentTime = savedTimeRef.current;
    }
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setNeedsTapToPlay(false);
        })
        .catch((err: unknown) => {
          const errName = (err as { name?: string })?.name;
          if (errName === 'NotAllowedError') {
            setIsBuffering(false);
            clearStallTimer();
            setNeedsTapToPlay(true);
          } else if (errName === 'AbortError' && retryOnAbort) {
            window.setTimeout(() => {
              if (videoRef.current === video && !suppressErrorRef.current) {
                attemptVideoPlay(video, false);
              }
            }, 120);
          }
        });
    }
  }, [clearStallTimer]);

  const releaseDecoderElement = useCallback(() => {
    clearStallTimer();
    setIsBuffering(false);
    const video = videoRef.current;
    if (video) {
      suppressErrorRef.current = true;
      try {
        savedTimeRef.current = video.currentTime || savedTimeRef.current;
        if (!video.paused) {
          video.pause();
        }
        video.removeAttribute('src');
        video.load();
      } catch {
        // Ignore cleanup errors
      }
    }
  }, [clearStallTimer]);

  useEffect(() => {
    setNeedsTapToPlay(false);
    setIsBuffering(false);
    clearStallTimer();
    suppressErrorRef.current = false;
    if (autoplay) {
      setHasActivated(true);
    }
  }, [src, autoplay, decoderEpoch, clearStallTimer]);

  // Coordinate single active <video> hardware decoder across the whole app
  useEffect(() => {
    const handleOtherActivate = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail === instanceId) return;

      if (lazyMount) {
        releaseDecoderElement();
        setHasActivated(false);
        setNeedsTapToPlay(false);
        onDeactivate?.();
      } else {
        const video = videoRef.current;
        if (video && !video.paused) {
          video.pause();
        }
      }
    };

    window.addEventListener(ACTIVE_VIDEO_EVENT, handleOtherActivate);
    return () => {
      window.removeEventListener(ACTIVE_VIDEO_EVENT, handleOtherActivate);
    };
  }, [instanceId, lazyMount, onDeactivate, releaseDecoderElement]);

  // Release/recover hardware video decoder cleanly when backgrounded and resumed
  useEffect(() => {
    const isVideoFullscreen = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      if (document.fullscreenElement || doc.webkitFullscreenElement) return true;
      const v = videoRef.current as (HTMLVideoElement & { webkitDisplayingFullscreen?: boolean }) | null;
      return Boolean(v?.webkitDisplayingFullscreen);
    };

    const handleBackground = () => {
      if (isVideoFullscreen()) return;
      if (lazyMount) {
        releaseDecoderElement();
        setHasActivated(false);
        setNeedsTapToPlay(false);
        onDeactivate?.();
      } else {
        const video = videoRef.current;
        if (video) {
          savedTimeRef.current = video.currentTime || 0;
          if (!video.paused) {
            video.pause();
          }
        }
      }
    };

    const handleResume = () => {
      onResumeCheck?.();
      if (autoplay && !lazyMount) {
        setDecoderEpoch((n) => n + 1);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        handleBackground();
      } else {
        handleResume();
      }
    };

    const onPageHide = () => handleBackground();
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        handleResume();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [autoplay, lazyMount, onDeactivate, onResumeCheck, releaseDecoderElement]);

  // Pause & cleanup video decoder immediately on unmount
  useEffect(() => {
    return () => {
      releaseDecoderElement();
    };
  }, [releaseDecoderElement]);

  // Attempt unmuted autoplay inside modal / pending-play when autoplay={true}
  useEffect(() => {
    if (!autoplay || !hasActivated) return;
    window.dispatchEvent(new CustomEvent(ACTIVE_VIDEO_EVENT, { detail: instanceId }));
    const video = videoRef.current;
    if (!video) return;

    attemptVideoPlay(video, true);
  }, [src, autoplay, hasActivated, decoderEpoch, instanceId, attemptVideoPlay]);

  const handleActivateAndPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent(ACTIVE_VIDEO_EVENT, { detail: instanceId }));
    suppressErrorRef.current = false;

    if (!hasActivated) {
      flushSync(() => {
        setHasActivated(true);
      });
    }

    const video = videoRef.current;
    if (!video) return;
    setIsBuffering(true);
    armStallWatchdog();
    attemptVideoPlay(video, true);
  };

  if (!hasActivated) {
    return (
      <button
        type="button"
        onClick={handleActivateAndPlay}
        aria-label={`Reproduzir ${title}`}
        className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg flex items-center justify-center group cursor-pointer"
      >
        {poster && (
          <img
            src={poster}
            alt={title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        )}
        <span className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/75 group-hover:bg-[#FF6A00] text-white flex items-center justify-center transition-colors shadow-xl border border-white/20">
          <Play className="w-6 h-6 fill-white ml-0.5" />
        </span>
      </button>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
      <video
        key={`${src}-${decoderEpoch}`}
        ref={videoRef}
        src={src}
        poster={poster}
        title={title}
        loop={loop}
        controls
        playsInline
        preload="auto"
        controlsList="nodownload"
        onPlay={() => {
          window.dispatchEvent(new CustomEvent(ACTIVE_VIDEO_EVENT, { detail: instanceId }));
          setNeedsTapToPlay(false);
          if ((videoRef.current?.readyState || 0) < 3) {
            setIsBuffering(true);
            armStallWatchdog();
          }
        }}
        onPlaying={() => {
          setNeedsTapToPlay(false);
          setIsBuffering(false);
          clearStallTimer();
        }}
        onCanPlay={() => {
          setIsBuffering(false);
          clearStallTimer();
        }}
        onWaiting={() => {
          if (!videoRef.current?.paused) {
            setIsBuffering(true);
            armStallWatchdog();
          }
        }}
        onPause={() => {
          setIsBuffering(false);
          clearStallTimer();
        }}
        onEnded={() => {
          setIsBuffering(false);
          clearStallTimer();
        }}
        onError={(e) => {
          setIsBuffering(false);
          clearStallTimer();
          if (suppressErrorRef.current) return;
          if (!e.currentTarget.getAttribute('src') || !e.currentTarget.error) return;
          onError?.();
        }}
        onTimeUpdate={() => {
          if (videoRef.current) {
            savedTimeRef.current = videoRef.current.currentTime || 0;
          }
        }}
        onLoadedMetadata={() => {
          const v = videoRef.current;
          if (!v) return;
          if (savedTimeRef.current > 0 && Math.abs(v.currentTime - savedTimeRef.current) > 0.5) {
            v.currentTime = savedTimeRef.current;
          }
        }}
        className="w-full h-full object-contain bg-black"
      />

      {isBuffering && !needsTapToPlay && (
        <div className="pointer-events-none absolute top-3 right-3 w-7 h-7 rounded-full bg-black/70 border border-white/15 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full border-2 border-[#FF6A00]/30 border-t-[#FF6A00] animate-spin" />
        </div>
      )}

      {needsTapToPlay && (
        <button
          type="button"
          onClick={handleActivateAndPlay}
          aria-label="Reproduzir vídeo com som"
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/75 hover:bg-[#FF6A00] text-white flex items-center justify-center transition-colors shadow-2xl border border-white/20"
        >
          <Play className="w-7 h-7 fill-white ml-0.5" />
        </button>
      )}
    </div>
  );
};

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  title,
  description,
  videoUrl = "https://www.youtube.com/embed/N8-MuoTCxF0",
  loop = false,
  onClose,
  onOpenAssistant,
  onNextVideo,
}) => {
  const isOnline = useOnlineStatus();
  const [isWatched, setIsWatched] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const retryCountRef = useRef<number>(0);
  const isDirectVideo = isDirectVideoUrl(videoUrl);
  const formattedUrl = getEmbedUrl(videoUrl, loop);
  const isCanva = isCanvaDesignUrl(formattedUrl);
  const [resolveNonce, setResolveNonce] = useState(0);
  const [resolvedCanva, setResolvedCanva] = useState<ResolvedCanvaMedia | null>(() =>
    isCanva ? getCachedCanvaMedia(formattedUrl) : null
  );
  const [canvaResolveDone, setCanvaResolveDone] = useState<boolean>(
    () => !isCanva || Boolean(getCachedCanvaMedia(formattedUrl))
  );

  useEffect(() => {
    retryCountRef.current = 0;
  }, [formattedUrl]);

  useEffect(() => {
    if (!isCanva) {
      setResolvedCanva(null);
      setCanvaResolveDone(true);
      return;
    }

    const forceRefresh = resolveNonce > 0;
    if (!forceRefresh) {
      const immediate = getCachedCanvaMedia(formattedUrl);
      if (immediate && isOnline) {
        setResolvedCanva(immediate);
        setCanvaResolveDone(true);
        return;
      }
    }

    let cancelled = false;
    let acquiredOffline = false;
    setCanvaResolveDone(false);

    resolveCanvaMedia(formattedUrl, { forceRefresh, priority: true }).then((res) => {
      if (cancelled) {
        if (res?.isOfflineBlob) {
          releaseOfflineVideo(formattedUrl);
        }
        return;
      }
      if (res?.isOfflineBlob) {
        acquiredOffline = true;
      }
      setResolvedCanva(res);
      setCanvaResolveDone(true);
    });

    return () => {
      cancelled = true;
      if (acquiredOffline) {
        releaseOfflineVideo(formattedUrl);
      }
    };
  }, [formattedUrl, isCanva, isOnline, resolveNonce]);

  const handleCanvaPlaybackError = useCallback(() => {
    if (!isCanva) return;
    if (isOnline && retryCountRef.current < 2) {
      retryCountRef.current += 1;
      invalidateCanvaMediaCache(formattedUrl);
      setResolvedCanva(null);
      setCanvaResolveDone(false);
      setResolveNonce((n) => n + 1);
      return;
    }
    setResolvedCanva(null);
    setCanvaResolveDone(true);
  }, [isCanva, isOnline, formattedUrl]);

  const handleResumeCheck = useCallback(() => {
    if (
      isCanva &&
      isOnline &&
      resolvedCanva &&
      !resolvedCanva.isOfflineBlob &&
      isCanvaSignedUrlExpired(resolvedCanva.mp4Url)
    ) {
      invalidateCanvaMediaCache(formattedUrl);
      retryCountRef.current = 0;
      setResolveNonce((n) => n + 1);
    }
  }, [isCanva, isOnline, resolvedCanva, formattedUrl]);

  useEffect(() => {
    if (isDirectVideo || isCanva) return;
    const sendPlay = () => {
      if (iframeRef.current && iframeRef.current.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ method: 'play' }),
          '*'
        );
        if (loop) {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ event: 'listening' }),
            '*'
          );
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ method: 'addEventListener', value: 'ended' }),
            '*'
          );
        }
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (!loop || !iframeRef.current?.contentWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!data) return;

        const isYtEnded =
          (data.event === 'onStateChange' && data.info === 0) ||
          (data.event === 'infoDelivery' && data.info?.playerState === 0);
        const isVimeoEnded = data.event === 'ended' || data.event === 'finish';

        if (isYtEnded) {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }),
            '*'
          );
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
            '*'
          );
        } else if (isVimeoEnded) {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ method: 'play' }),
            '*'
          );
        }
      } catch {
        // Ignore non-JSON postMessage events from third-party frames
      }
    };

    window.addEventListener('message', handleMessage);
    const timer1 = setTimeout(sendPlay, 300);
    const timer2 = setTimeout(sendPlay, 800);

    return () => {
      window.removeEventListener('message', handleMessage);
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [formattedUrl, loop, isDirectVideo, isCanva]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="bg-zinc-900 border border-white/10 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-zinc-950/50">
          <div>
            <span className="text-[10px] font-bold text-[#FF6A00] tracking-widest uppercase">
              VÍDEO EXPLICATIVO
            </span>
            <h3 className="text-base font-extrabold text-white font-['Montserrat'] line-clamp-1">
              {title}
            </h3>
          </div>
          <button
            id="btn-close-video-modal"
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player Container */}
        <div className="relative w-full aspect-video bg-black shrink-0 overflow-hidden">
          {isDirectVideo && videoUrl ? (
            <MinimalDirectVideoPlayer src={videoUrl} title={title} loop={loop} autoplay={true} />
          ) : isCanva && !canvaResolveDone ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 gap-2">
              <div className="w-9 h-9 rounded-full border-2 border-[#FF6A00]/30 border-t-[#FF6A00] animate-spin" />
              <span className="text-xs">Carregando vídeo...</span>
            </div>
          ) : resolvedCanva?.mp4Url ? (
            <MinimalDirectVideoPlayer
              src={resolvedCanva.mp4Url}
              poster={resolvedCanva.posterUrl}
              title={title}
              loop={loop}
              autoplay={true}
              onResumeCheck={handleResumeCheck}
              onError={handleCanvaPlaybackError}
            />
          ) : !isOnline ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 p-6 text-center gap-2">
              <WifiOff className="w-9 h-9 text-amber-400" />
              <p className="text-xs font-semibold text-white">Você está sem internet</p>
              <p className="text-[11px] text-zinc-400 max-w-xs">
                Este vídeo ainda não foi salvo no dispositivo. Conecte-se uma vez para baixá-lo automaticamente.
              </p>
            </div>
          ) : formattedUrl ? (
            <iframe
              ref={iframeRef}
              src={formattedUrl}
              title={title}
              className="w-full h-full border-0"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-zinc-500 p-6 text-center">
              <Play className="w-12 h-12 text-[#FF6A00] mb-2 opacity-80" />
              <p className="text-xs text-zinc-400">Demonstração de execução e padrão biomecânico</p>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-left">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white font-['Montserrat']">
              Descrição & Instruções Práticas
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <button
              id="btn-video-mark-watched"
              onClick={() => setIsWatched(!isWatched)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                isWatched
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/10'
              }`}
            >
              <CheckCircle className={`w-4 h-4 ${isWatched ? 'text-emerald-400' : 'text-zinc-500'}`} />
              <span>{isWatched ? 'Conteúdo Concluído!' : 'Marcar como Assistido'}</span>
            </button>

            <div className="flex items-center gap-2">
              {onOpenAssistant && (
                <button
                  id="btn-video-open-assistant"
                  onClick={onOpenAssistant}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF6A00]/15 border border-[#FF6A00]/30 text-[#FF6A00] hover:bg-[#FF6A00]/25 text-xs font-bold transition-all"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Dúvida no Treino?</span>
                </button>
              )}

              {onNextVideo && (
                <button
                  id="btn-video-next"
                  onClick={onNextVideo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#FF5500] text-white text-xs font-bold transition-all shadow-md shadow-[#FF6A00]/20"
                >
                  <span>Próximo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

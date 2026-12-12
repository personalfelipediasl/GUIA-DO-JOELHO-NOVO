import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle, Play, Compass, ArrowRight, ExternalLink } from 'lucide-react';

interface VideoPlayerModalProps {
  title: string;
  description: string;
  videoUrl?: string;
  loop?: boolean;
  onClose: () => void;
  onOpenAssistant?: () => void;
  onNextVideo?: () => void;
}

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
  };

  const canvaFlags = `${autoplay ? '&autoplay=1' : ''}${loop ? '&loop=1' : ''}`;

  for (const [slug, embedUrl] of Object.entries(canvaShortMap)) {
    if (url.includes(slug)) {
      return `${embedUrl}${canvaFlags}`;
    }
  }

  // Canva full URLs conversion to embed
  if (url.includes('canva.com/design/')) {
    const canvaDesignMatch = url.match(/canva\.com\/design\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)/);
    if (canvaDesignMatch) {
      const baseCanvaUrl = url.includes('/watch')
        ? `https://www.canva.com/design/${canvaDesignMatch[1]}/${canvaDesignMatch[2]}/watch?embed`
        : `https://www.canva.com/design/${canvaDesignMatch[1]}/${canvaDesignMatch[2]}/view?embed`;
      return `${baseCanvaUrl}${canvaFlags}`;
    }
    let resolvedCanva = url;
    if (!resolvedCanva.includes('embed')) {
      resolvedCanva = resolvedCanva.includes('?') ? `${resolvedCanva}&embed` : `${resolvedCanva}?embed`;
    }
    return `${resolvedCanva}${canvaFlags}`;
  }

  // Already Vimeo player embed URL (e.g. player.vimeo.com/video/1227501790?h=93fa255171)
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

  // Standard Vimeo URL with optional hash (e.g. vimeo.com/1227501790?h=93fa255171)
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

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  title,
  description,
  videoUrl = "https://www.youtube.com/embed/N8-MuoTCxF0",
  loop = false,
  onClose,
  onOpenAssistant,
  onNextVideo,
}) => {
  const [isWatched, setIsWatched] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const formattedUrl = getEmbedUrl(videoUrl, loop);

  useEffect(() => {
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

        // Restart only when video ends (state 0 in YouTube or event 'ended' in Vimeo), never when paused (state 2)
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
  }, [formattedUrl, loop]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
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
          {formattedUrl ? (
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

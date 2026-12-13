import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import { flushSync } from 'react-dom';
import { 
  ArrowLeft, Play, ShieldAlert, Sparkles, CheckCircle2, 
  HelpCircle, AlertTriangle, Compass, ChevronDown, Search, Smartphone, Activity,
  Dumbbell, Clock, Repeat, Layers, ArrowUpRight, Calendar
} from 'lucide-react';
import { CardItem, Exercise, ViewMode } from '../types';
import {
  EXERCISES_DATABASE,
  FORBIDDEN_EXERCISES,
  SECRET_EXERCISES,
  FAQ_ITEMS,
  INTRO_VIDEO_URL,
  MASTER_LESSON_VIDEO_URL,
  WORKOUT_ROUTINES,
  PERSONALIZED_COACHING_URL,
} from '../data/appData';
import {
  VideoPlayerModal,
  getEmbedUrl,
  isDirectVideoUrl,
  isCanvaDesignUrl,
  getCachedCanvaMedia,
  resolveCanvaMedia,
  invalidateCanvaMediaCache,
  isCanvaSignedUrlExpired,
  MinimalDirectVideoPlayer,
  VideoLoadErrorFallback,
  IOS_ACTIVE_CARD_EVENT,
  ResolvedCanvaMedia,
} from './VideoPlayerModal';
import { AssistantDecisionTree } from './AssistantDecisionTree';
import { ChecklistTool } from './ChecklistTool';
import { releaseOfflineVideo } from '../utils/offlineStorage';
import { isIosDevice, isIosStandaloneWebApp, useOnlineStatus } from '../hooks/usePWAInstall';

const ExerciseVideoEmbed: React.FC<{ videoUrl: string; title: string; loop?: boolean }> = ({
  videoUrl,
  title,
  loop = true,
}) => {
  const embedInstanceId = useId();
  const isIosStandalone = isIosStandaloneWebApp();
  const isOnline = useOnlineStatus();
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const retryCountRef = useRef<number>(0);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isIosActivated, setIsIosActivated] = useState(false);
  const [posterImgFailed, setPosterImgFailed] = useState(false);
  const [resolveNonce, setResolveNonce] = useState(0);
  const isDirectVideo = isDirectVideoUrl(videoUrl);
  const embedSrc = getEmbedUrl(videoUrl, loop, false);
  const isCanvaEmbed = isCanvaDesignUrl(embedSrc);
  const [resolvedCanva, setResolvedCanva] = useState<ResolvedCanvaMedia | null>(() =>
    isCanvaEmbed ? getCachedCanvaMedia(embedSrc) : null
  );
  const [canvaResolveDone, setCanvaResolveDone] = useState<boolean>(() =>
    !isCanvaEmbed || Boolean(getCachedCanvaMedia(embedSrc))
  );

  useEffect(() => {
    retryCountRef.current = 0;
    setIsPlaying(false);
    setIsIosActivated(false);
    setPosterImgFailed(false);
  }, [embedSrc]);

  useEffect(() => {
    if (!isIosStandalone) return;
    const handleActiveCardChange = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== embedInstanceId) {
        setIsIosActivated(false);
        setIsPlaying(false);
      }
    };
    window.addEventListener(IOS_ACTIVE_CARD_EVENT, handleActiveCardChange);
    return () => {
      window.removeEventListener(IOS_ACTIVE_CARD_EVENT, handleActiveCardChange);
    };
  }, [isIosStandalone, embedInstanceId]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNearViewport(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEnteredViewport(true);
        }
      },
      { root: null, rootMargin: '180px 0px', threshold: 0 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [videoUrl]);

  useEffect(() => {
    if (!isCanvaEmbed || !hasEnteredViewport) return;

    const forceRefresh = resolveNonce > 0;
    if (!forceRefresh) {
      const immediate = getCachedCanvaMedia(embedSrc);
      if (immediate && isOnline) {
        setResolvedCanva(immediate);
        setCanvaResolveDone(true);
        return;
      }
      if (!isOnline && resolvedCanva?.mp4Url && !isCanvaSignedUrlExpired(resolvedCanva.mp4Url)) {
        return;
      }
    }

    let cancelled = false;
    let acquiredOffline = false;
    setCanvaResolveDone(false);

    resolveCanvaMedia(embedSrc, { forceRefresh, priority: forceRefresh }).then((res) => {
      if (cancelled) {
        if (res?.isOfflineBlob) {
          releaseOfflineVideo(embedSrc);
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
        releaseOfflineVideo(embedSrc);
      }
    };
  }, [hasEnteredViewport, isCanvaEmbed, embedSrc, isOnline, resolveNonce]);

  const handleCanvaPlaybackError = useCallback(() => {
    if (!isCanvaEmbed) return;
    if (isOnline && retryCountRef.current < 2) {
      retryCountRef.current += 1;
      invalidateCanvaMediaCache(embedSrc);
      setResolvedCanva(null);
      setCanvaResolveDone(false);
      setResolveNonce((n) => n + 1);
      return;
    }
    setResolvedCanva(null);
    setCanvaResolveDone(true);
  }, [isCanvaEmbed, isOnline, embedSrc]);

  const handleManualRetry = useCallback(() => {
    retryCountRef.current = 0;
    invalidateCanvaMediaCache(embedSrc);
    setHasEnteredViewport(true);
    setIsNearViewport(true);
    setResolvedCanva(null);
    setCanvaResolveDone(false);
    setResolveNonce((n) => n + 1);
  }, [embedSrc]);

  const handleResumeCheck = useCallback(() => {
    if (
      isCanvaEmbed &&
      isOnline &&
      resolvedCanva &&
      !resolvedCanva.isOfflineBlob &&
      isCanvaSignedUrlExpired(resolvedCanva.mp4Url)
    ) {
      invalidateCanvaMediaCache(embedSrc);
      retryCountRef.current = 0;
      setResolveNonce((n) => n + 1);
    }
  }, [isCanvaEmbed, isOnline, resolvedCanva, embedSrc]);

  useEffect(() => {
    const iframe = iframeRef.current;
    return () => {
      if (iframe) {
        try {
          iframe.src = 'about:blank';
        } catch {
          // Ignore cross-origin cleanup errors
        }
      }
    };
  }, [hasEnteredViewport, embedSrc]);

  useEffect(() => {
    if (!hasEnteredViewport || isDirectVideo || isCanvaEmbed) return;
    const handleMessage = (event: MessageEvent) => {
      const iframeWindow = iframeRef.current?.contentWindow;
      if (!iframeWindow || event.source !== iframeWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!data) return;

        const ytState =
          data.event === 'onStateChange'
            ? data.info
            : data.event === 'infoDelivery'
            ? data.info?.playerState
            : undefined;

        const isYtEnded = ytState === 0;
        const isVimeoEnded = data.event === 'ended' || data.event === 'finish';

        if (isYtEnded) {
          iframeWindow.postMessage(JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }), '*');
          iframeWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
        } else if (isVimeoEnded) {
          iframeWindow.postMessage(JSON.stringify({ method: 'play' }), '*');
        }
      } catch {
        // Ignore non-JSON postMessage events
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [hasEnteredViewport, embedSrc, isDirectVideo, isCanvaEmbed]);

  const handleIframeLoad = () => {
    const iframeWindow = iframeRef.current?.contentWindow;
    if (!iframeWindow || isCanvaEmbed) return;
    iframeWindow.postMessage(JSON.stringify({ event: 'listening' }), '*');
    iframeWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'ended' }), '*');
  };

  const shouldMountPlayer = isIosStandalone
    ? isIosActivated && (isNearViewport || isPlaying)
    : isNearViewport || isPlaying;

  const activateIosVideo = () => {
    window.dispatchEvent(new CustomEvent(IOS_ACTIVE_CARD_EVENT, { detail: embedInstanceId }));
    flushSync(() => {
      setIsNearViewport(true);
      setIsIosActivated(true);
    });
  };

  const renderIosTapCover = (posterUrl?: string) => (
    <button
      type="button"
      onClick={activateIosVideo}
      aria-label={`Reproduzir vídeo: ${title}`}
      className="group relative w-full aspect-video rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shadow-lg flex flex-col items-center justify-center gap-2.5 cursor-pointer text-center"
    >
      {posterUrl && !posterImgFailed && (
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          onError={() => setPosterImgFailed(true)}
          className="absolute inset-0 w-full h-full object-contain opacity-65"
        />
      )}
      <div className="relative z-10 w-14 h-14 rounded-full bg-[#FF6A00] group-hover:bg-[#FF5500] text-white flex items-center justify-center shadow-xl shadow-[#FF6A00]/30 transition-transform group-active:scale-95">
        <Play className="w-6 h-6 fill-white ml-0.5" />
      </div>
      <span className="relative z-10 text-[11px] font-bold uppercase tracking-wider text-zinc-200 bg-black/60 px-3 py-1 rounded-full border border-white/10">
        Toque para assistir
      </span>
    </button>
  );

  return (
    <div ref={containerRef} className="space-y-2 pt-1">
      {!hasEnteredViewport || (isCanvaEmbed && !canvaResolveDone) ? (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shadow-lg flex flex-col items-center justify-center gap-2 text-zinc-400">
          <div className="w-8 h-8 rounded-full border-2 border-[#FF6A00]/30 border-t-[#FF6A00] animate-spin" />
          <span className="text-[11px] font-medium text-zinc-400">Carregando vídeo...</span>
        </div>
      ) : isDirectVideo ? (
        shouldMountPlayer ? (
          <MinimalDirectVideoPlayer
            src={videoUrl}
            title={title}
            loop={loop}
            preloadMode={isIosStandalone ? 'auto' : 'metadata'}
            autoPlayOnMount={isIosStandalone}
            onPlayingChange={setIsPlaying}
          />
        ) : isIosStandalone ? (
          renderIosTapCover()
        ) : (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10" />
        )
      ) : resolvedCanva?.mp4Url ? (
        shouldMountPlayer ? (
          <MinimalDirectVideoPlayer
            src={resolvedCanva.mp4Url}
            poster={resolvedCanva.posterUrl}
            title={title}
            loop={loop}
            preloadMode={isIosStandalone ? 'auto' : 'metadata'}
            autoPlayOnMount={isIosStandalone}
            onPlayingChange={setIsPlaying}
            onResumeCheck={handleResumeCheck}
            onError={handleCanvaPlaybackError}
            onRetry={handleManualRetry}
          />
        ) : isIosStandalone ? (
          renderIosTapCover(resolvedCanva.posterUrl)
        ) : (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
            {resolvedCanva.posterUrl && !posterImgFailed && (
              <img
                src={resolvedCanva.posterUrl}
                alt={title}
                loading="lazy"
                decoding="async"
                onError={() => setPosterImgFailed(true)}
                className="w-full h-full object-contain"
              />
            )}
          </div>
        )
      ) : isCanvaEmbed ? (
        <VideoLoadErrorFallback onRetry={handleManualRetry} />
      ) : (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg">
          <iframe
            key={embedSrc}
            ref={iframeRef}
            onLoad={handleIframeLoad}
            src={embedSrc}
            title={title}
            loading="eager"
            className="w-full h-full border-0"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
};

interface CardDetailViewProps {
  card: CardItem;
  onBack: () => void;
  onNavigate: (view: ViewMode) => void;
  onOpenPwaModal: () => void;
}

export const CardDetailView: React.FC<CardDetailViewProps> = ({
  card,
  onBack,
  onNavigate,
  onOpenPwaModal,
}) => {
  const [activeVideo, setActiveVideo] = useState<{ title: string; description: string; url?: string; loop?: boolean } | null>(null);

  // Category selection for Card 4 (Padrões de Movimento)
  const [movementCategory, setMovementCategory] = useState<'all' | 'flexao' | 'dominantes_quadril'>('flexao');
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  // FAQ Accordion State for Card 10
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');
  const [faqSearch, setFaqSearch] = useState('');

  // Card 3 Interactive Tab
  const [card3Tab, setCard3Tab] = useState<'mindset' | 'dor' | 'decisao'>('mindset');

  // Card 7 Interactive Calculator
  const [progressionMetric, setProgressionMetric] = useState<'carga' | 'amplitude' | 'volume' | 'frequencia' | 'velocidade'>('carga');

  // Card 11 (Sugestão de Treino) Filter State
  const [selectedWorkoutTab, setSelectedWorkoutTab] = useState<'A' | 'B' | 'C'>('A');
  const allWorkoutExercises = [...EXERCISES_DATABASE, ...SECRET_EXERCISES];

  // Lightweight metadata warm (~300B JSON) for Card 1 Intro & Card 4 Master Lesson so playback starts immediately on tap
  useEffect(() => {
    const targetRawUrl =
      card.slug === 'assista-primeiro'
        ? INTRO_VIDEO_URL
        : card.slug === 'padroes-de-movimento'
        ? MASTER_LESSON_VIDEO_URL
        : null;
    if (!targetRawUrl) return;
    const embedUrl = getEmbedUrl(targetRawUrl, false);
    if (
      typeof navigator !== 'undefined' &&
      navigator.onLine &&
      isCanvaDesignUrl(embedUrl) &&
      !getCachedCanvaMedia(embedUrl)
    ) {
      resolveCanvaMedia(embedUrl, { priority: true }).catch(() => {});
    }
  }, [card.slug]);

  const filteredExercises = EXERCISES_DATABASE.filter(ex => {
    if (ex.category === 'unilaterais' || ex.category === 'estabilidade' || ex.category === 'extensao_joelho') return false;
    const matchesCat = movementCategory === 'all' || ex.category === movementCategory;
    const matchesSearch = ex.name.toLowerCase().includes(exerciseSearch.toLowerCase()) || 
                          ex.description.toLowerCase().includes(exerciseSearch.toLowerCase());
    return matchesCat && matchesSearch;
  }).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const filteredFaqs = FAQ_ITEMS.filter(faq => 
    faq.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
    faq.answer.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 pb-24">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <button
          id="btn-back-to-home"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 text-xs font-bold transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#FF6A00]" />
          <span>Voltar ao Menu</span>
        </button>

        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full font-['Montserrat'] ${
          card.slug === 'exercicios-proibidos'
            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
            : card.slug === 'padroes-de-movimento'
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/30'
        }`}>
          {card.badge || 'MÓDULO'}
        </span>
      </div>

      {/* Module Title Banner */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-white font-['Montserrat'] tracking-tight">
          {card.title}
        </h1>
        {card.subtitle && (
          <p className="text-xs sm:text-sm text-zinc-400 font-normal leading-relaxed">
            {card.subtitle}
          </p>
        )}
      </div>

      {/* CARD 1: ASSISTA PRIMEIRO */}
      {card.slug === 'assista-primeiro' && (
        <div className="space-y-6">
          <div className="relative rounded-3xl bg-zinc-900 border border-[#FF6A00]/40 overflow-hidden shadow-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] border border-[#FF6A00]/30 tracking-wider font-['Montserrat']">
                CONTEÚDO OBRIGATÓRIO (7 MIN)
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FF6A00]" />
                Vídeo Integrado
              </span>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-white font-['Montserrat']">
                A Regra de Ouro do Joelho Novo
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                Antes de tentar qualquer agachamento ou leg press, assista a este vídeo explicativo. Você aprenderá como transformar a dor no joelho em uma informação para ajustar o treino.
              </p>
            </div>

            {/* Embedded Video Window Ready to Play */}
            <ExerciseVideoEmbed
              videoUrl={INTRO_VIDEO_URL}
              title="Conteúdo Obrigatório - A Regra de Ouro do Joelho Novo"
              loop={false}
            />
          </div>

          <div className="space-y-3 bg-zinc-900/60 p-5 rounded-2xl border border-white/5">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-['Montserrat']">
              Principais Aprendizados Deste Conteúdo:
            </h4>
            <div className="space-y-2 text-xs text-zinc-300">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF6A00] shrink-0 mt-0.5" />
                <span><strong>A dor é um sinal de informação:</strong> Ela indica que uma variável do treino excedeu a capacidade atual da articulação.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF6A00] shrink-0 mt-0.5" />
                <span><strong>Sua articulação se adapta:</strong> O joelho precisa de carga progressiva protegida para regenerar tecidos.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF6A00] shrink-0 mt-0.5" />
                <span><strong>Autonomia x Dependência:</strong> Nunca mais dependa de fichas prontas. Aprenda a ajustar o treino sozinho.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CARD 2: COMO USAR O GUIA */}
      {card.slug === 'como-usar-o-guia' && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-gradient-to-r from-zinc-900 to-[#18120C] border border-[#FF6A00]/30 space-y-3">
            <div className="flex items-center gap-3">
              <Smartphone className="w-6 h-6 text-[#FF6A00]" />
              <h3 className="text-sm font-bold text-white font-['Montserrat']">
                {isIosDevice()
                  ? 'Como Criar Atalho na Tela Inicial do iPhone'
                  : 'Como Instalar na Tela Inicial do Celular (PWA)'}
              </h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {isIosDevice()
                ? 'Adicione o Guia do Joelho Novo como um atalho na Tela de Início do iPhone para acessar com 1 toque pelo Safari (sem marcar a opção "Abrir como Web App"), garantindo reprodução fluida de todos os vídeos.'
                : 'O Guia do Joelho Novo foi desenvolvido com tecnologia PWA para funcionar como um aplicativo nativo no Android sem precisar baixar na Google Play (e via atalho direto na Tela de Início no iPhone).'}
            </p>
            <button
              id="btn-card2-open-pwa-modal"
              onClick={onOpenPwaModal}
              className="py-2.5 px-4 rounded-xl bg-[#FF6A00] hover:bg-[#FF5500] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#FF6A00]/20 flex items-center gap-2"
            >
              <span>
                {isIosDevice() ? 'Ver Passo a Passo do Atalho' : 'Ver Passo a Passo de Instalação'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* CARD 3: APRENDA A PENSAR */}
      {card.slug === 'aprenda-a-pensar' && (
        <div className="space-y-6">
          <div className="flex rounded-2xl bg-zinc-900 p-1 border border-white/10 overflow-x-auto">
            <button
              onClick={() => setCard3Tab('mindset')}
              className={`flex-1 min-w-[120px] py-2.5 text-xs font-bold rounded-xl transition-all ${
                card3Tab === 'mindset' ? 'bg-[#FF6A00] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Você não é todo mundo
            </button>
            <button
              onClick={() => setCard3Tab('dor')}
              className={`flex-1 min-w-[120px] py-2.5 text-xs font-bold rounded-xl transition-all ${
                card3Tab === 'dor' ? 'bg-[#FF6A00] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Dor como Informação
            </button>
            <button
              onClick={() => setCard3Tab('decisao')}
              className={`flex-1 min-w-[120px] py-2.5 text-xs font-bold rounded-xl transition-all ${
                card3Tab === 'decisao' ? 'bg-[#FF6A00] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Tomada de Decisão
            </button>
          </div>

          <div className="p-6 rounded-3xl bg-zinc-900 border border-white/10 space-y-4">
            {card3Tab === 'mindset' && (
              <div className="space-y-3 animate-fadeIn">
                <h3 className="text-base font-extrabold text-white font-['Montserrat'] text-[#FF6A00]">
                  Princípio 1: Você não é todo mundo
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  A maioria das pessoas segue fichas genéricas preparadas para indivíduos sem histórico de dor. O seu joelho possui um limite mecânico e uma capacidade articular únicos neste momento.
                </p>
                <div className="p-4 rounded-2xl bg-zinc-950 border border-white/5 text-xs text-zinc-400 space-y-2">
                  <p>• <strong>Regra básica:</strong> Nunca copie o treino de outra pessoa só porque ela faz com muita carga.</p>
                  <p>• <strong>Construção pessoal:</strong> O progresso seguro é medido contra o seu desempenho anterior, não contra o colega de academia.</p>
                </div>
              </div>
            )}

            {card3Tab === 'dor' && (
              <div className="space-y-3 animate-fadeIn">
                <h3 className="text-base font-extrabold text-white font-['Montserrat'] text-[#FF6A00]">
                  Princípio 2: Usar a Dor como Informação
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  A dor não é uma sentença para parar a musculação. Ela é o velocímetro do seu joelho.
                </p>
                <div className="p-4 rounded-2xl bg-zinc-950 border border-white/5 text-xs text-zinc-400 space-y-2">
                  <p>• <strong>Escala de 0 a 10:</strong> Dores de nível 1 a 3 que desaparecem após o aquecimento são consideradas zona de adaptação segura.</p>
                  <p>• <strong>Dores acima de 4 ou inchaço:</strong> Indicam que a carga ou amplitude excedeu a capacidade de hoje.</p>
                </div>
              </div>
            )}

            {card3Tab === 'decisao' && (
              <div className="space-y-3 animate-fadeIn">
                <h3 className="text-base font-extrabold text-white font-['Montserrat'] text-[#FF6A00]">
                  Princípio 3: As 4 Decisões Inteligentes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs">
                    <strong className="text-emerald-400 block font-bold mb-1">1. Aumentar Carga / Amp.</strong>
                    Apenas se a execução do último treino foi perfeita e sem dor nas 24h seguintes.
                  </div>
                  <div className="p-3.5 rounded-2xl bg-sky-950/30 border border-sky-500/30 text-xs">
                    <strong className="text-sky-400 block font-bold mb-1">2. Manter Carga</strong>
                    Se a série foi desafiadora e o joelho respondeu de forma neutra e segura.
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-xs">
                    <strong className="text-amber-400 block font-bold mb-1">3. Reduzir Amplitude</strong>
                    Se houver fisgada pontual no final do movimento (ex: agachar muito fundo).
                  </div>
                  <div className="p-3.5 rounded-2xl bg-red-950/30 border border-red-500/30 text-xs">
                    <strong className="text-red-400 block font-bold mb-1">4. Reduzir Carga / Substituir</strong>
                    Se a dor for imediata e afetar a técnica em qualquer amplitude.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CARD 4: PADRÕES DE MOVIMENTO */}
      {card.slug === 'padroes-de-movimento' && (
        <div className="space-y-6">
          {/* Master Video Card at Top of Padrões de Movimento */}
          <div className="relative rounded-3xl bg-gradient-to-r from-zinc-900 via-[#18110B] to-zinc-900 border border-[#FF6A00]/50 overflow-hidden p-5 shadow-xl space-y-3">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FF6A00]/20 border border-[#FF6A00]/40 flex items-center justify-center shrink-0">
                <Play className="w-5 h-5 text-[#FF6A00]" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-[#FF6A00] uppercase tracking-widest bg-[#FF6A00]/15 px-2 py-0.5 rounded-full border border-[#FF6A00]/30">
                  VÍDEO MESTRE DA CATEGORIA
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-white font-['Montserrat'] leading-snug">
                  Aula Mestre (Padrões de movimento)
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  A chave para todos os exercícios com padrão de flexão e extensão de joelhos, quadril e tornozelo. Assista para compreender a biomecânica e integração articular.
                </p>
              </div>
            </div>

            <button
              id="btn-padroes-master-video"
              onClick={() => {
                window.dispatchEvent(new CustomEvent(IOS_ACTIVE_CARD_EVENT, { detail: 'modal' }));
                setActiveVideo({
                  title: "Aula Mestre (Padrões de movimento)",
                  description: "Compreenda como o alinhamento e a sinergia entre quadril, joelho e tornozelo distribuem as forças articulares com máxima eficiência e zero dor.",
                  url: MASTER_LESSON_VIDEO_URL,
                  loop: false
                });
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#FF6A00] hover:bg-[#FF5500] text-white font-extrabold text-xs tracking-wider shadow-md shadow-[#FF6A00]/20 flex items-center justify-center gap-2 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Aula Obrigatória! Toque para assistir.</span>
            </button>
          </div>

          {/* Category switcher */}
          <div className="flex rounded-2xl bg-zinc-900 p-1 border border-white/10 overflow-x-auto gap-1">
            <button
              onClick={() => setMovementCategory('flexao')}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl whitespace-nowrap transition-all text-center ${
                movementCategory === 'flexao' ? 'bg-[#FF6A00] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Flexão Quadril+Joelho
            </button>
            <button
              onClick={() => setMovementCategory('dominantes_quadril')}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl whitespace-nowrap transition-all text-center ${
                movementCategory === 'dominantes_quadril' ? 'bg-[#FF6A00] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Dominantes de Quadril
            </button>
          </div>

          {/* Special Banner for Dominantes de Quadril */}
          {movementCategory === 'dominantes_quadril' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 space-y-1.5 text-amber-200 animate-fadeIn">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-extrabold text-[10px] uppercase tracking-widest border border-amber-500/30">
                  IMPORTANTE!
                </span>
                <h4 className="text-xs sm:text-sm font-extrabold font-['Montserrat'] text-amber-300">
                  Glúteos Fortes = Joelhos Protegidos
                </h4>
              </div>
              <p className="text-xs leading-relaxed text-zinc-300">
                Ter glúteos fortes é de extrema importância para preservar e proteger os seus joelhos. Os glúteos atuam como os principais estabilizadores da articulação do joelho; quando estão fracos, a instabilidade aumenta e as dores nos joelhos podem se intensificar significativamente!
              </p>
            </div>
          )}

          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={exerciseSearch}
              onChange={(e) => setExerciseSearch(e.target.value)}
              placeholder="Buscar exercício na categoria..."
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-white/10 rounded-2xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6A00]"
            />
          </div>

          {/* Attention Highlight Card above First Video */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#FF6A00]/25 via-[#FF6A00]/15 to-orange-950/30 border-2 border-[#FF6A00]/70 shadow-lg shadow-[#FF6A00]/15 space-y-2.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#FF6A00] shrink-0" />
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#FF6A00] font-['Montserrat']">
                Atenção! Observe os padrões de movimento:
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="px-3 py-2 rounded-xl bg-black/40 border border-[#FF6A00]/40 text-white font-semibold">
                <span className="text-[#FF6A00] font-extrabold uppercase">COM DOR:</span> Amplitude reduzida
              </div>
              <div className="px-3 py-2 rounded-xl bg-black/40 border border-[#FF6A00]/40 text-white font-semibold">
                <span className="text-[#FF6A00] font-extrabold uppercase">SEM DOR:</span> Maior amplitude!
              </div>
            </div>
          </div>

          {/* Exercise Cards Grid */}
          <div className="grid grid-cols-1 gap-6">
            {filteredExercises.map((ex) => (
              <div
                key={ex.id}
                className="p-5 sm:p-6 rounded-3xl bg-zinc-900 border border-emerald-500/30 space-y-4 shadow-xl shadow-emerald-950/20"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 tracking-wider">
                    {ex.categoryLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                    <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                    Vídeo Explicativo Integrado
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold text-white font-['Montserrat']">
                    {ex.name}
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                    {ex.description}
                  </p>
                </div>

                {/* Embedded Video Window Ready to Play */}
                {ex.videoUrl && (
                  <ExerciseVideoEmbed videoUrl={ex.videoUrl} title={`Vídeo: ${ex.name}`} />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedExercise(ex)}
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-white/10 hover:border-emerald-500/40 text-xs font-bold text-zinc-200 flex items-center justify-between transition-all"
                >
                  <span>Ver Aplicação, Erros Comuns e Progressão</span>
                  <span className="text-emerald-400 text-[11px] font-extrabold uppercase">Detalhes →</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CARD 5: EXERCÍCIOS CONTRAINDICADOS */}
      {card.slug === 'exercicios-proibidos' && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-red-950/30 border border-red-500/40 space-y-2 text-red-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <h3 className="text-sm font-extrabold font-['Montserrat'] text-red-300 uppercase">
                Atenção Redobrada
              </h3>
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              A abordagem de EXERCÍCIOS CONTRAINDICADOS, se refere à orientação para que você evite-os o máximo possível, principalmente no período de dor. Portanto alguns dos exercícios desta lista podem voltar à sua rotina de treinos mediante sua melhora da dor. A pergunta é: Preciso destes exercícios? Qual a necessidade? Vale a pena correr o risco de piorar o que estou buscando melhorar? Se a resposta for não, fique longe deles!
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {FORBIDDEN_EXERCISES.map((ex) => (
              <div
                key={ex.id}
                className="p-5 sm:p-6 rounded-3xl bg-zinc-900 border border-red-500/30 space-y-4 shadow-xl shadow-red-950/20"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 tracking-wider">
                    DE PREFERÊNCIA NUNCA FAÇA!
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                    <Play className="w-3.5 h-3.5 text-red-400 fill-red-400" />
                    Vídeo Explicativo Integrado
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold text-white font-['Montserrat']">
                    {ex.name}
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                    {ex.description}
                  </p>
                </div>

                {/* Embedded Video Window Ready to Play */}
                {ex.videoUrl && (
                  <ExerciseVideoEmbed videoUrl={ex.videoUrl} title={`Vídeo: ${ex.name}`} />
                )}

              </div>
            ))}
          </div>
        </div>
      )}

      {/* CARD 6: EXERCÍCIOS QUE TRANSFORMAM */}
      {card.slug === 'exercicios-secretos' && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-gradient-to-r from-zinc-900 via-[#1A120C] to-zinc-900 border border-[#FF6A00]/40 space-y-2">
            <span className="text-[10px] font-bold text-[#FF6A00] uppercase tracking-widest">
              ESTABILIDADE & CONTROLE
            </span>
            <h3 className="text-sm font-extrabold text-white font-['Montserrat']">
              Exercícios que Transformam e Protegem o Joelho
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Estes exercícios trabalham os músculos estabilizadores profundos (Vasto Medial e Glúteo Médio) sem esmagar a cartilagem articular.
            </p>
            <div className="mt-3 p-3.5 rounded-2xl bg-[#FF6A00]/15 border border-[#FF6A00]/50 space-y-1">
              <p className="text-xs text-orange-100 leading-relaxed font-semibold">
                <strong className="text-[#FF6A00] font-extrabold">Estes exercícios podem fazer um diferencial enorme</strong> auxiliando no fortalecimento dos seus joelhos! Recomendo <strong className="text-[#FF6A00] font-extrabold">MUITO</strong> que faça-os no mínimo 1 vez por semana e no máximo 3.
              </p>
              <p className="text-xs text-[#FF6A00] font-extrabold">
                Realize 3 séries de cada, em torno de 15 repetições.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {SECRET_EXERCISES.map((ex) => (
              <div
                key={ex.id}
                className="p-5 sm:p-6 rounded-3xl bg-zinc-900 border border-[#FF6A00]/30 space-y-4 shadow-xl shadow-[#FF6A00]/5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] border border-[#FF6A00]/30 tracking-wider">
                    PROTEÇÃO ATIVA
                  </span>
                  <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                    <Play className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FF6A00]" />
                    Vídeo Explicativo Integrado
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold text-white font-['Montserrat']">
                    {ex.name}
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                    {ex.description}
                  </p>
                </div>

                {/* Embedded Video Window Ready to Play */}
                {ex.videoUrl && (
                  <ExerciseVideoEmbed videoUrl={ex.videoUrl} title={`Vídeo: ${ex.name}`} />
                )}

                <div className="p-3 rounded-2xl bg-zinc-950 border border-white/5 text-xs text-zinc-400">
                  <strong className="text-white font-bold block mb-1">Como Aplicar no Treino:</strong>
                  {ex.application}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CARD 7: PROGRESSÃO PROTEGIDA */}
      {card.slug === 'progressao-protegida' && (
        <div className="space-y-6">
          <div className="p-5 rounded-3xl bg-zinc-900 border border-white/10 space-y-3">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              As 5 Variáveis da Progressão Protegida
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Você não precisa (e não deve) aumentar só a carga para progredir. Alterne entre estas 5 variáveis para manter seu joelho seguro.
            </p>

            <div className="flex rounded-xl bg-zinc-950 p-1 border border-white/10 overflow-x-auto gap-1">
              {(['carga', 'amplitude', 'volume', 'frequencia', 'velocidade'] as const).map((metric) => (
                <button
                  key={metric}
                  onClick={() => setProgressionMetric(metric)}
                  className={`py-2 px-3 text-xs font-bold rounded-lg uppercase tracking-wider transition-all ${
                    progressionMetric === metric ? 'bg-[#FF6A00] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {metric}
                </button>
              ))}
            </div>
          </div>

          {/* Metric Detail Display */}
          <div className="p-6 rounded-3xl bg-zinc-900 border border-[#FF6A00]/30 space-y-3 animate-fadeIn">
            {progressionMetric === 'carga' && (
              <>
                <h4 className="text-base font-extrabold text-[#FF6A00] font-['Montserrat']">
                  1. Progressão de Carga (kg)
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Só aumente o peso em kg quando você conseguir realizar todas as séries com a amplitude desejada e velocidade 100% sob controle.
                </p>
                <div className="p-3 rounded-xl bg-zinc-950 text-xs text-zinc-400">
                  <strong>Regra de Ouro:</strong> Aumente de 2% a 5% por vez (ex: adicionar 1kg de cada lado).
                </div>
              </>
            )}

            {progressionMetric === 'amplitude' && (
              <>
                <h4 className="text-base font-extrabold text-[#FF6A00] font-['Montserrat']">
                  2. Progressão de Amplitude (graus)
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Ganhar 5cm de profundidade com a mesma carga é uma enorme evolução muscular sem inflamar o joelho.
                </p>
                <div className="p-3 rounded-xl bg-zinc-950 text-xs text-zinc-400">
                  <strong>Regra de Ouro:</strong> Se o joelho doer ao descer tudo, limite o ângulo e progrida a profundidade aos poucos.
                </div>
              </>
            )}

            {progressionMetric === 'volume' && (
              <>
                <h4 className="text-base font-extrabold text-[#FF6A00] font-['Montserrat']">
                  3. Progressão de Volume (Séries x Repetições)
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Aumentar de 3 para 4 séries mantendo a mesma carga e técnica é uma forma segura de aumentar a hipertrofia.
                </p>
              </>
            )}

            {progressionMetric === 'frequencia' && (
              <>
                <h4 className="text-base font-extrabold text-[#FF6A00] font-['Montserrat']">
                  4. Progressão de Frequência (Dias na semana)
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Dividir o treino de pernas em 2 sessões menores na semana dá 48h a 72h de descanso para a cartilagem recuperar.
                </p>
              </>
            )}

            {progressionMetric === 'velocidade' && (
              <>
                <h4 className="text-base font-extrabold text-[#FF6A00] font-['Montserrat']">
                  5. Progressão de Velocidade / Cadência
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Realizar a descida do movimento em 3 a 4 segundos aumenta o tempo sob tensão sem precisar dobrar o peso do aparelho.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* CARD 8: ASSISTENTE DO JOELHO */}
      {card.slug === 'assistente-do-joelho' && (
        <AssistantDecisionTree />
      )}

      {/* CARD 9: CHECKLIST PRÉ-TREINO */}
      {card.slug === 'checklist-pre-treino' && (
        <ChecklistTool />
      )}

      {/* CARD 10: PERGUNTAS FREQUENTES */}
      {card.slug === 'perguntas-frequentes' && (
        <div className="space-y-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Pesquisar dúvida (ex: agachar, estalo, correr)..."
              className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-white/10 rounded-2xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6A00]"
            />
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-zinc-900 border border-white/10 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full p-4 text-left font-bold text-xs text-white flex items-center justify-between gap-3 hover:text-[#FF6A00] transition-colors"
                  >
                    <span className="font-['Montserrat'] text-sm">{faq.question}</span>
                    <ChevronDown className={`w-4 h-4 text-[#FF6A00] shrink-0 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-zinc-300 leading-relaxed border-t border-white/5 pt-3 animate-fadeIn">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CARD 11: SUGESTÃO DE TREINO */}
      {card.slug === 'sugestao-de-treino' && (
        <div className="space-y-6">
          {/* Header notice stating this is only a lower-body workout suggestion */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-zinc-900 via-[#18110B] to-zinc-900 border border-[#FF6A00]/40 space-y-2 shadow-lg">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-[#FF6A00] shrink-0" />
              <span className="text-[10px] font-extrabold text-[#FF6A00] uppercase tracking-widest bg-[#FF6A00]/15 px-2.5 py-0.5 rounded-full border border-[#FF6A00]/30">
                APENAS MEMBROS INFERIORES
              </span>
            </div>
            <h3 className="text-base font-extrabold text-white font-['Montserrat']">
              Sugestão de Treino para Membros Inferiores
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Aqui está apenas uma sugestão de treino para membros inferiores. Utilize os vídeos de execução abaixo e adapte sempre a amplitude respeitando os sinais do seu joelho.
            </p>
            <p className="text-xs text-[#FF6A00] font-bold leading-relaxed pt-1">
              A carga não é mencionada por se tratar de algo individual e por ser uma sugestão de treino.
            </p>
          </div>

          {/* Two Weekly Frequency Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#FF6A00]/20 via-zinc-900 to-zinc-900 border border-[#FF6A00]/50 shadow-lg shadow-[#FF6A00]/10 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] border border-[#FF6A00]/40 text-[10px] font-extrabold uppercase tracking-wider">
                <Calendar className="w-3 h-3" />
                <span>2x na Semana</span>
              </div>
              <p className="text-sm font-extrabold text-white font-['Montserrat'] leading-snug">
                Se você treina 2 vezes por semana faça o treino <span className="text-[#FF6A00]">A+B</span>
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-950/35 via-zinc-900 to-zinc-900 border border-emerald-500/40 shadow-lg shadow-emerald-950/15 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                <Calendar className="w-3 h-3" />
                <span>3x na Semana</span>
              </div>
              <p className="text-sm font-extrabold text-white font-['Montserrat'] leading-snug">
                Se você treina 3 vezes por semana faça o treino <span className="text-emerald-400">A+B+C</span>
              </p>
            </div>
          </div>

          {/* Quick Workout Selection Tabs (separate A, B, C) */}
          <div className="flex rounded-2xl bg-zinc-900 p-1 border border-white/10 gap-1">
            {([
              { id: 'A', label: 'Treino A' },
              { id: 'B', label: 'Treino B' },
              { id: 'C', label: 'Treino C' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedWorkoutTab(tab.id)}
                className={`flex-1 py-2.5 px-3 text-xs font-extrabold uppercase tracking-wide rounded-xl whitespace-nowrap transition-all text-center font-['Montserrat'] ${
                  selectedWorkoutTab === tab.id ? 'bg-[#FF6A00] text-white shadow-md shadow-[#FF6A00]/25' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Selected Workout Routine (TREINO A, TREINO B, or TREINO C) */}
          <div className="space-y-6">
            {WORKOUT_ROUTINES.filter(
              (routine) => routine.id === selectedWorkoutTab
            ).map((routine) => (
              <section
                key={routine.id}
                className="rounded-3xl bg-zinc-900/90 border border-white/10 overflow-hidden shadow-xl animate-fadeIn"
              >
                {/* Workout Header */}
                <div className="px-5 py-4 bg-gradient-to-r from-[#FF6A00]/20 via-zinc-900 to-zinc-900 border-b border-white/10 flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-lg font-black text-white font-['Montserrat'] tracking-tight flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#FF6A00] text-white text-xs font-black">
                        {routine.id}
                      </span>
                      <span>{routine.title}</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{routine.subtitle}</p>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-white/10">
                    {routine.exercises.length} exercícios
                  </span>
                </div>

                {/* Exercise List with Embedded Video Window */}
                <div className="p-4 sm:p-5 space-y-4">
                  {routine.exercises.map((item, idx) => {
                    const linkedExercise = allWorkoutExercises.find((e) => e.id === item.exerciseId);
                    return (
                      <div
                        key={`${routine.id}-${item.exerciseId}-${idx}`}
                        className="p-4 sm:p-5 rounded-2xl bg-zinc-950/90 border border-white/10 hover:border-[#FF6A00]/40 transition-all space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-xl bg-[#FF6A00]/15 border border-[#FF6A00]/30 text-[#FF6A00] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 font-['Montserrat']">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <h4 className="text-sm sm:text-base font-extrabold text-white font-['Montserrat'] leading-snug">
                                {item.displayName}
                              </h4>
                              {linkedExercise && linkedExercise.name.toLowerCase() !== item.displayName.toLowerCase() && (
                                <p className="text-[11px] text-zinc-400 mt-0.5">
                                  {linkedExercise.name}
                                </p>
                              )}
                            </div>
                          </div>
                          {linkedExercise?.videoUrl && (
                            <span className="text-[10px] font-semibold text-zinc-400 flex items-center gap-1 shrink-0 mt-1">
                              <Play className="w-3 h-3 text-[#FF6A00] fill-[#FF6A00]" />
                              Execução
                            </span>
                          )}
                        </div>

                        {/* Prescription: 3 séries, 8 a 12 repetições (respeitando a DOR como informação), 1 min de intervalo */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-white/5 text-zinc-200 font-semibold">
                            <Layers className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                            <span>{item.sets}</span>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-white/5 text-zinc-200 font-semibold sm:col-span-2">
                            <Repeat className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                            <span>{item.reps}</span>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-white/5 text-zinc-300 font-semibold sm:col-span-3">
                            <Clock className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                            <span>{item.rest}</span>
                          </div>
                        </div>

                        {/* Embedded Video Window Ready to Play */}
                        {linkedExercise?.videoUrl && (
                          <ExerciseVideoEmbed
                            key={`${routine.id}-${item.exerciseId}-${idx}`}
                            videoUrl={linkedExercise.videoUrl}
                            title={`Vídeo: ${item.displayName}`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Footer Warning + Highlighted CTA */}
          <div className="space-y-4 pt-2">
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-amber-100 leading-relaxed font-medium">
                Aqui fica uma sugestão de treino, mas lembre-se de <strong className="text-white font-extrabold">SENTIR SEU CORPO</strong>, se houver dor, não insista no exercício.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-gradient-to-br from-zinc-900 via-[#1D120B] to-zinc-900 border-2 border-[#FF6A00]/60 text-center space-y-4 shadow-xl shadow-[#FF6A00]/15">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] border border-[#FF6A00]/30 text-[10px] font-extrabold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PRÓXIMO NÍVEL</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-white leading-relaxed max-w-xl mx-auto">
                Chegou a hora de avançar para um próximo nível! Se deseja uma experiência personalizada com atendimento individualizado toque no botão abaixo e venha para nosso time!
              </p>
              <div>
                <a
                  id="btn-workout-personalized-coaching"
                  href={PERSONALIZED_COACHING_URL}
                  target={PERSONALIZED_COACHING_URL.startsWith('http') ? '_blank' : undefined}
                  rel={PERSONALIZED_COACHING_URL.startsWith('http') ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (PERSONALIZED_COACHING_URL === '#') {
                      e.preventDefault();
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A00] hover:from-[#FF5500] hover:to-[#FF7700] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-[#FF6A00]/30 transition-all"
                >
                  <span>quero atendimento personalizado</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL OF SELECTED EXERCISE DETAIL */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/90 animate-fadeIn">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl max-w-xl w-full p-5 overflow-y-auto max-h-[90vh] space-y-4 text-left relative">
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#FF6A00] uppercase tracking-wider">
                  {selectedExercise.categoryLabel}
                </span>
                <h3 className="text-base font-extrabold text-white font-['Montserrat']">
                  {selectedExercise.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedExercise(null)}
                className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              {selectedExercise.description}
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-zinc-950 border border-white/5 space-y-1">
                <strong className="text-[#FF6A00] block font-bold">Como Aplicar com Segurança:</strong>
                <p className="text-zinc-300">{selectedExercise.application}</p>
              </div>

              <div className="p-3 rounded-2xl bg-zinc-950 border border-white/5 space-y-1">
                <strong className="text-red-400 block font-bold">Erros Comuns que Agravam a Dor:</strong>
                <ul className="list-disc list-inside text-zinc-400 space-y-0.5">
                  {selectedExercise.commonErrors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-2xl bg-zinc-950 border border-white/5 space-y-1">
                <strong className="text-emerald-400 block font-bold">Progressão Protegida Recomendada:</strong>
                <p className="text-zinc-300">{selectedExercise.protectedProgression}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedExercise(null)}
              className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <span>Fechar Detalhes</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE VIDEO PLAYER MODAL */}
      {activeVideo && (
        <VideoPlayerModal
          title={activeVideo.title}
          description={activeVideo.description}
          videoUrl={activeVideo.url}
          loop={activeVideo.loop}
          onClose={() => setActiveVideo(null)}
          onOpenAssistant={() => {
            setActiveVideo(null);
            onNavigate('assistant');
          }}
        />
      )}
    </div>
  );
};

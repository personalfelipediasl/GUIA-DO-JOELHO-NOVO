import React, { useState, useEffect, useCallback } from 'react';
import { ViewMode, CardItem } from './types';
import { APP_CARDS } from './data/appData';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { CardDetailView } from './components/CardDetailView';
import { AssistantDecisionTree } from './components/AssistantDecisionTree';
import { ChecklistTool } from './components/ChecklistTool';
import { PwaInstallModal } from './components/PwaInstallModal';
import { AssistantFloatingButton } from './components/AssistantFloatingButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { usePWAInstall } from './hooks/usePWAInstall';
import { clearCanvaMediaSessionCache } from './components/VideoPlayerModal';
import { releaseAllActiveOfflineVideos } from './utils/offlineStorage';

const SESSION_STATE_KEY = 'joelho_novo_active_session';

function getRestoredDiscardedSession(): { view: ViewMode; card: CardItem | null } {
  try {
    const doc = document as Document & { wasDiscarded?: boolean };
    if (!doc.wasDiscarded) {
      sessionStorage.removeItem(SESSION_STATE_KEY);
      return { view: 'welcome', card: null };
    }
    const raw = sessionStorage.getItem(SESSION_STATE_KEY);
    if (!raw) return { view: 'welcome', card: null };
    const parsed = JSON.parse(raw) as { view?: ViewMode; cardSlug?: string | null };
    const view = parsed.view || 'welcome';
    const card = parsed.cardSlug ? APP_CARDS.find((c) => c.slug === parsed.cardSlug) || null : null;
    if (view === 'card_detail' && !card) {
      return { view: 'home', card: null };
    }
    return { view, card };
  } catch {
    return { view: 'welcome', card: null };
  }
}

export default function App() {
  const [initialSession] = useState(() => getRestoredDiscardedSession());
  const [currentView, setCurrentView] = useState<ViewMode>(initialSession.view);
  const [selectedCard, setSelectedCard] = useState<CardItem | null>(initialSession.card);
  const [isPwaModalOpen, setIsPwaModalOpen] = useState<boolean>(false);
  const [sessionEpoch, setSessionEpoch] = useState<number>(0);
  const { isInstalled: isPwaInstalled } = usePWAInstall();

  const resetToFreshStart = useCallback(() => {
    // Pause and unload any live media decoders cleanly while in foreground
    document.querySelectorAll('video').forEach((videoEl) => {
      try {
        videoEl.pause();
        videoEl.removeAttribute('src');
        if (!document.hidden) {
          videoEl.load();
        }
      } catch {
        // Ignore cleanup errors
      }
    });
    releaseAllActiveOfflineVideos();
    clearCanvaMediaSessionCache();
    try {
      sessionStorage.removeItem(SESSION_STATE_KEY);
    } catch {
      // Ignore storage errors
    }

    setIsPwaModalOpen(false);
    setSelectedCard(null);
    setCurrentView('welcome');
    setSessionEpoch((e) => e + 1);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        SESSION_STATE_KEY,
        JSON.stringify({
          view: currentView,
          cardSlug: selectedCard?.slug || null,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [currentView, selectedCard]);

  useEffect(() => {
    // Keep current screen/state when minimized/backgrounded; start on welcome only when closed and reopened
    localStorage.removeItem('joelho_novo_has_started');

    const isFullscreenActive = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      if (document.fullscreenElement || doc.webkitFullscreenElement) return true;
      return Array.from(document.querySelectorAll('video')).some((v) =>
        Boolean((v as HTMLVideoElement & { webkitDisplayingFullscreen?: boolean }).webkitDisplayingFullscreen)
      );
    };

    const pauseVideosOnLeave = () => {
      if (isFullscreenActive()) return;
      document.querySelectorAll('video').forEach((videoEl) => {
        try {
          if (!videoEl.paused) {
            videoEl.pause();
          }
        } catch {
          // Ignore pause errors
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseVideosOnLeave();
      }
    };

    const handlePageHide = () => {
      pauseVideosOnLeave();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  const handleStartApp = () => {
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCard = (card: CardItem) => {
    if (card.slug === 'assistente-do-joelho') {
      setCurrentView('assistant');
    } else if (card.slug === 'checklist-pre-treino') {
      setCurrentView('checklist');
    } else {
      setSelectedCard(card);
      setCurrentView('card_detail');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: ViewMode) => {
    if (view === 'welcome') {
      resetToFreshStart();
      return;
    } else if (view === 'home') {
      setSelectedCard(null);
      setCurrentView('home');
    } else if (view === 'assistant') {
      setSelectedCard(APP_CARDS.find(c => c.slug === 'assistente-do-joelho') || null);
      setCurrentView('assistant');
    } else if (view === 'checklist') {
      setSelectedCard(APP_CARDS.find(c => c.slug === 'checklist-pre-treino') || null);
      setCurrentView('checklist');
    } else {
      setCurrentView(view);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white flex flex-col font-['Poppins',sans-serif] selection:bg-[#FF6A00] selection:text-white">
      {/* Header - shown on all views except full welcome screen */}
      {currentView !== 'welcome' && (
        <Header
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenPwaModal={() => setIsPwaModalOpen(true)}
          isPwaInstalled={isPwaInstalled}
        />
      )}

      {/* Offline & Local Download Status Banner */}
      <OfflineIndicator />

      {/* Main View Router */}
      <main key={sessionEpoch} className="flex-1 w-full">
        {currentView === 'welcome' && (
          <WelcomeScreen
            onStart={handleStartApp}
            onOpenPwaModal={() => setIsPwaModalOpen(true)}
          />
        )}

        {currentView === 'home' && (
          <HomeDashboard
            onSelectCard={handleSelectCard}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'card_detail' && selectedCard && (
          <CardDetailView
            card={selectedCard}
            onBack={() => handleNavigate('home')}
            onNavigate={handleNavigate}
            onOpenPwaModal={() => setIsPwaModalOpen(true)}
          />
        )}

        {currentView === 'assistant' && (
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
            <button
              onClick={() => handleNavigate('home')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white border border-white/10 text-xs font-bold transition-all"
            >
              ← Voltar ao Menu
            </button>
            <AssistantDecisionTree />
          </div>
        )}

        {currentView === 'checklist' && (
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
            <button
              onClick={() => handleNavigate('home')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white border border-white/10 text-xs font-bold transition-all"
            >
              ← Voltar ao Menu
            </button>
            <ChecklistTool />
          </div>
        )}
      </main>

      {/* Floating Action Shortcut for Assistant */}
      <AssistantFloatingButton
        currentView={currentView}
        onNavigate={handleNavigate}
      />

      {/* PWA Installation Modal */}
      {isPwaModalOpen && (
        <PwaInstallModal onClose={() => setIsPwaModalOpen(false)} />
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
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

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('welcome');
  const [selectedCard, setSelectedCard] = useState<CardItem | null>(null);
  const [isPwaModalOpen, setIsPwaModalOpen] = useState<boolean>(false);
  const { isInstalled: isPwaInstalled } = usePWAInstall();

  useEffect(() => {
    // Check if user previously opened app
    const hasStarted = localStorage.getItem('joelho_novo_has_started');
    if (hasStarted === 'true') {
      setCurrentView('home');
    }
  }, []);

  const handleStartApp = () => {
    localStorage.setItem('joelho_novo_has_started', 'true');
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
      // User requested welcome view reset
      setCurrentView('welcome');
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
    <div className="min-h-screen safe-top-offset bg-[#0D0D0D] text-white flex flex-col font-['Poppins',sans-serif] selection:bg-[#FF6A00] selection:text-white">
      <div className="safe-top-bar" aria-hidden="true" />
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
      <main className="flex-1 w-full">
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

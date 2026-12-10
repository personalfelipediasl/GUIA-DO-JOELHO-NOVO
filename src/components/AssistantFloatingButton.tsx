import React from 'react';
import { Compass } from 'lucide-react';
import { ViewMode } from '../types';

interface AssistantFloatingButtonProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
}

export const AssistantFloatingButton: React.FC<AssistantFloatingButtonProps> = ({
  currentView,
  onNavigate,
}) => {
  if (currentView === 'assistant' || currentView === 'welcome') {
    return null;
  }

  return (
    <button
      id="btn-floating-assistant"
      onClick={() => onNavigate('assistant')}
      className="fixed bottom-5 right-5 z-40 p-3.5 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FF8A00] text-white font-bold text-xs uppercase tracking-wider shadow-2xl shadow-[#FF6A00]/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-white/20 group"
      title="Abrir Assistente do Joelho"
    >
      <Compass className="w-5 h-5 group-hover:rotate-45 transition-transform" />
      <span className="hidden sm:inline font-['Montserrat']">Assistente do Joelho</span>
    </button>
  );
};

import React from 'react';
import { Shield, Smartphone, Compass, RefreshCw } from 'lucide-react';
import { ViewMode } from '../types';
import { isIosDevice } from '../hooks/usePWAInstall';

interface HeaderProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onOpenPwaModal: () => void;
  isPwaInstalled: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenPwaModal,
  isPwaInstalled,
}) => {
  const isIos = isIosDevice();

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0D0D0D] border-b border-white/10 px-4 pb-3 header-safe-top transition-all duration-200">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
        {/* Logo & Brand */}
        <button
          id="btn-header-brand"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left group focus:outline-none focus:ring-2 focus:ring-[#FF6A00]/50 rounded-lg p-1 transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#FF5500] p-0.5 shadow-lg shadow-[#FF6A00]/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#0D0D0D] rounded-[10px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#FF6A00]" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-white leading-tight font-['Montserrat'] uppercase">
              Guia do <span className="text-[#FF6A00]">Joelho Novo</span>
            </h1>
            <p className="text-[10px] text-zinc-400 font-medium tracking-wide">
              {isIos ? 'Atalho • Autonomia no Treino' : 'PWA • Autonomia no Treino'}
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Assistente Quick Shortcut */}
          <button
            id="btn-header-assistant"
            onClick={() => onNavigate('assistant')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
              currentView === 'assistant'
                ? 'bg-[#FF6A00] text-white shadow-md shadow-[#FF6A00]/30'
                : 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border border-white/10 hover:border-[#FF6A00]/40'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#FF6A00] group-hover:rotate-45 transition-transform" />
            <span className="hidden xs:inline">Assistente</span>
          </button>

          {/* PWA Install / iOS Shortcut Button */}
          {!isPwaInstalled && (
            <button
              id="btn-header-pwa-install"
              onClick={onOpenPwaModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#FF6A00]/20 to-[#FF8A00]/10 border border-[#FF6A00]/40 text-[#FF6A00] hover:bg-[#FF6A00]/30 transition-all duration-200"
              title={isIos ? 'Adicionar Atalho na Tela Inicial' : 'Instalar App na Tela Inicial'}
            >
              <Smartphone className="w-3.5 h-3.5 animate-pulse" />
              <span className="hidden sm:inline">{isIos ? 'Atalho na Tela' : 'Instalar App'}</span>
            </button>
          )}

          {/* Welcome Screen / Reset */}
          <button
            id="btn-header-welcome"
            onClick={() => onNavigate('welcome')}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
            title="Voltar para a Tela de Boas-Vindas"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

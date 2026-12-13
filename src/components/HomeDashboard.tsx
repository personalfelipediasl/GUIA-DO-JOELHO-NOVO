import React, { useState } from 'react';
import { 
  PlayCircle, Smartphone, Brain, Activity, AlertTriangle, 
  ShieldCheck, TrendingUp, Compass, CheckSquare, HelpCircle, 
  ChevronRight, Search, Sparkles, ArrowUpRight, Dumbbell
} from 'lucide-react';
import { APP_CARDS, PERSONALIZED_COACHING_URL } from '../data/appData';
import { CardItem, ViewMode } from '../types';

interface HomeDashboardProps {
  onSelectCard: (card: CardItem) => void;
  onNavigate: (view: ViewMode) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ onSelectCard, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const renderIcon = (iconName: string, isMovement?: boolean) => {
    const props = { className: "w-6 h-6 text-[#FF6A00]" };
    switch (iconName) {
      case 'PlayCircle': return <PlayCircle {...props} />;
      case 'Smartphone': return <Smartphone {...props} />;
      case 'Brain': return <Brain {...props} />;
      case 'Activity': return <Activity className={isMovement ? "w-6 h-6 text-emerald-500" : "w-6 h-6 text-[#FF6A00]"} />;
      case 'AlertTriangle': return <AlertTriangle className="w-6 h-6 text-red-500" />;
      case 'ShieldCheck': return <ShieldCheck {...props} />;
      case 'TrendingUp': return <TrendingUp {...props} />;
      case 'Compass': return <Compass {...props} />;
      case 'CheckSquare': return <CheckSquare {...props} />;
      case 'HelpCircle': return <HelpCircle {...props} />;
      case 'Dumbbell': return <Dumbbell {...props} />;
      default: return <Activity {...props} />;
    }
  };

  const filteredCards = APP_CARDS.filter(card => 
    card.slug !== 'assistente-do-joelho' &&
    (card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (card.categoryTag && card.categoryTag.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 pb-20">
      {/* Top Banner Feature: Quick Assistant Shortcut */}
      <div 
        onClick={() => onNavigate('assistant')}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-[#18120C] to-zinc-900 border border-[#FF6A00]/30 p-5 shadow-xl shadow-[#FF6A00]/10 cursor-pointer group hover:border-[#FF6A00]/60 transition-all duration-300"
      >
        <div className="absolute top-0 right-0 -translate-y-4 translate-x-4 w-40 h-40 bg-[#FF6A00]/20 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6A00]/15 border border-[#FF6A00]/40 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Compass className="w-6 h-6 text-[#FF6A00]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#FF6A00]/20 text-[#FF6A00] text-[10px] font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Uso Rápido na Academia</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white font-['Montserrat']">
                ASSISTENTE DO JOELHO
              </h2>
              <p className="text-xs text-zinc-300 font-normal leading-relaxed mt-0.5">
                Teve dor antes, durante ou depois do treino? Responda e saiba exatamente o que ajustar agora.
              </p>
            </div>
          </div>
          <button 
            id="btn-home-hero-assistant"
            className="shrink-0 w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#FF6A00] hover:bg-[#FF5500] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#FF6A00]/25 flex items-center justify-center gap-1.5 group-hover:gap-2 transition-all"
          >
            <span>ABRIR MAPA</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar módulo, exercício ou dúvida..."
          className="w-full pl-10 pr-4 py-3 bg-zinc-900/90 border border-white/10 rounded-2xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6A00] focus:ring-1 focus:ring-[#FF6A00] transition-all"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-zinc-400 hover:text-white"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Grid of Main Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-['Montserrat']">
            Módulos do Aplicativo ({filteredCards.length})
          </h3>
          <span className="text-[11px] text-zinc-500 font-medium">Toque em qualquer card para acessar</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredCards.map((card) => {
            const isAlert = card.slug === 'exercicios-proibidos';
            const isMovement = card.slug === 'padroes-de-movimento';
            return (
              <div
                key={card.id}
                id={`card-home-${card.slug}`}
                onClick={() => onSelectCard(card)}
                className={`group relative overflow-hidden rounded-2xl p-4 transition-all duration-300 cursor-pointer border ${
                  isAlert 
                    ? 'bg-gradient-to-br from-red-950/20 via-zinc-900 to-zinc-900 border-red-500/30 hover:border-red-500/60 shadow-lg shadow-red-950/20' 
                    : isMovement
                    ? 'bg-gradient-to-br from-emerald-950/20 via-zinc-900 to-zinc-900 border-emerald-500/30 hover:border-emerald-500/60 shadow-lg shadow-emerald-950/20'
                    : 'bg-zinc-900/80 hover:bg-zinc-800/80 border-white/10 hover:border-[#FF6A00]/50 shadow-md hover:shadow-xl hover:shadow-[#FF6A00]/5'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    {/* Icon container */}
                    <div className={`p-3 rounded-2xl shrink-0 transition-transform group-hover:scale-105 ${
                      isAlert 
                        ? 'bg-red-500/10 border border-red-500/30' 
                        : isMovement
                        ? 'bg-emerald-500/10 border border-emerald-500/30'
                        : 'bg-zinc-800 border border-white/10 group-hover:border-[#FF6A00]/40'
                    }`}>
                      {renderIcon(card.iconName, isMovement)}
                    </div>

                    <div className="space-y-1">
                      {/* Badge & Category */}
                      <div className="flex items-center gap-2">
                        {card.badge && (
                          <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                            isAlert 
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                              : isMovement
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/30'
                          }`}>
                            {card.badge}
                          </span>
                        )}
                        {card.categoryTag && (
                          <span className="text-[10px] text-zinc-500 font-medium">
                            {card.categoryTag}
                          </span>
                        )}
                      </div>

                      {/* Card Title */}
                      <h4 className={`text-sm font-extrabold text-white font-['Montserrat'] tracking-tight transition-colors ${
                        isAlert 
                          ? 'group-hover:text-red-400' 
                          : isMovement
                          ? 'group-hover:text-emerald-400'
                          : 'group-hover:text-[#FF6A00]'
                      }`}>
                        {card.title}
                      </h4>

                      {/* Subtitle */}
                      <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Arrow Indicator */}
                  <div className={`p-1.5 rounded-full bg-zinc-800/80 text-zinc-400 transition-all shrink-0 mt-1 ${
                    isAlert
                      ? 'group-hover:text-white group-hover:bg-red-500'
                      : isMovement
                      ? 'group-hover:text-white group-hover:bg-emerald-500'
                      : 'group-hover:text-white group-hover:bg-[#FF6A00]'
                  }`}>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Card Final Banner (Atendimento Personalizado) */}
      <div className="mt-8 p-6 rounded-3xl bg-gradient-to-br from-zinc-900 via-[#1D120B] to-zinc-900 border-2 border-[#FF6A00]/60 text-center space-y-4 shadow-xl shadow-[#FF6A00]/15">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] border border-[#FF6A00]/30 text-[10px] font-extrabold uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PRÓXIMO NÍVEL</span>
        </div>
        <p className="text-sm sm:text-base font-bold text-white leading-relaxed max-w-xl mx-auto">
          Chegou a hora de avançar para um próximo nível! Se deseja uma experiência personalizada com atendimento individualizado toque no botão abaixo e venha para nosso time!
        </p>
        <div>
          <a
            id="btn-home-next-step"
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
  );
};

import React from 'react';
import { Shield, ChevronRight, CheckCircle2, Zap, Smartphone, Sparkles } from 'lucide-react';
import { isIosDevice } from '../hooks/usePWAInstall';

interface WelcomeScreenProps {
  onStart: () => void;
  onOpenPwaModal: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, onOpenPwaModal }) => {
  const isIos = isIosDevice();

  return (
    <div className="min-h-[calc(100vh-60px)] flex flex-col justify-between items-center px-4 pb-8 welcome-safe-top max-w-lg mx-auto text-center relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#FF6A00]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Branding Header */}
      <div className="w-full flex justify-end pt-2">
        <button
          id="btn-welcome-pwa-badge"
          onClick={onOpenPwaModal}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-900/80 border border-white/10 text-zinc-300 hover:text-white hover:border-[#FF6A00]/50 transition-all duration-200"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#FF6A00]" />
          <span>{isIos ? 'Atalho na Tela Inicial' : 'Disponível como PWA'}</span>
        </button>
      </div>

      {/* Main Hero Content */}
      <div className="my-auto flex flex-col items-center z-10 w-full space-y-6">
        {/* Sleek Emblem Logo */}
        <div className="relative group">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#FF8A00] via-[#FF6A00] to-[#E04D00] p-1 shadow-2xl shadow-[#FF6A00]/30 transform group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-[#0D0D0D] rounded-[22px] flex items-center justify-center">
              <Shield className="w-12 h-12 text-[#FF6A00] stroke-[1.75]" />
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-zinc-900 text-[#FF6A00] p-1.5 rounded-full border border-[#FF6A00]/40 shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-3 max-w-md">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-['Montserrat'] uppercase leading-tight">
            Guia do <span className="text-[#FF6A00]">Joelho Novo</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 font-normal leading-relaxed px-2">
            Seu treino não deve ser igual ao de todo mundo. Aprenda a entender e adaptar os exercícios às suas necessidades.
          </p>
        </div>

        {/* Value Proposition Pills */}
        <div className="w-full pt-2 grid grid-cols-1 gap-2.5 text-left max-w-sm">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900/60 border border-white/5 backdrop-blur-sm">
            <CheckCircle2 className="w-5 h-5 text-[#FF6A00] shrink-0" />
            <span className="text-xs text-zinc-300 font-medium">
              Entenda e aplique o que é recomendado em qualquer treino que fizer!
            </span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900/60 border border-white/5 backdrop-blur-sm">
            <Zap className="w-5 h-5 text-[#FF6A00] shrink-0" />
            <span className="text-xs text-zinc-300 font-medium">
              <strong>Assistente Interativo:</strong> respostas em segundos direto no celular na academia.
            </span>
          </div>
        </div>
      </div>

      {/* CTA Button & Footer */}
      <div className="w-full max-w-sm pt-6 z-10 space-y-3">
        <button
          id="btn-welcome-start"
          onClick={onStart}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#FF6A00] to-[#FF8A00] hover:from-[#FF5500] hover:to-[#FF7700] text-white font-bold text-base tracking-wide shadow-xl shadow-[#FF6A00]/25 transform active:scale-[0.98] hover:scale-[1.01] transition-all duration-200 flex items-center justify-center gap-2 group font-['Montserrat'] uppercase"
        >
          <span>COMEÇAR</span>
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Developer / Author Footer */}
        <div className="pt-3 border-t border-white/5 space-y-0.5">
          <p className="text-[11px] text-zinc-400 font-normal tracking-wide">
            Este sistema foi desenvolvido por: <span className="text-zinc-200 font-semibold">Felipe Dias Lopes</span>
          </p>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
            Personal Trainer
          </p>
        </div>
      </div>
    </div>
  );
};

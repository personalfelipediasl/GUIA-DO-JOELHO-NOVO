import React from 'react';
import { WifiOff, DownloadCloud, CheckCircle2 } from 'lucide-react';
import { useOfflineSync, useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isSyncing, cachedVideos, totalVideos, isComplete } = useOfflineSync();

  if (isSyncing) {
    const percent = totalVideos > 0 ? Math.round((cachedVideos / totalVideos) * 100) : 0;
    return (
      <div className="w-full bg-zinc-900/95 border-b border-[#FF6A00]/30 px-4 py-2 text-xs text-zinc-200">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <DownloadCloud className="w-4 h-4 text-[#FF6A00] shrink-0 animate-pulse" />
            <span className="truncate font-medium">
              Salvando app e vídeos no dispositivo ({cachedVideos}/{totalVideos})...
            </span>
          </div>
          <span className="text-[#FF6A00] font-bold shrink-0">{percent}%</span>
        </div>
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="w-full bg-amber-950/80 border-b border-amber-500/40 px-4 py-2 text-xs text-amber-200">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-semibold">
              {isComplete
                ? 'Modo Offline ativo — Todos os vídeos e conteúdos disponíveis sem internet'
                : cachedVideos > 0
                ? `Modo Offline — ${cachedVideos}/${totalVideos} vídeos salvos no dispositivo`
                : 'Sem conexão com a internet'}
            </span>
          </div>
          {isComplete && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
        </div>
      </div>
    );
  }

  return null;
};

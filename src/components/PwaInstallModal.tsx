import React, { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  Share,
  PlusSquare,
  Download,
  CheckCircle2,
  HardDriveDownload,
  Loader2,
  WifiOff,
} from 'lucide-react';
import { useOfflineSync, useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PwaInstallModalProps {
  onClose: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({ onClose }) => {
  const { isIos, canInstall, isInstalled, promptInstall } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const {
    isSyncing,
    totalVideos,
    cachedVideos,
    totalBytes,
    isComplete,
    error,
    startSync,
  } = useOfflineSync();

  const [activeTab, setActiveTab] = useState<'ios' | 'android'>(() => (isIos ? 'ios' : 'android'));

  useEffect(() => {
    if (isIos) {
      setActiveTab('ios');
    } else if (canInstall || /android/i.test(navigator.userAgent)) {
      setActiveTab('android');
    }
  }, [isIos, canInstall]);

  const progressPercent =
    totalVideos > 0 ? Math.min(100, Math.round((cachedVideos / totalVideos) * 100)) : 0;
  const storedMb = (totalBytes / (1024 * 1024)).toFixed(1);
  const showIosShortcutOnly = isIos || activeTab === 'ios';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 animate-fadeIn">
      <div className="bg-zinc-900 border border-[#FF6A00]/40 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF6A00]/20 border border-[#FF6A00]/40 flex items-center justify-center">
              <Smartphone className="w-4 h-4 text-[#FF6A00]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white font-['Montserrat'] uppercase">
                {showIosShortcutOnly ? 'ATALHO NA TELA INICIAL (iPHONE)' : 'INSTALAR O APLICATIVO (PWA)'}
              </h3>
              <p className="text-[10px] text-zinc-400">
                {showIosShortcutOnly
                  ? 'Adicione um atalho na Tela de Início para abrir direto no Safari'
                  : 'Acesse o Guia do Joelho Novo direto da Tela Inicial mesmo sem internet'}
              </p>
            </div>
          </div>
          <button
            id="btn-close-pwa-modal"
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-left">
          {/* Status Badge (Android PWA only) */}
          {!isIos && isInstalled ? (
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <strong className="block font-bold">Aplicativo Instalado!</strong>
                Você já está utilizando o Guia do Joelho Novo na tela inicial do celular.
              </div>
            </div>
          ) : (
            <>
              {/* Android direct trigger if available */}
              {!isIos && canInstall && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FF6A00]/20 to-[#FF8A00]/10 border border-[#FF6A00]/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-['Montserrat']">
                      Instalação Rápida Detectada
                    </span>
                    <Download className="w-4 h-4 text-[#FF6A00] animate-bounce" />
                  </div>
                  <p className="text-xs text-zinc-300">
                    Ao instalar, todos os dados e vídeos são salvos automaticamente no aparelho para funcionar off-line.
                  </p>
                  <button
                    onClick={promptInstall}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FF6A00] hover:bg-[#FF5500] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#FF6A00]/20"
                  >
                    Instalar Agora na Tela Inicial
                  </button>
                </div>
              )}

              {/* Step-by-step Tabs (hidden on iOS where only shortcut is allowed) */}
              <div className="space-y-3">
                {!isIos && (
                  <div className="flex rounded-xl bg-zinc-950 p-1 border border-white/10">
                    <button
                      onClick={() => setActiveTab('ios')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'ios'
                          ? 'bg-[#FF6A00] text-white shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      iPhone (Atalho Safari)
                    </button>
                    <button
                      onClick={() => setActiveTab('android')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'android'
                          ? 'bg-[#FF6A00] text-white shadow'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Android (Chrome PWA)
                    </button>
                  </div>
                )}

                {/* iOS Shortcut Instructions */}
                {showIosShortcutOnly && (
                  <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-white/5 text-xs text-zinc-300">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">1</div>
                      <p>Abra este site utilizando o navegador <strong>Safari</strong> no iPhone.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">2</div>
                      <p className="flex items-center gap-1.5 flex-wrap">
                        Toque no botão de <strong>Compartilhar</strong>
                        <Share className="w-4 h-4 text-[#FF6A00] inline" />
                        na barra inferior do Safari.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">3</div>
                      <p className="flex items-center gap-1.5 flex-wrap">
                        Role para baixo e toque em <strong>"Adicionar à Tela de Início"</strong>
                        <PlusSquare className="w-4 h-4 text-[#FF6A00] inline" />.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">4</div>
                      <p>
                        Na tela de confirmação, toque em <strong>Adicionar</strong> para criar apenas o atalho na Tela Inicial.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 leading-relaxed">
                      <strong className="text-amber-300 block font-bold mb-0.5">
                        Importante no iPhone:
                      </strong>
                      Caso apareça a opção <strong>"Abrir como Web App"</strong>, <strong>NÃO marque</strong> (deixe desativada). Instalando somente como atalho na Tela Inicial, ele abre direto no Safari com a mesma praticidade e todos os vídeos reproduzindo normalmente.
                    </div>
                  </div>
                )}

                {/* Android Instructions */}
                {!isIos && activeTab === 'android' && (
                  <div className="space-y-3 bg-zinc-950/60 p-4 rounded-2xl border border-white/5 text-xs text-zinc-300">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">1</div>
                      <p>Abra este site no navegador <strong>Google Chrome</strong>.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">2</div>
                      <p>Toque nos <strong>três pontinhos (⋮)</strong> no canto superior direito.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#FF6A00]/20 text-[#FF6A00] font-bold flex items-center justify-center shrink-0">3</div>
                      <p>Selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Offline Storage & Video Download Status (Android PWA only) */}
          {!showIosShortcutOnly && (
            <div className="p-4 rounded-2xl bg-zinc-950 border border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HardDriveDownload className="w-4 h-4 text-[#FF6A00] shrink-0" />
                  <span className="text-xs font-bold text-white font-['Montserrat']">
                    Dados & Vídeos Off-line no Celular
                  </span>
                </div>
                <span className="text-[11px] font-bold text-zinc-400">
                  {cachedVideos}/{totalVideos} ({storedMb} MB)
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isComplete ? 'bg-emerald-500' : 'bg-[#FF6A00]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {error && (
                <p className="text-[11px] text-amber-400">{error}</p>
              )}

              {isComplete ? (
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Tudo armazenado! Vídeos e guias funcionam 100% off-line.</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSyncing || !isOnline}
                  onClick={startSync}
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10 transition-all"
                >
                  {isSyncing ? (
                    <>
                      <Loader2 className="w-4 h-4 text-[#FF6A00] animate-spin" />
                      <span>Baixando para o dispositivo ({progressPercent}%)...</span>
                    </>
                  ) : !isOnline ? (
                    <>
                      <WifiOff className="w-4 h-4 text-amber-400" />
                      <span>Conecte-se à internet para baixar os vídeos</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-[#FF6A00]" />
                      <span>Baixar Todos os Vídeos para Uso Off-line</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          <div className="p-3 rounded-xl bg-zinc-950 text-[11px] text-zinc-400 space-y-1">
            <strong className="text-white block font-bold">
              {showIosShortcutOnly ? 'Por que adicionar na Tela Inicial?' : 'Por que instalar?'}
            </strong>
            {showIosShortcutOnly ? (
              <>
                <p>• Acesso imediato com 1 toque pela Tela de Início do iPhone, cumprindo a mesma função de um aplicativo.</p>
                <p>• Abre direto no navegador Safari para garantir reprodução estável e sem travamentos nos vídeos.</p>
              </>
            ) : (
              <>
                <p>• Todos os vídeos, exercícios e assistente ficam salvos no celular mesmo sem internet na academia.</p>
                <p>• Visual em tela cheia idêntico a um app nativo de loja.</p>
              </>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-white/10 bg-zinc-950 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};

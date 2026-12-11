import { useState, useEffect, useCallback } from 'react';
import {
  OfflineSyncState,
  getOfflineSyncState,
  persistAppDataSnapshot,
  refreshOfflineInventory,
  subscribeOfflineSync,
  syncAllOfflineData,
} from '../utils/offlineStorage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export function useOfflineSync(): OfflineSyncState & { startSync: () => Promise<OfflineSyncState> } {
  const [state, setState] = useState<OfflineSyncState>(() => getOfflineSyncState());

  useEffect(() => {
    const unsubscribe = subscribeOfflineSync(setState);
    refreshOfflineInventory();
    return unsubscribe;
  }, []);

  const startSync = useCallback(() => {
    return syncAllOfflineData();
  }, []);

  return { ...state, startSync };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());

  useEffect(() => {
    persistAppDataSnapshot();

    let startupTimer: number | undefined;
    // When opened in standalone mode (including iOS Home Screen), automatically ensure all data & videos are saved offline
    if (isStandaloneMode()) {
      setIsInstalled(true);
      startupTimer = window.setTimeout(() => {
        const hasPlayingVideo = Array.from(document.querySelectorAll('video')).some(
          (v) => !v.paused && !v.ended
        );
        if (hasPlayingVideo) return;
        refreshOfflineInventory().then((inv) => {
          if (!inv.isComplete && navigator.onLine) {
            syncAllOfflineData();
          }
        });
      }, 6000);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      // Immediately store all app data and videos locally when installed
      syncAllOfflineData();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      if (startupTimer) window.clearTimeout(startupTimer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (outcome === 'accepted') {
      setIsInstalled(true);
      syncAllOfflineData();
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    canInstall: Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    promptInstall,
  };
}

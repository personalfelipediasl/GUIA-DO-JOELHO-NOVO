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

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)
  );
}

export function isIosStandaloneWebApp(): boolean {
  return isIosDevice() && isStandaloneMode();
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
  const isIos = isIosDevice();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => !isIos && isStandaloneMode());

  useEffect(() => {
    if (isIos) return;

    persistAppDataSnapshot();

    if (isStandaloneMode()) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      persistAppDataSnapshot();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isIos]);

  const promptInstall = useCallback(async () => {
    if (isIos || !deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (outcome === 'accepted') {
      setIsInstalled(true);
      persistAppDataSnapshot();
      return true;
    }
    return false;
  }, [deferredPrompt, isIos]);

  return {
    isIos,
    canInstall: !isIos && Boolean(deferredPrompt) && !isInstalled,
    isInstalled: !isIos && isInstalled,
    promptInstall,
  };
}

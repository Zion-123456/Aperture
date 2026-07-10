'use client';

import { useEffect, useState, useCallback } from 'react';
import { Smartphone, X, Download, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

const DISMISSED_KEY = 'aperture-pwa-install-dismissed';
const LOCAL_SW_RESET_KEY = 'aperture-local-sw-reset';

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari standalone
    ('standalone' in navigator && (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

function detectPlatform(): 'ios' | 'android' | 'desktop' {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}

function isLocalEnvironment() {
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

export default function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('desktop');

  useEffect(() => {
    setPlatform(detectPlatform());
    let removeServiceWorkerListener = () => {};

    if (isStandalone()) {
      setIsInstalled(true);
    }

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      let didReloadForUpdate = false;
      const reloadForFreshAssets = () => {
        if (didReloadForUpdate) return;
        didReloadForUpdate = true;
        window.location.reload();
      };

      const clearServiceWorkersForLocal = async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.unregister()));
        let deletedCacheCount = 0;

        if ('caches' in window) {
          const cacheKeys = await caches.keys();
          const apertureCacheKeys = cacheKeys.filter((key) => key.startsWith('aperture-'));
          deletedCacheCount = apertureCacheKeys.length;
          await Promise.all(
            apertureCacheKeys.map((key) => caches.delete(key))
          );
        }

        return registrations.length > 0 || deletedCacheCount > 0;
      };

      const registerServiceWorker = async () => {
        if (process.env.NODE_ENV !== 'production' || isLocalEnvironment()) {
          const clearedExistingState = await clearServiceWorkersForLocal();
          if (clearedExistingState && !sessionStorage.getItem(LOCAL_SW_RESET_KEY)) {
            sessionStorage.setItem(LOCAL_SW_RESET_KEY, '1');
            window.location.reload();
            return;
          }

          sessionStorage.removeItem(LOCAL_SW_RESET_KEY);
          return;
        }

        navigator.serviceWorker.addEventListener('controllerchange', reloadForFreshAssets);

        try {
          const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });

          const activateWaitingWorker = () => {
            registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
          };

          if (registration.waiting) {
            activateWaitingWorker();
          }

          registration.addEventListener('updatefound', () => {
            const installingWorker = registration.installing;
            if (!installingWorker) return;

            installingWorker.addEventListener('statechange', () => {
              if (
                installingWorker.state === 'installed' &&
                navigator.serviceWorker.controller
              ) {
                activateWaitingWorker();
              }
            });
          });

          await registration.update();
          console.log('[Aperture] Service Worker registered:', registration.scope);
        } catch (error) {
          console.error('[Aperture] Service Worker registration failed:', error);
        }
      };

      void registerServiceWorker();
      removeServiceWorkerListener = () => {
        navigator.serviceWorker.removeEventListener('controllerchange', reloadForFreshAssets);
      };
    }

    const dismissed = sessionStorage.getItem(DISMISSED_KEY);
    if (dismissed) {
      return () => {
        removeServiceWorkerListener();
      };
    }

    let promptReceived = false;
    let installBannerTimer: number | null = null;

    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      promptReceived = true;
      setInstallPrompt(e);
      installBannerTimer = window.setTimeout(() => setShowBanner(true), 1200);
    };
    const handleInstalled = () => {
      setShowBanner(false);
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', handleInstalled);

    // Fallback: show manual install instructions when the browser never fires beforeinstallprompt
    const fallbackTimer = window.setTimeout(() => {
      if (!promptReceived && !isStandalone()) {
        setShowBanner(true);
      }
    }, 2500);

    return () => {
      removeServiceWorkerListener();
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', handleInstalled);
      if (installBannerTimer) {
        window.clearTimeout(installBannerTimer);
      }
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setShowBanner(false);
    setInstallPrompt(null);
  }, [installPrompt]);

  const handleDismiss = useCallback(() => {
    setShowBanner(false);
    sessionStorage.setItem(DISMISSED_KEY, '1');
  }, []);

  if (!showBanner || isInstalled) return null;

  const subtitle = installPrompt
    ? 'Install Aperture for instant offline access'
    : platform === 'ios'
      ? 'Tap Share, then "Add to Home Screen"'
      : platform === 'android'
        ? 'Tap the menu (⋮), then "Install app" or "Add to Home Screen"'
        : 'Click the install icon in your browser address bar';

  return (
    <div
      role="banner"
      aria-label="Install Aperture app"
      className="safe-x fixed bottom-0 left-1/2 z-50 w-[min(calc(100%-1.5rem),26rem)] -translate-x-1/2"
      style={{ animation: 'slideUpFade 0.4s ease forwards' }}
    >
      <style>{`
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateX(-50%) translateY(12px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
      <div
        className="relative flex flex-wrap items-center gap-3 rounded-2xl border border-indigo-500/30 bg-slate-900/95 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl"
        style={{ marginBottom: 'calc(var(--nav-offset) + 0.75rem)' }}
      >
        <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center shadow-lg shadow-indigo-500/30 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-192.png" alt="" className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white leading-tight">Add to Home Screen</p>
          <p className="text-xs text-slate-400 mt-0.5 leading-snug">{subtitle}</p>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {installPrompt ? (
            <button
              id="pwa-install-btn"
              onClick={handleInstall}
              className="touch-target flex min-h-[44px] items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 hover:bg-indigo-400"
            >
              <Download size={13} />
              Install
            </button>
          ) : platform === 'ios' ? (
            <div className="flex min-h-[44px] items-center gap-1 rounded-lg bg-slate-800 px-2 py-2 text-xs font-semibold text-slate-300">
              <Share size={13} />
              Share
            </div>
          ) : (
            <div className="flex min-h-[44px] items-center gap-1 rounded-lg bg-slate-800 px-2 py-2 text-xs font-semibold text-slate-300">
              <Smartphone size={13} />
              App
            </div>
          )}
          <button
            id="pwa-dismiss-btn"
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            className="touch-target rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-300"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

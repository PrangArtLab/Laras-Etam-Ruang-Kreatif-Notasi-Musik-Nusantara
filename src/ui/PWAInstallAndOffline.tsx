import { useEffect, useState } from 'react';
import { Download, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PWAInstallButton({
  className = '',
  label = 'Pasang Aplikasi (PWA)',
}: {
  className?: string;
  label?: string;
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-[#2F6F4A] dark:text-[#7CC79A] font-medium">
        Aplikasi sudah terpasang di perangkat ini
      </span>
    );
  }

  if (!deferredPrompt) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => {
        void (async () => {
          await deferredPrompt.prompt();
          const res = await deferredPrompt.userChoice;
          if (res.outcome === 'accepted') {
            setDeferredPrompt(null);
          }
        })();
      }}
      className={
        className ||
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F] text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0'
      }
    >
      <Download className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}

export function OfflineIndicator() {
  const [offline, setOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-10 left-4 z-40 inline-flex items-center gap-2 rounded-lg border border-[#8A5A00]/50 bg-white dark:bg-[#1E1A16] px-3 py-1.5 text-[11px] text-[#8A5A00] dark:text-[#F0C070] shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Mode luring aktif — partitur tersimpan aman di perangkat.</span>
    </div>
  );
}

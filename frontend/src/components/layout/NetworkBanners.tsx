import { useEffect, useState } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../app/providers/AuthProvider';

export function NetworkBanners() {
  const { t } = useTranslation('common');
  const { coldStartActive, offlineOverride } = useAuth();
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const isOffline = offlineOverride ?? !browserOnline;

  if (!isOffline && !coldStartActive) {
    return null;
  }

  return (
    <div className="sticky top-0 z-[55] flex flex-col gap-1 px-3 pt-2 sm:px-6 pointer-events-none">
      {isOffline && (
        <div
          role="status"
          className="pointer-events-auto mx-auto flex max-w-4xl items-center justify-center gap-2 rounded-full border border-[var(--danger-border)] bg-[var(--danger-surface)] px-4 py-1.5 text-xs font-bold text-[var(--danger-ink)] shadow-md"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('offlineBanner')}</span>
        </div>
      )}

      {coldStartActive && (
        <div
          role="status"
          className="pointer-events-auto mx-auto flex max-w-4xl items-center justify-center gap-2 rounded-full border border-[var(--butter-border)] bg-[var(--butter-surface)] px-4 py-1.5 text-xs font-bold text-[var(--butter-ink)] shadow-md"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>{t('coldStartBanner')}</span>
        </div>
      )}
    </div>
  );
}

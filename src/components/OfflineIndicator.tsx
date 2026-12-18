import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';

interface OfflineIndicatorProps {
  t: TranslationDict;
}

export function OfflineIndicator({ t }: OfflineIndicatorProps) {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div className="no-print flex items-center justify-center gap-2 border-b border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-950">
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
      <span>{t.pwaOfflineBanner}</span>
    </div>
  );
}

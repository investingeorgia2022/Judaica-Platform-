import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  t: TranslationDict;
}

export function PWAInstallButton({ t }: PWAInstallButtonProps) {
  const { canPrompt, isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const [iosModalOpen, setIosModalOpen] = useState(false);

  useEffect(() => {
    if (!iosModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIosModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [iosModalOpen]);

  if (isInstalled || (!canPrompt && !isIOS)) {
    return null;
  }

  async function handleClick() {
    const res = await triggerInstall();
    if (res === 'ios_guide') {
      setIosModalOpen(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 whitespace-nowrap"
        title={t.pwaInstallBtn}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{t.pwaInstallBtn}</span>
      </button>

      {iosModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setIosModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                <Share className="h-4 w-4 text-indigo-600" />
                <span>{t.pwaInstallBtn}</span>
              </div>
              <button
                type="button"
                onClick={() => setIosModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">{t.pwaIosGuide}</p>
            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="w-full rounded-xl bg-slate-950 py-2.5 text-xs font-semibold text-white"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

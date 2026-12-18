import { useEffect, useState } from 'react';
import { Database, ShieldCheck, X } from 'lucide-react';
import type { Currency } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getCurrencyRateLabel, isLiveFxEnabled } from '../utils/currency';
import { formatBytes } from '../utils/imageProcessor';
import { getActiveStorageProvider, getLocalStorageQuotaStats } from '../services/mediaService';

interface DemoInfoModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  currency: Currency;
  onResetDemo: () => void;
}

export function DemoInfoModal({
  open,
  onClose,
  t,
  currency,
  onResetDemo,
}: DemoInfoModalProps) {
  const [stats, setStats] = useState({ count: 0, totalBytes: 0 });
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return;
    getLocalStorageQuotaStats().then(setStats);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const provider = getActiveStorageProvider();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">{t.demoModalTitle}</h2>
              <p className="text-xs text-slate-500">{t.simulatedDataNotice}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-slate-700">
          <p className="leading-relaxed">{t.demoModalIntro}</p>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed">
            <p className="font-semibold text-slate-900">{t.demoModalLocalItems}</p>
            <p className="mt-2 text-slate-600">{t.demoModalProdItems}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-3.5">
              <p className="text-xs font-semibold text-slate-900">{t.demoModalFxTitle}</p>
              <p className="font-mono-code mt-1.5 text-xs text-indigo-700 tabular-nums" dir="ltr">
                {getCurrencyRateLabel(currency)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {isLiveFxEnabled() ? 'Live FX API active' : 'Fallback prototype rate'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Database className="h-3.5 w-3.5 text-indigo-600" />
                <span>{t.demoModalStorageTitle}</span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-800">
                {provider === 'local' ? 'Local IndexedDB (Demo)' : provider.toUpperCase()}
              </p>
              <p className="font-mono-code mt-0.5 text-[11px] text-slate-500 tabular-nums" dir="ltr">
                {stats.count} asset(s) · {formatBytes(stats.totalBytes)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                {t.resetDemoData}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-rose-700">{t.resetConfirmText}</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetDemo();
                    onClose();
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  {t.resetDemoData}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Clock, MapPin, MessageCircle, Send, ShieldCheck, X } from 'lucide-react';
import type { Currency, MarketItem, MediaAsset, StoreProfile } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { ItemVisualFrame, ResolvedAssetImage } from './ArtworkRenderer';

interface PublicStorefrontModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  currency: Currency;
  store: StoreProfile;
  items: MarketItem[];
  mediaAssets: MediaAsset[];
  onInspectItem: (item: MarketItem) => void;
}

export function PublicStorefrontModal({
  open,
  onClose,
  t,
  currency,
  store,
  items,
  mediaAssets,
  onInspectItem,
}: PublicStorefrontModalProps) {
  const [tab, setTab] = useState<'stam' | 'judaica'>('stam');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const logoAsset = store.logoAssetId
    ? mediaAssets.find((a) => a.id === store.logoAssetId)
    : undefined;
  const bannerAsset = store.bannerAssetId
    ? mediaAssets.find((a) => a.id === store.bannerAssetId)
    : undefined;

  const storeItems = items.filter((i) => i.storeId === store.id && i.status !== 'draft');
  const filteredItems = storeItems.filter((i) => i.department === tab);

  const heroGradient =
    store.accentTheme === 'emerald_gold'
      ? 'from-slate-950 via-emerald-950 to-slate-900'
      : store.accentTheme === 'obsidian_silver'
        ? 'from-slate-950 via-slate-900 to-slate-800'
        : 'from-slate-950 via-slate-900 to-indigo-950';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Banner */}
        <div className={`relative bg-gradient-to-br ${heroGradient} p-6 text-white`}>
          {bannerAsset && (
            <div className="absolute inset-0 opacity-30">
              <ResolvedAssetImage asset={bannerAsset} alt={store.name} />
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="absolute end-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label={t.close}
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-amber-400/40 bg-slate-900 text-amber-400">
              {logoAsset ? (
                <ResolvedAssetImage asset={logoAsset} alt={store.name} />
              ) : (
                <ShieldCheck className="h-8 w-8" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
                <span>{t.storefrontVerifiedBadge}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-code" dir="ltr">
                  kedushavault.app/store/{store.slug}
                </span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-white">{store.name}</h2>
              <p className="mt-1 text-sm text-slate-200">{store.tagline}</p>
            </div>
          </div>
        </div>

        {/* Store Meta & Tabs */}
        <div className="overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <p className="font-semibold text-slate-900">{store.location}</p>
                <p className="mt-0.5 text-slate-500">{store.credentialLabel}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div>
                <p className="font-semibold text-slate-900">{t.storefrontHours}</p>
                <p className="mt-0.5 text-slate-500" dir="ltr">
                  {store.operatingHours}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={store.contactWhatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{t.storefrontWhatsapp}</span>
              </a>
              <a
                href={store.contactTelegram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t.storefrontTelegram}</span>
              </a>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{store.bio}</p>

          {/* Department Segmented Switcher */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('stam')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'stam' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.storefrontTabStam} ({storeItems.filter((i) => i.department === 'stam').length})
            </button>
            <button
              type="button"
              onClick={() => setTab('judaica')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'judaica' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.storefrontTabJudaica} ({storeItems.filter((i) => i.department === 'judaica').length})
            </button>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <ItemVisualFrame item={item} mediaAssets={mediaAssets} className="h-36 w-full" />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="font-mono-code text-[11px] text-slate-500" dir="ltr">
                      {item.id}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900">{item.title}</h3>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-semibold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(item.priceUSD, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectItem(item);
                      }}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      {t.detailsBtn}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

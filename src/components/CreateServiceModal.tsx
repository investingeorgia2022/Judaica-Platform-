import { useEffect, useState } from 'react';
import { Plus, Sparkles, X } from 'lucide-react';
import type { EventServiceCategory, MediaAsset, TorahEventProvider } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { createNewEventProvider } from '../services/torahEventService';
import { MediaUploadManager } from './MediaUploadManager';

interface CreateServiceModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  mediaAssets: MediaAsset[];
  onAddMediaAssets: (assets: MediaAsset[]) => void;
  onUpdateMediaAsset: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveMediaAsset: (id: string) => void;
  onCreateProvider: (provider: TorahEventProvider) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

const CITY_OPTIONS = ['Jerusalem', 'Bnei Brak', 'Tel Aviv', 'Tbilisi', 'US/EU', 'International'];

export function CreateServiceModal({
  open,
  onClose,
  t,
  mediaAssets,
  onAddMediaAssets,
  onUpdateMediaAsset,
  onRemoveMediaAsset,
  onCreateProvider,
  onNotify,
}: CreateServiceModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<EventServiceCategory>('music_orchestra');
  const [selectedCities, setSelectedCities] = useState<string[]>(['Jerusalem', 'Tbilisi']);
  const [description, setDescription] = useState('');
  const [basicPriceUSD, setBasicPriceUSD] = useState<number>(650);
  const [classicPriceUSD, setClassicPriceUSD] = useState<number>(1350);
  const [vipPriceUSD, setVipPriceUSD] = useState<number>(2400);
  const [leadTimeLabel, setLeadTimeLabel] = useState('7–14 days');
  const [whatsapp, setWhatsapp] = useState('');
  const [telegram, setTelegram] = useState('');
  const [portfolioIds, setPortfolioIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  function toggleCity(city: string) {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!businessName.trim()) return;
    const created = createNewEventProvider({
      businessName,
      category,
      serviceCities: selectedCities,
      description:
        description.trim() ||
        'Professional Hachnasat Sefer Torah ceremony production & live coordination.',
      basicPriceUSD,
      classicPriceUSD,
      vipPriceUSD,
      leadTimeLabel,
      contactWhatsapp: whatsapp,
      contactTelegram: telegram,
      portfolioAssetIds: portfolioIds,
    });
    onCreateProvider(created);
    setBusinessName('');
    setDescription('');
    setPortfolioIds([]);
    onClose();
    onNotify(t.toastListingPublished, 'success');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-semibold">{t.eventsListServiceBtn}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Business / Organizer Name *
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Shirat HaTorah Processions"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventServiceCategory)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {(
                  [
                    'full_production',
                    'music_orchestra',
                    'torah_car_chuppah',
                    'shofar_chazan',
                    'catering_seuda',
                    'photo_video_drone',
                    'kids_flags',
                  ] as const
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {t.eventsCategories[cat] || cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Service Cities</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {CITY_OPTIONS.map((city) => {
                const active = selectedCities.includes(city);
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => toggleCity(city)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Basic (USD)</label>
              <input
                type="number"
                min={100}
                value={basicPriceUSD}
                onChange={(e) => setBasicPriceUSD(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Classic (USD)</label>
              <input
                type="number"
                min={100}
                value={classicPriceUSD}
                onChange={(e) => setClassicPriceUSD(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">VIP (USD)</label>
              <input
                type="number"
                min={0}
                value={vipPriceUSD}
                onChange={(e) => setVipPriceUSD(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.leadTimeLabel}</label>
              <input
                type="text"
                value={leadTimeLabel}
                onChange={(e) => setLeadTimeLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">WhatsApp URL</label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="https://wa.me/..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Telegram</label>
              <input
                type="text"
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                placeholder="https://t.me/..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Service Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Portfolio Photos (Optional)
            </label>
            <MediaUploadManager
              t={t}
              purpose="event_portfolio"
              storeId="events"
              entityId="provider-draft"
              maxItems={4}
              assets={mediaAssets}
              assetIds={portfolioIds}
              onChangeAssetIds={setPortfolioIds}
              onAddAssets={onAddMediaAssets}
              onUpdateAsset={onUpdateMediaAsset}
              onRemoveAsset={onRemoveMediaAsset}
              onNotify={onNotify}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.eventsListServiceBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

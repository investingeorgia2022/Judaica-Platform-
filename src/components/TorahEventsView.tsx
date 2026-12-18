import { useState } from 'react';
import {
  Calendar,
  MapPin,
  Music,
  Plus,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type {
  Currency,
  EventServiceCategory,
  Language,
  MediaAsset,
  TorahEventProvider,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { ResolvedAssetImage } from './ArtworkRenderer';
import { CreateServiceModal } from './CreateServiceModal';
import { EventProviderModal } from './EventProviderModal';
import { matchesTransliteratedQuery } from '../utils/searchUtils';
import { VoiceSearchButton } from './VoiceSearchButton';

interface TorahEventsViewProps {
  t: TranslationDict;
  language?: Language;
  currency: Currency;
  providers: TorahEventProvider[];
  mediaAssets: MediaAsset[];
  onAddMediaAssets: (assets: MediaAsset[]) => void;
  onUpdateMediaAsset: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveMediaAsset: (id: string) => void;
  onCreateProvider: (provider: TorahEventProvider) => void;
  onBookCeremonyEscrow: (params: {
    provider: TorahEventProvider;
    packageId: string;
    ceremonyDate: string;
    venueNote: string;
    guestCount: number;
    buyerName: string;
  }) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

const CITY_FILTERS = ['All', 'Jerusalem', 'Bnei Brak', 'Tel Aviv', 'Tbilisi', 'US/EU', 'International'];

export function TorahEventsView({
  t,
  language = 'ka',
  currency,
  providers,
  mediaAssets,
  onAddMediaAssets,
  onUpdateMediaAsset,
  onRemoveMediaAsset,
  onCreateProvider,
  onBookCeremonyEscrow,
  onNotify,
}: TorahEventsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EventServiceCategory>('all');
  const [maxPriceUSD, setMaxPriceUSD] = useState<number>(6000);
  const [targetDate, setTargetDate] = useState<string>('');
  const [activeProvider, setActiveProvider] = useState<TorahEventProvider | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = providers.filter((p) => {
    if (
      !matchesTransliteratedQuery(searchQuery, [
        p.businessName,
        p.description,
        p.category,
        ...p.serviceCities,
      ])
    ) {
      return false;
    }
    if (cityFilter !== 'All' && !p.serviceCities.includes(cityFilter)) return false;
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    const minPkg = Math.min(...p.packages.map((pkg) => pkg.priceUSD));
    if (minPkg > maxPriceUSD) return false;
    if (targetDate && p.availableDates.length > 0 && !p.availableDates.includes(targetDate)) {
      return false;
    }
    return true;
  });

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Music className="h-4 w-4" />
              <span>Module S · {t.eventsEscrowNote}</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.eventsTitle}</h1>
            <p className="text-sm text-slate-300">{t.eventsSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-amber-300 shrink-0 self-start lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>{t.eventsListServiceBtn}</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-2 flex items-center">
            <Search className="pointer-events-none absolute start-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.transliteratedSearchHint}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 ps-10 pe-10 text-xs"
            />
            <div className="absolute end-1">
              <VoiceSearchButton
                language={language}
                title={t.voiceSearchTitle}
                onResultText={setSearchQuery}
              />
            </div>
          </div>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          >
            {CITY_FILTERS.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? `${t.eventsCityFilterLabel}: ${t.all}` : c}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            aria-label={t.eventsSelectDateLabel}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-xl border px-3 py-1 text-xs font-semibold ${
                categoryFilter === 'all'
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {t.all}
            </button>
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
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-xl border px-3 py-1 text-xs font-semibold ${
                  categoryFilter === cat
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {t.eventsCategories[cat] || cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span>Max Base:</span>
            <span className="font-bold text-slate-950 tabular-nums" dir="ltr">
              {formatMoneyFromUSD(maxPriceUSD, currency)}
            </span>
            <input
              type="range"
              min={400}
              max={6000}
              step={200}
              value={maxPriceUSD}
              onChange={(e) => setMaxPriceUSD(Number(e.target.value))}
              className="w-24 accent-indigo-600"
            />
          </div>
        </div>
      </div>

      {/* Providers Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">{t.noResultsTitle}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCityFilter('All');
              setCategoryFilter('all');
              setMaxPriceUSD(6000);
              setTargetDate('');
            }}
            className="mt-3 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((provider) => {
            const minPrice = Math.min(...provider.packages.map((p) => p.priceUSD));
            const firstAsset =
              provider.portfolioAssetIds.length > 0
                ? mediaAssets.find((a) => a.id === provider.portfolioAssetIds[0])
                : undefined;

            return (
              <article
                key={provider.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950">
                  <ResolvedAssetImage
                    asset={firstAsset}
                    alt={provider.businessName}
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-amber-300">
                        <Music className="h-9 w-9 opacity-85" />
                        <p className="mt-2 text-xs font-semibold text-slate-200">
                          {t.eventsCategories[provider.category] || provider.category}
                        </p>
                      </div>
                    }
                  />
                  {provider.verifiedDemo && (
                    <span className="absolute top-3 start-3 inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{t.escrowProtectedLabel}</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-indigo-700">
                        {t.eventsCategories[provider.category] || provider.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700" dir="ltr">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        {provider.ratingDemo.toFixed(1)} ({provider.reviewsCountDemo})
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-slate-950">
                      {provider.businessName}
                    </h2>
                    <p className="line-clamp-3 text-xs text-slate-600 leading-relaxed">
                      {provider.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {provider.serviceCities.join(', ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {provider.availableDates.slice(0, 3).map((d) => (
                        <span
                          key={d}
                          className="font-mono-code inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-700"
                          dir="ltr"
                        >
                          <Calendar className="h-2.5 w-2.5 text-indigo-600" />
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-[11px] text-slate-500">From</p>
                      <p className="text-base font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(minPrice, currency)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveProvider(provider)}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      {t.eventsBookEscrowBtn}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <EventProviderModal
        provider={activeProvider}
        onClose={() => setActiveProvider(null)}
        t={t}
        currency={currency}
        onBookEscrow={onBookCeremonyEscrow}
      />

      <CreateServiceModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        t={t}
        mediaAssets={mediaAssets}
        onAddMediaAssets={onAddMediaAssets}
        onUpdateMediaAsset={onUpdateMediaAsset}
        onRemoveMediaAsset={onRemoveMediaAsset}
        onCreateProvider={onCreateProvider}
        onNotify={onNotify}
      />
    </section>
  );
}

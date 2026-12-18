import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Eye,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type {
  Currency,
  CustomFieldDefinition,
  Department,
  JudaicaCategory,
  JudaicaCustomSpec,
  JudaicaGroup,
  JudaicaMaterial,
  JudaicaTradition,
  Language,
  MarketItem,
  MediaAsset,
  ObservanceRegion,
  SeasonalTag,
  StoreSeasonalBanner,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { JUDAICA_TAXONOMY } from '../services/judaicaService';
import { ItemVisualFrame } from './ArtworkRenderer';
import { PersonalizationStudio } from './PersonalizationStudio';
import { SeasonalBanner } from './SeasonalBanner';
import { matchesTransliteratedQuery } from '../utils/searchUtils';
import { VoiceSearchButton } from './VoiceSearchButton';

interface JudaicaBoutiqueViewProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  items: MarketItem[];
  mediaAssets: MediaAsset[];
  storeSchemaFields?: CustomFieldDefinition[];
  seasonalBanners: StoreSeasonalBanner[];
  observanceRegion: ObservanceRegion;
  presetCategory?: string | null;
  onClearPresetCategory?: () => void;
  onAddToBag: (item: MarketItem, customSpec?: JudaicaCustomSpec) => void;
  onBuyNowEscrow: (item: MarketItem, customSpec?: JudaicaCustomSpec) => void;
  onOpenCart: () => void;
  onOpenStorefront: () => void;
  onBackToStam: () => void;
  onOpenCalendar: () => void;
  onInspectArVr: (item: MarketItem) => void;
  onCopyCoupon: (code: string) => void;
  onNavigateBanner: (targetDept: Department | 'campaigns', targetCategory?: string) => void;
}

export function JudaicaBoutiqueView({
  t,
  language,
  currency,
  items,
  mediaAssets,
  storeSchemaFields = [],
  seasonalBanners,
  observanceRegion,
  presetCategory,
  onClearPresetCategory,
  onAddToBag,
  onBuyNowEscrow,
  onOpenCart,
  onOpenStorefront,
  onBackToStam,
  onOpenCalendar,
  onInspectArVr,
  onCopyCoupon,
  onNavigateBanner,
}: JudaicaBoutiqueViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | JudaicaGroup>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | JudaicaCategory>('all');
  const [materialFilter, setMaterialFilter] = useState<'all' | JudaicaMaterial>('all');
  const [traditionFilter, setTraditionFilter] = useState<'all' | JudaicaTradition>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in_stock' | 'made_to_order'>('all');
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonalTag>('all');
  const [customizableOnly, setCustomizableOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [studioItem, setStudioItem] = useState<MarketItem | null>(null);

  useEffect(() => {
    if (!presetCategory) return;
    setGroupFilter('all');
    setCategoryFilter(presetCategory as JudaicaCategory);
    onClearPresetCategory?.();
  }, [presetCategory, onClearPresetCategory]);

  const judaicaItems = items.filter(
    (item) => item.department === 'judaica' && item.status !== 'draft'
  );

  const filtered = judaicaItems
    .filter((item) => {
      const meta = item.judaicaMeta;
      if (groupFilter !== 'all' && meta?.group !== groupFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (materialFilter !== 'all' && meta?.material !== materialFilter) return false;
      if (traditionFilter !== 'all' && meta?.tradition !== traditionFilter) return false;
      if (availabilityFilter === 'in_stock' && meta?.madeToOrder) return false;
      if (availabilityFilter === 'made_to_order' && !meta?.madeToOrder) return false;
      if (seasonFilter !== 'all' && meta?.seasonalTag !== seasonFilter) return false;
      if (customizableOnly && (!meta || meta.customizationAllowed === 'none')) return false;

      if (searchQuery.trim()) {
        return matchesTransliteratedQuery(searchQuery, [
          item.title,
          item.sku,
          item.seller,
          item.description,
          item.category,
          meta?.compatibleScrollSizeCm,
        ]);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'price_asc') return a.priceUSD - b.priceUSD;
      if (sortOrder === 'price_desc') return b.priceUSD - a.priceUSD;
      return 0;
    });

  const groups: { id: 'all' | JudaicaGroup; label: string }[] = [
    { id: 'all', label: t.groupAll },
    { id: 'torah_synagogue', label: t.groupTorahSynagogue },
    { id: 'cases_covers', label: t.groupCasesCovers },
    { id: 'shabbat_havdalah', label: t.groupShabbatHavdalah },
    { id: 'holidays', label: t.groupHolidays },
    { id: 'everyday_gifts', label: t.groupEverydayGifts },
  ];

  const availableSubcategories: JudaicaCategory[] =
    groupFilter === 'all'
      ? Object.values(JUDAICA_TAXONOMY).flat()
      : JUDAICA_TAXONOMY[groupFilter];

  function resetAllFilters() {
    setSearchQuery('');
    setGroupFilter('all');
    setCategoryFilter('all');
    setMaterialFilter('all');
    setTraditionFilter('all');
    setAvailabilityFilter('all');
    setSeasonFilter('all');
    setCustomizableOnly(false);
  }

  return (
    <section className="space-y-6">
      {/* Mobile Department Switcher */}
      <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 md:hidden">
        <button
          type="button"
          onClick={onBackToStam}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600"
        >
          {t.navMarketplace}
        </button>
        <button
          type="button"
          className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm"
        >
          {t.navJudaica}
        </button>
        <button
          type="button"
          onClick={onOpenCalendar}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600"
        >
          {t.navCalendar}
        </button>
      </div>

      {/* Seasonal Banner */}
      <SeasonalBanner
        t={t}
        banners={seasonalBanners}
        mediaAssets={mediaAssets}
        observanceRegion={observanceRegion}
        onNavigateTarget={onNavigateBanner}
        onCopyCoupon={onCopyCoupon}
      />

      {/* Boutique Obsidian & Champagne Hero */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              {t.judaicaHeroKicker} · {judaicaItems.length}
            </p>
            <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl">
              {t.judaicaHeroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">{t.judaicaHeroSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 shrink-0 self-start lg:self-auto"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{t.openBagBtn}</span>
          </button>
        </div>

        {/* 4 Quick Category Tiles */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(
            [
              ['torah_synagogue', t.groupTorahSynagogue],
              ['cases_covers', t.groupCasesCovers],
              ['shabbat_havdalah', t.groupShabbatHavdalah],
              ['holidays', t.groupHolidays],
            ] as const
          ).map(([grp, label]) => (
            <button
              key={grp}
              type="button"
              onClick={() => {
                setGroupFilter(grp);
                setCategoryFilter('all');
              }}
              className={`rounded-2xl border px-3.5 py-2.5 text-start text-xs font-semibold transition-colors ${
                groupFilter === grp
                  ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Group Switcher */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {groups.map((grp) => (
          <button
            key={grp.id}
            type="button"
            onClick={() => {
              setGroupFilter(grp.id);
              setCategoryFilter('all');
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              groupFilter === grp.id
                ? 'bg-slate-950 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {grp.label}
          </button>
        ))}
      </div>

      {/* Search & Facet Filter Toolbar */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 flex items-center">
            <Search className="pointer-events-none absolute start-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.transliteratedSearchHint}
              className="w-full rounded-xl border border-slate-200 py-2 ps-10 pe-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            <div className="absolute end-1.5">
              <VoiceSearchButton
                language={language}
                title={t.voiceSearchTitle}
                onResultText={setSearchQuery}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label={t.sortLabel}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              <option value="featured">{t.sortFeatured}</option>
              <option value="price_asc">{t.sortPriceAsc}</option>
              <option value="price_desc">{t.sortPriceDesc}</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFiltersMobile((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 sm:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t.filterMaterial}</span>
            </button>
          </div>
        </div>

        <div
          className={`grid-cols-2 gap-2.5 pt-2 sm:grid md:grid-cols-6 ${
            showFiltersMobile ? 'grid' : 'hidden sm:grid'
          }`}
        >
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | JudaicaCategory)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="all">{t.storeItemCategoryLabel}: {t.all}</option>
            {availableSubcategories.map((cat) => (
              <option key={cat} value={cat}>
                {t.judaicaCategories[cat]}
              </option>
            ))}
          </select>

          <select
            value={materialFilter}
            onChange={(e) => setMaterialFilter(e.target.value as 'all' | JudaicaMaterial)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="all">{t.filterMaterial}: {t.all}</option>
            {(Object.keys(t.judaicaMaterials) as JudaicaMaterial[]).map((mat) => (
              <option key={mat} value={mat}>
                {t.judaicaMaterials[mat]}
              </option>
            ))}
          </select>

          <select
            value={traditionFilter}
            onChange={(e) => setTraditionFilter(e.target.value as 'all' | JudaicaTradition)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="all">{t.filterTradition}: {t.all}</option>
            {(Object.keys(t.judaicaTraditions) as JudaicaTradition[]).map((tr) => (
              <option key={tr} value={tr}>
                {t.judaicaTraditions[tr]}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) =>
              setAvailabilityFilter(e.target.value as 'all' | 'in_stock' | 'made_to_order')
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="all">{t.filterAvailability}: {t.availAll}</option>
            <option value="in_stock">{t.availInStock}</option>
            <option value="made_to_order">{t.availMadeToOrder}</option>
          </select>

          <select
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value as 'all' | SeasonalTag)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800"
          >
            <option value="all">{t.filterSeason}: {t.all}</option>
            {(Object.keys(t.seasonalTags) as SeasonalTag[]).map((tag) => (
              <option key={tag} value={tag}>
                {t.seasonalTags[tag]}
              </option>
            ))}
          </select>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={customizableOnly}
              onChange={(e) => setCustomizableOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
            />
            <span className="truncate">{t.filterCustomizableOnly}</span>
          </label>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">{t.noResultsTitle}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const meta = item.judaicaMeta;
            const customAllowed = meta?.customizationAllowed || 'none';
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative">
                  <ItemVisualFrame item={item} mediaAssets={mediaAssets} className="h-48 w-full" />
                  <button
                    type="button"
                    onClick={() => onInspectArVr(item)}
                    className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-xl bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 backdrop-blur-md hover:bg-slate-950"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t.inspectBtn}</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-indigo-700">
                        {t.judaicaCategories[item.category as JudaicaCategory] || item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{meta?.madeToOrder ? t.madeToOrderBadge : t.inStockBadge}</span>
                      {meta?.seasonalTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 font-medium">
                            {t.seasonalTags[meta.seasonalTag]}
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-base font-semibold text-slate-950">{item.title}</h2>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <button
                        type="button"
                        onClick={onOpenStorefront}
                        className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-indigo-700 hover:underline"
                      >
                        <span>{item.seller}</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                      <span className="font-mono-code" dir="ltr">
                        {item.id}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      {meta ? t.judaicaMaterials[meta.material] : ''}
                      {meta?.hallmarkOrGrade ? ` · ${meta.hallmarkOrGrade}` : ''}
                    </p>

                    {meta?.compatibleScrollSizeCm && (
                      <p className="text-xs text-slate-500">
                        {t.compatibleScrollLabel}:{' '}
                        <span dir="ltr">{meta.compatibleScrollSizeCm}</span>
                      </p>
                    )}

                    {customAllowed !== 'none' && (
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          {customAllowed === 'embroidery'
                            ? t.embroideryAvailable
                            : t.engravingAvailable}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-lg font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(item.priceUSD, currency)}
                      </span>
                      <span className="text-xs text-slate-500">
                        {t.leadTimeLabel}: <span dir="ltr">{meta?.leadTimeLabel || '2–4d'}</span>
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setStudioItem(item)}
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {t.customizeDetailsBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToBag(item)}
                        className="flex-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        {t.addToBagBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PersonalizationStudio
        item={studioItem}
        onClose={() => setStudioItem(null)}
        t={t}
        language={language}
        currency={currency}
        mediaAssets={mediaAssets}
        storeSchemaFields={storeSchemaFields}
        onAddToBag={onAddToBag}
        onBuyNowEscrow={onBuyNowEscrow}
        onInspectArVr={onInspectArVr}
      />
    </section>
  );
}

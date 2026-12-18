import { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Eye,
  Microscope,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import type {
  Currency,
  CustomFieldDefinition,
  Department,
  InsuranceQuote,
  Language,
  MarketItem,
  MediaAsset,
  ObservanceRegion,
  StamCategory,
  StoreCoupon,
  StoreProfile,
  StoreSeasonalBanner,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { validateAndComputeCoupon } from '../services/storeService';
import { ItemVisualFrame, ResolvedAssetImage } from './ArtworkRenderer';
import { SeasonalBanner } from './SeasonalBanner';
import { InsuranceCalculator } from './InsuranceCalculator';
import { DynamicFieldRenderer } from './DynamicFieldRenderer';
import { matchesTransliteratedQuery } from '../utils/searchUtils';
import { VoiceSearchButton } from './VoiceSearchButton';

interface MarketplaceViewProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  items: MarketItem[];
  mediaAssets: MediaAsset[];
  storeSchemaFields?: CustomFieldDefinition[];
  coupons: StoreCoupon[];
  storeProfile: StoreProfile;
  seasonalBanners: StoreSeasonalBanner[];
  observanceRegion: ObservanceRegion;
  watchlistIds: string[];
  onToggleWatchlist: (itemId: string) => void;
  onBuyViaEscrow: (
    item: MarketItem,
    buyerName: string,
    discountUSD?: number,
    couponCode?: string,
    insuranceQuote?: InsuranceQuote
  ) => void;
  onVerifyInRegistry: (item: MarketItem) => void;
  onOpenJudaica: (presetCategory?: string) => void;
  onOpenCalendar: () => void;
  onOpenStorefront: () => void;
  onInspectArVr: (item: MarketItem) => void;
  onOpenOcrModal: () => void;
  onOpenManuscriptModal?: (item?: MarketItem) => void;
  onCopyCoupon: (code: string) => void;
  onNavigateBanner: (targetDept: Department | 'campaigns', targetCategory?: string) => void;
}

export function MarketplaceView({
  t,
  language,
  currency,
  items,
  mediaAssets,
  storeSchemaFields = [],
  coupons,
  storeProfile,
  seasonalBanners,
  observanceRegion,
  watchlistIds,
  onToggleWatchlist,
  onBuyViaEscrow,
  onVerifyInRegistry,
  onOpenJudaica,
  onOpenCalendar,
  onOpenStorefront,
  onInspectArVr,
  onOpenOcrModal,
  onOpenManuscriptModal,
  onCopyCoupon,
  onNavigateBanner,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | StamCategory>('All');
  const [detailItem, setDetailItem] = useState<MarketItem | null>(null);
  const [detailPhotoIdx, setDetailPhotoIdx] = useState(0);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCoupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [buyerName, setBuyerName] = useState('Davit M.');
  const [detailQuote, setDetailQuote] = useState<InsuranceQuote | undefined>(undefined);

  useEffect(() => {
    if (!detailItem) return;
    setDetailPhotoIdx(0);
    setCouponInput('');
    setAppliedCoupon(null);
    setCouponMsg(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailItem?.id]);

  const stamItems = items.filter((item) => item.department === 'stam' && item.status !== 'draft');

  const filteredItems = stamItems.filter((item) => {
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    return matchesTransliteratedQuery(searchQuery, [
      item.title,
      item.seller,
      item.id,
      item.hash,
      item.category,
      item.scriptStyle,
    ]);
  });

  const categories: { id: 'All' | StamCategory; label: string }[] = [
    { id: 'All', label: t.categoryAll },
    { id: 'Mezuzah', label: t.catMezuzah },
    { id: 'Tefillin', label: t.catTefillin },
    { id: 'Megillah', label: t.catMegillah },
    { id: 'SeferTorah', label: t.catSeferTorah },
    { id: 'Inspection', label: t.catInspection },
  ];

  const statusLabels = t.inventoryStatuses;

  function handleApplyModalCoupon() {
    if (!detailItem) return;
    const res = validateAndComputeCoupon(coupons, couponInput, detailItem.priceUSD);
    if (res.valid && res.coupon) {
      setAppliedCoupon(res.coupon);
      setCouponMsg(`${t.couponAppliedMsg}: -${formatMoneyFromUSD(res.discountUSD, currency)}`);
    } else if (res.errorType === 'min_order') {
      setAppliedCoupon(null);
      setCouponMsg(t.couponMinOrderMsg);
    } else {
      setAppliedCoupon(null);
      setCouponMsg(t.couponInvalidMsg);
    }
  }

  const detailAssets = detailItem
    ? mediaAssets.filter((a) => detailItem.mediaAssetIds.includes(a.id))
    : [];

  const detailDiscountUSD =
    detailItem && appliedCoupon
      ? validateAndComputeCoupon(coupons, appliedCoupon.code, detailItem.priceUSD).discountUSD
      : 0;

  return (
    <section className="space-y-6">
      {/* Mobile Department Switcher */}
      <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 md:hidden">
        <button
          type="button"
          className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm"
        >
          {t.navMarketplace}
        </button>
        <button
          type="button"
          onClick={() => onOpenJudaica()}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600"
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

      {/* Obsidian VIP Vault Banner */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              {t.stamHeroKicker} · {stamItems.length} {t.verifiedCatalogCount}
            </p>
            <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl">
              {t.stamHeroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">{t.stamHeroSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenJudaica()}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.stamHeroPrimaryCta}</span>
            </button>
            <button
              type="button"
              onClick={() => stamItems[0] && onVerifyInRegistry(stamItems[0])}
              className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              {t.stamHeroSecondaryCta}
            </button>
            <button
              type="button"
              onClick={onOpenOcrModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-400/20"
            >
              <ScanLine className="h-4 w-4" />
              <span>{t.registryOcrButton}</span>
            </button>
            {onOpenManuscriptModal && (
              <button
                type="button"
                onClick={() => onOpenManuscriptModal(stamItems[0])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300/40 bg-indigo-500/20 px-4 py-2.5 text-xs font-semibold text-indigo-100 transition-colors hover:bg-indigo-500/30"
              >
                <Microscope className="h-4 w-4" />
                <span>{t.msCheckBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md flex items-center">
          <Search className="pointer-events-none absolute start-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.transliteratedSearchHint}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 ps-10 pe-11 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <div className="absolute end-1.5">
            <VoiceSearchButton
              language={language}
              title={t.voiceSearchTitle}
              onResultText={setSearchQuery}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-950 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Catalog Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">{t.noResultsTitle}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
            }}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const isVip = item.priceUSD >= 1000;
            const saved = watchlistIds.includes(item.id);
            return (
              <article
                key={item.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  isVip ? 'border-amber-400/50' : 'border-slate-200'
                }`}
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
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(item.id)}
                    className={`absolute end-3 top-3 rounded-xl p-2 backdrop-blur-md transition-colors ${
                      saved
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-950/65 text-white hover:bg-slate-950'
                    }`}
                    aria-label={saved ? t.watchlistSaved : t.watchlistAdd}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-indigo-700">
                        {t.stamCategories[item.category as StamCategory] || item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.certifiedStamBadge}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{statusLabels[item.status]}</span>
                    </div>

                    <h2 className="text-base font-semibold text-slate-950">{item.title}</h2>

                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <button
                        type="button"
                        onClick={onOpenStorefront}
                        className="inline-flex items-center gap-1 font-medium text-slate-700 underline-offset-2 hover:text-indigo-700 hover:underline"
                      >
                        <span>{item.seller}</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onVerifyInRegistry(item)}
                        className="font-mono-code text-indigo-700 hover:underline"
                        dir="ltr"
                      >
                        {item.shortHash}
                      </button>
                    </div>

                    <p className="text-xs text-slate-500">
                      {item.scriptStyle} · {item.dimensions}
                    </p>

                    {/* Cross-sell hints for KV-101 & KV-103 */}
                    {item.id === 'KV-101' && (
                      <button
                        type="button"
                        onClick={() => onOpenJudaica('MezuzahCase')}
                        className="block text-start text-xs font-medium text-amber-700 hover:underline"
                      >
                        → {t.pairMezuzahCaseHint}
                      </button>
                    )}
                    {item.id === 'KV-103' && (
                      <button
                        type="button"
                        onClick={() => onOpenJudaica('MegillahCase')}
                        className="block text-start text-xs font-medium text-amber-700 hover:underline"
                      >
                        → {t.pairMegillahCaseHint}
                      </button>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-lg font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(item.priceUSD, currency)}
                      </span>
                      <span className="text-xs text-slate-500">{t.escrowProtectedLabel}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailItem(item)}
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {t.detailsBtn}
                      </button>
                      <button
                        type="button"
                        disabled={
                          item.stockQty <= 0 ||
                          item.status === 'reserved' ||
                          item.status === 'sold' ||
                          item.status === 'draft'
                        }
                        onClick={() => onBuyViaEscrow(item, buyerName)}
                        className="flex-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                      >
                        {item.stockQty <= 0 || item.status === 'reserved' || item.status === 'sold'
                          ? t.inventoryStatuses[item.status] || t.statusReserved
                          : t.buyViaEscrowBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Item Detail Modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setDetailItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <p className="font-mono-code text-xs text-slate-500" dir="ltr">
                  {detailItem.id} · {detailItem.shortHash}
                </p>
                <h2 className="text-lg font-semibold text-slate-950">{detailItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-12">
              <div className="space-y-3 md:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                  {detailAssets.length > 0 && detailAssets[detailPhotoIdx] ? (
                    <div className="h-56 w-full">
                      <ResolvedAssetImage
                        asset={detailAssets[detailPhotoIdx]}
                        alt={detailItem.title}
                      />
                    </div>
                  ) : (
                    <ItemVisualFrame
                      item={detailItem}
                      mediaAssets={mediaAssets}
                      className="h-56 w-full"
                    />
                  )}
                </div>
                {detailAssets.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {detailAssets.map((a, idx) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setDetailPhotoIdx(idx)}
                        className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 ${
                          idx === detailPhotoIdx ? 'border-indigo-600' : 'border-transparent'
                        }`}
                      >
                        <ResolvedAssetImage asset={a} alt={detailItem.title} />
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onInspectArVr(detailItem)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-2.5 text-xs font-semibold text-amber-300 hover:bg-slate-900"
                >
                  <Eye className="h-4 w-4" />
                  <span>{t.inspectBtn}</span>
                </button>
                {onOpenManuscriptModal && (
                  <button
                    type="button"
                    onClick={() => onOpenManuscriptModal(detailItem)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Microscope className="h-4 w-4" />
                    <span>{t.msCheckBtn}</span>
                  </button>
                )}
              </div>

              <div className="space-y-4 md:col-span-7">
                <p className="text-sm leading-relaxed text-slate-600">{detailItem.description}</p>

                <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  <div>
                    <dt className="text-slate-500">{t.scriptStyleLabel}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {detailItem.scriptStyle || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">{t.dimensionsLabel}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900" dir="ltr">
                      {detailItem.dimensions}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">{t.certifierLabel}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {detailItem.certifierName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">{t.inspectionDateLabel}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums" dir="ltr">
                      {detailItem.inspectionDate}
                    </dd>
                  </div>
                </dl>

                {storeSchemaFields.length > 0 && detailItem.customFieldValues && (
                  <DynamicFieldRenderer
                    t={t}
                    language={language}
                    currency={currency}
                    fields={storeSchemaFields}
                    values={detailItem.customFieldValues}
                    mode="display"
                    includePrivate={false}
                    mediaAssets={mediaAssets}
                  />
                )}

                {/* Promo Coupon & Buyer Name */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.promoCodeLabel}
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={t.promoCodePlaceholder}
                        className="w-full rounded-xl border border-slate-200 py-2 ps-9 pe-3 text-xs uppercase text-slate-900 focus:border-indigo-500 focus:outline-none"
                        dir="ltr"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyModalCoupon}
                      className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {t.applyCouponBtn}
                    </button>
                  </div>
                  {couponMsg && (
                    <p
                      className={`text-xs font-medium ${
                        appliedCoupon ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {couponMsg}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.buyerNameLabel}
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <InsuranceCalculator
                  t={t}
                  currency={currency}
                  declaredValueUSD={Math.max(10, detailItem.priceUSD - detailDiscountUSD)}
                  defaultRegion={storeProfile.defaultShippingRegion}
                  seedRef={detailItem.id}
                  compact
                  onQuoteChange={setDetailQuote}
                />

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <span className="text-xl font-bold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(
                        Math.max(0, detailItem.priceUSD - detailDiscountUSD),
                        currency
                      )}
                    </span>
                    {detailDiscountUSD > 0 && (
                      <span
                        className="ms-2 text-xs text-slate-400 line-through tabular-nums"
                        dir="ltr"
                      >
                        {formatMoneyFromUSD(detailItem.priceUSD, currency)}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = detailItem;
                        setDetailItem(null);
                        onVerifyInRegistry(target);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ShieldCheck className="h-4 w-4 text-indigo-600" />
                      <span>{t.verifyInRegistryBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={
                        detailItem.stockQty <= 0 ||
                        detailItem.status === 'reserved' ||
                        detailItem.status === 'sold' ||
                        detailItem.status === 'draft'
                      }
                      onClick={() => {
                        onBuyViaEscrow(
                          detailItem,
                          buyerName,
                          detailDiscountUSD,
                          appliedCoupon?.code,
                          detailQuote
                        );
                        setDetailItem(null);
                      }}
                      className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                    >
                      {detailItem.stockQty <= 0 ||
                      detailItem.status === 'reserved' ||
                      detailItem.status === 'sold'
                        ? t.inventoryStatuses[detailItem.status] || t.statusReserved
                        : t.buyViaEscrowBtn}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

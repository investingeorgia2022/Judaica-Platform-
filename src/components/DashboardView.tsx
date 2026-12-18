import { useState } from 'react';
import { Award, Bookmark, Lock, ScanLine, ShieldCheck, Sparkles } from 'lucide-react';
import { DEMO_BASELINE_METRICS } from '../data/seedData';
import type {
  ActiveTab,
  Currency,
  EscrowDeal,
  JudaicaCartItem,
  MarketItem,
  OcrVerificationResult,
  TorahCampaign,
  TorahDonorEntry,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { DedicationCertificateModal } from './DedicationCertificateModal';

interface DashboardViewProps {
  t: TranslationDict;
  currency: Currency;
  items: MarketItem[];
  deals: EscrowDeal[];
  cart: JudaicaCartItem[];
  watchlistIds: string[];
  ocrReports: OcrVerificationResult[];
  torahCampaigns: TorahCampaign[];
  onToggleWatchlist: (itemId: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onVerifyInRegistry: (item: MarketItem) => void;
  onOpenOcrModal: () => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function DashboardView({
  t,
  currency,
  items,
  deals,
  cart,
  watchlistIds,
  ocrReports,
  torahCampaigns,
  onToggleWatchlist,
  onNavigateTab,
  onVerifyInRegistry,
  onOpenOcrModal,
  onNotify,
}: DashboardViewProps) {
  const [torahCertPair, setTorahCertPair] = useState<{
    campaign: TorahCampaign;
    entry: TorahDonorEntry;
  } | null>(null);
  const completedDeals = deals.filter((d) => d.status === 'completed');
  const activeDeals = deals.filter(
    (d) => d.status === 'inEscrow' || d.status === 'shipped' || d.status === 'inspection'
  );
  const liveSpendUSD = completedDeals.reduce((acc, d) => acc + d.amountUSD, 0);
  const totalSpendUSD = DEMO_BASELINE_METRICS.buyerHistoricalSpendUSD + liveSpendUSD;

  const watchlistItems = items.filter((i) => watchlistIds.includes(i.id));
  const customSpecs = [
    ...cart
      .filter((c) => Boolean(c.customSpec))
      .map((c) => ({
        id: c.cartLineId,
        title: c.title,
        text: c.customSpec?.dedicationText || '',
        mode: c.customSpec?.mode || 'embroidery',
      })),
    ...deals.flatMap((d) =>
      (d.bundleItems || [])
        .filter((b) => Boolean(b.customSpec))
        .map((b, idx) => ({
          id: `${d.id}-${idx}`,
          title: b.title,
          text: b.customSpec?.dedicationText || '',
          mode: b.customSpec?.mode || 'embroidery',
        }))
    ),
  ];

  return (
    <section className="space-y-6">
      {/* Mobile Hub Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 md:hidden no-scrollbar">
        <button
          type="button"
          className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm whitespace-nowrap"
        >
          {t.hubBuyerTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('store')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubStoreTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('business')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubBusinessTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('maaser')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubMaaserTab}
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('bot')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubBotTab}
        </button>
      </div>

      {/* Header */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <p className="text-xs font-semibold text-amber-300">{t.baselineDemoHint}</p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">{t.buyerHubTitle}</h1>
        <p className="mt-1.5 text-sm text-slate-300">{t.buyerHubSubtitle}</p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.kpiTotalSpend}</p>
          <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(totalSpendUSD, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.kpiActiveEscrow}</p>
          <p className="mt-1 text-xl font-bold text-indigo-700 tabular-nums" dir="ltr">
            {activeDeals.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.kpiCompletedDeals}</p>
          <p className="mt-1 text-xl font-bold text-emerald-700 tabular-nums" dir="ltr">
            {completedDeals.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.kpiTrustScore}</p>
          <p className="mt-1 text-xl font-bold text-amber-600 tabular-nums" dir="ltr">
            {DEMO_BASELINE_METRICS.trustScorePercent}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
              <Lock className="h-4 w-4 text-indigo-600" />
              <span>{t.buyerOrdersSection}</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('escrow')}
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              {t.navEscrow}
            </button>
          </div>
          <div className="space-y-2.5">
            {deals.map((deal) => (
              <button
                key={deal.id}
                type="button"
                onClick={() => onNavigateTab('escrow')}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-start hover:bg-slate-100"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{deal.itemTitle}</p>
                  <p className="text-xs text-slate-500">
                    <span className="font-mono-code" dir="ltr">
                      {deal.id}
                    </span>{' '}
                    · {t.escrowStatuses[deal.status]}
                  </p>
                </div>
                <span className="font-semibold text-slate-950 tabular-nums shrink-0" dir="ltr">
                  {formatMoneyFromUSD(deal.amountUSD, currency)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Watchlist */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
            <Bookmark className="h-4 w-4 text-amber-600" />
            <span>{t.buyerWatchlistSection}</span>
          </h2>
          {watchlistItems.length === 0 ? (
            <p className="text-sm text-slate-500">{t.noResultsTitle}</p>
          ) : (
            <div className="space-y-2.5">
              {watchlistItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500 tabular-nums" dir="ltr">
                      {item.id} · {formatMoneyFromUSD(item.priceUSD, currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(item.id)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    {t.cartRemoveItem}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Custom Specs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span>{t.buyerCustomSpecsSection}</span>
          </h2>
          {customSpecs.length === 0 ? (
            <p className="text-sm text-slate-500">{t.cartEmptyHint}</p>
          ) : (
            <div className="space-y-2">
              {customSpecs.map((spec) => (
                <div
                  key={spec.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <p className="font-semibold text-slate-900">{spec.title}</p>
                  <p className="mt-0.5 text-slate-600">
                    {spec.mode === 'embroidery' ? t.studioEmbroideryMode : t.studioEngravingMode}
                    {spec.text ? `: "${spec.text}"` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certificates Vault & OCR Verification History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
              <Award className="h-4 w-4 text-amber-600" />
              <span>{t.buyerCertificatesSection}</span>
            </h2>
            <button
              type="button"
              onClick={onOpenOcrModal}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <ScanLine className="h-3.5 w-3.5" />
              <span>{t.registryOcrButton}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    {item.certificateKind === 'stam_kashrut'
                      ? t.certifiedStamBadge
                      : t.certifiedJudaicaBadge}{' '}
                    · <span className="font-mono-code" dir="ltr">{item.shortHash}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onVerifyInRegistry(item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 shrink-0"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                  <span>{t.verifyInRegistryBtn}</span>
                </button>
              </div>
            ))}
          </div>

          {torahCampaigns.some((c) => c.donorWall.length > 0) && (
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">{t.torahCertModalTitle}</p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('campaigns')}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  {t.navTorahCampaigns}
                </button>
              </div>
              {torahCampaigns
                .flatMap((campaign) =>
                  campaign.donorWall.map((entry) => ({ campaign, entry }))
                )
                .slice(0, 3)
                .map(({ campaign, entry }) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono-code font-bold text-slate-900" dir="ltr">
                        {entry.certificateId}
                      </span>{' '}
                      · <span className="text-slate-700">{entry.honoreeName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTorahCertPair({ campaign, entry })}
                      className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-slate-800 shrink-0"
                    >
                      {t.registryViewCertBtn}
                    </button>
                  </div>
                ))}
            </div>
          )}

          {ocrReports.length > 0 && (
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <p className="text-xs font-semibold text-slate-700">{t.ocrHistoryTitle}</p>
              {ocrReports.slice(0, 3).map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-mono-code font-semibold text-slate-800" dir="ltr">
                    {rep.extractedCertId} · {rep.registryMatch}
                  </span>
                  <span className="font-mono-code text-indigo-700 tabular-nums" dir="ltr">
                    {rep.confidenceScore.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {torahCertPair && (
        <DedicationCertificateModal
          t={t}
          currency={currency}
          campaign={torahCertPair.campaign}
          entry={torahCertPair.entry}
          onClose={() => setTorahCertPair(null)}
          onNotify={onNotify}
        />
      )}
    </section>
  );
}

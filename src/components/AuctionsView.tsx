import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Clock,
  Gavel,
  HeartHandshake,
  Lock,
  MessageSquarePlus,
  Split,
  TrendingUp,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  ActiveTab,
  Currency,
  EscrowDeal,
  Language,
  OfferMessage,
  SoldCompPoint,
  VipAuctionLot,
} from '../types';
import {
  computeSplitPayoutBreakdown,
  createEscrowFromAcceptedAuction,
} from '../services/auctionService';
import { formatMoneyFromUSD } from '../utils/currency';
import { matchesTransliteratedQuery } from '../utils/searchUtils';
import { VoiceSearchButton } from './VoiceSearchButton';

interface AuctionsViewProps {
  t: TranslationDict;
  currency: Currency;
  language: Language;
  lots: VipAuctionLot[];
  soldComps: SoldCompPoint[];
  platformFeePercent: number;
  onUpdateLot: (lot: VipAuctionLot) => void;
  onAcceptAuctionToEscrow: (deal: EscrowDeal, lotId: string, agreedAmountUSD: number) => void;
  onRouteAutoMaaser: (amountUSD: number, sourceLabel: string) => Promise<void> | void;
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function AuctionsView({
  t,
  currency,
  language,
  lots,
  soldComps,
  platformFeePercent,
  onUpdateLot,
  onAcceptAuctionToEscrow,
  onRouteAutoMaaser,
  onNavigateTab,
  onNotify,
}: AuctionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'accepted_escrow'>('all');
  const [bidInputs, setBidInputs] = useState<Record<string, string>>({});
  const [bidderName, setBidderName] = useState('Davit M.');
  const [offerAmounts, setOfferAmounts] = useState<Record<string, string>>({});
  const [offerNotes, setOfferNotes] = useState<Record<string, string>>({});
  const [compCategoryFilter, setCompCategoryFilter] = useState<string>('all');

  // Split Payouts & Consignment Simulator
  const [grossSaleUSD, setGrossSaleUSD] = useState('2790');
  const [magiahFeeUSD, setMagiahFeeUSD] = useState('140');
  const [consignmentPct, setConsignmentPct] = useState('15');
  const [simPlatformPct, setSimPlatformPct] = useState(String(platformFeePercent || 4));
  const [includeAutoMaaser10, setIncludeAutoMaaser10] = useState(true);
  const [maaserRoutedBusy, setMaaserRoutedBusy] = useState(false);

  const filteredLots = useMemo(() => {
    return lots.filter((lot) => {
      if (statusFilter !== 'all' && lot.status !== statusFilter) return false;
      return matchesTransliteratedQuery(searchQuery, [
        lot.id,
        lot.itemId,
        lot.title,
        lot.category,
        lot.sellerName,
      ]);
    });
  }, [lots, searchQuery, statusFilter]);

  const filteredComps = useMemo(() => {
    if (compCategoryFilter === 'all') return soldComps;
    return soldComps.filter((c) => c.category === compCategoryFilter);
  }, [soldComps, compCategoryFilter]);

  const maxCompValue = useMemo(
    () => Math.max(1000, ...filteredComps.map((c) => c.maxUSD)),
    [filteredComps]
  );

  const payoutBreakdown = useMemo(
    () =>
      computeSplitPayoutBreakdown({
        grossSaleUSD: Number(grossSaleUSD) || 0,
        magiahFeeUSD: Number(magiahFeeUSD) || 0,
        consignmentPercent: Number(consignmentPct) || 0,
        platformFeePercent: Number(simPlatformPct) || 0,
        includeAutoMaaser10,
      }),
    [grossSaleUSD, magiahFeeUSD, consignmentPct, simPlatformPct, includeAutoMaaser10]
  );

  const formatCountdown = (iso: string) => {
    const diffMs = new Date(iso).getTime() - Date.now();
    if (diffMs <= 0) return 'Closing / Ready';
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hrs = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    return `${days}d ${hrs}h`;
  };

  const handlePlaceBid = (lot: VipAuctionLot) => {
    if (lot.status !== 'live') return;
    const minRequired = lot.currentTopBidUSD + lot.minIncrementUSD;
    const entered = Number(bidInputs[lot.id] || minRequired);
    if (!Number.isFinite(entered) || entered < minRequired) {
      onNotify(`Minimum next bid is $${minRequired} USD.`, 'warning');
      return;
    }
    const updated: VipAuctionLot = {
      ...lot,
      currentTopBidUSD: entered,
      bidCount: lot.bidCount + 1,
      topBidderName:
        lot.mode === 'sealed_bid'
          ? `Sealed VIP (${bidderName.trim() || 'Bidder'})`
          : bidderName.trim() || 'VIP Bidder',
    };
    onUpdateLot(updated);
    setBidInputs((prev) => ({ ...prev, [lot.id]: '' }));
    onNotify(`Bid placed on ${lot.id}: $${entered} USD`, 'success');
  };

  const handleSendOffer = (lot: VipAuctionLot, role: 'buyer' | 'seller') => {
    if (lot.status !== 'live') return;
    const amount = Number(offerAmounts[lot.id] || lot.currentTopBidUSD);
    if (!Number.isFinite(amount) || amount <= 0) {
      onNotify('Enter a valid offer amount in USD.', 'warning');
      return;
    }
    const newOffer: OfferMessage = {
      id: `off-${Date.now().toString().slice(-5)}`,
      actor: role === 'buyer' ? bidderName.trim() || 'Davit M.' : lot.sellerName,
      role,
      amountUSD: amount,
      note:
        offerNotes[lot.id]?.trim() ||
        (role === 'buyer'
          ? 'Buyer proposal requesting insured vault delivery.'
          : 'Seller counter-offer with Magiah certification included.'),
      status: role === 'buyer' ? 'pending' : 'countered',
      timestamp: new Date().toISOString(),
    };
    onUpdateLot({
      ...lot,
      offers: [...lot.offers, newOffer],
    });
    setOfferNotes((prev) => ({ ...prev, [lot.id]: '' }));
    onNotify(`Offer message added on ${lot.id} ($${amount} USD).`, 'info');
  };

  const handleAcceptToEscrow = (
    lot: VipAuctionLot,
    agreedAmountUSD: number,
    acceptedOfferId?: string
  ) => {
    if (lot.status !== 'live') return;
    const deal = createEscrowFromAcceptedAuction({
      lot,
      agreedAmountUSD,
      buyerName: bidderName,
      currency,
    });
    const nextOffers = lot.offers.map((o) =>
      o.id === acceptedOfferId ? { ...o, status: 'accepted' as const } : o
    );
    onUpdateLot({
      ...lot,
      status: 'accepted_escrow',
      escrowDealId: deal.id,
      currentTopBidUSD: agreedAmountUSD,
      offers: nextOffers,
    });
    onAcceptAuctionToEscrow(deal, lot.id, agreedAmountUSD);
    onNotify(`Escrow deal ${deal.id} created from ${lot.id}!`, 'success');
  };

  const handleRouteMaaserClick = async () => {
    if (payoutBreakdown.autoMaaser10USD <= 0 || maaserRoutedBusy) return;
    setMaaserRoutedBusy(true);
    try {
      await onRouteAutoMaaser(
        payoutBreakdown.autoMaaser10USD,
        `Auction Split Simulator ($${payoutBreakdown.grossSaleUSD} gross)`
      );
      onNotify(
        `Routed ${formatMoneyFromUSD(payoutBreakdown.autoMaaser10USD, currency, {
          showDecimals: true,
        })} to Module Q Maaser Ledger.`,
        'success'
      );
    } finally {
      setMaaserRoutedBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
              <Gavel className="h-5 w-5" />
            </span>
            <h1 className="font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t.aucTitle}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">{t.aucSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.transliteratedSearchHint}
              className="w-60 rounded-xl border border-slate-200 bg-slate-50 py-2 pe-10 ps-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <div className="absolute end-1.5">
              <VoiceSearchButton
                language={language}
                title={t.voiceSearchTitle}
                onResultText={setSearchQuery}
              />
            </div>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'live' | 'accepted_escrow')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">All Lots</option>
            <option value="live">Live Bidding</option>
            <option value="accepted_escrow">Locked in Escrow</option>
          </select>
        </div>
      </div>

      {/* Bidder Identity Quick Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs">
        <span className="font-medium text-indigo-950">
          Active VIP Bidder / Buyer Handle (used when placing bids, offers, or auto-creating ESC deals):
        </span>
        <input
          type="text"
          value={bidderName}
          onChange={(e) => setBidderName(e.target.value)}
          className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* 1. VIP Auction Lots & Make-an-Offer Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filteredLots.map((lot) => {
          const nextMinBid = lot.currentTopBidUSD + lot.minIncrementUSD;
          return (
            <article
              key={lot.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-950 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400" dir="ltr">
                      {lot.id}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {lot.mode === 'sealed_bid' ? (
                        <>
                          <Lock className="h-3 w-3" />
                          <span>Sealed-Bid VIP</span>
                        </>
                      ) : (
                        <>
                          <Award className="h-3 w-3" />
                          <span>Open Auction</span>
                        </>
                      )}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    <span>{formatCountdown(lot.endsAtISO)}</span>
                  </span>
                </div>

                <h2 className="mt-3 font-display text-lg font-bold text-slate-950">{lot.title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Item {lot.itemId} · Seller: {lot.sellerName} · {lot.bidCount} bids
                </p>

                {/* Price Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-500">{t.aucCurrentTopLabel}</div>
                    <div className="text-sm font-bold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(lot.currentTopBidUSD, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">{t.aucMinIncLabel}</div>
                    <div className="font-semibold text-slate-800 tabular-nums" dir="ltr">
                      +{formatMoneyFromUSD(lot.minIncrementUSD, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">{t.aucBuyNowLabel}</div>
                    <div className="font-semibold text-emerald-700 tabular-nums" dir="ltr">
                      {lot.buyNowUSD ? formatMoneyFromUSD(lot.buyNowUSD, currency) : '—'}
                    </div>
                  </div>
                </div>

                {/* Offer / Counter-Offer Thread */}
                <div className="mt-4 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Negotiated Offer Thread ({lot.offers.length})
                  </div>
                  {lot.offers.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-2.5 text-xs text-slate-500">
                      No direct offers yet. Submit a buyer offer or seller counter-proposal below.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {lot.offers.map((offer) => (
                        <div
                          key={offer.id}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                            offer.role === 'seller'
                              ? 'border-amber-200 bg-amber-50/70'
                              : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-slate-900">
                              {offer.actor} ({offer.role}) —{' '}
                              <span className="tabular-nums text-indigo-700">
                                {formatMoneyFromUSD(offer.amountUSD, currency)}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600">{offer.note}</p>
                          </div>
                          {lot.status === 'live' && (
                            <button
                              type="button"
                              onClick={() => handleAcceptToEscrow(lot, offer.amountUSD, offer.id)}
                              className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                            >
                              Accept → Escrow
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                {lot.status === 'accepted_escrow' ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                    <span>
                      Accepted & locked into Escrow Vault: <strong>{lot.escrowDealId}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('escrow')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                    >
                      <span>{t.aucOpenEscrowBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Place Bid + Buy Now */}
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={nextMinBid}
                        value={bidInputs[lot.id] ?? ''}
                        onChange={(e) =>
                          setBidInputs((prev) => ({ ...prev, [lot.id]: e.target.value }))
                        }
                        placeholder={`Min $${nextMinBid}`}
                        className="w-32 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold tabular-nums focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handlePlaceBid(lot)}
                        className="rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {t.aucPlaceBidBtn}
                      </button>
                      {lot.buyNowUSD && (
                        <button
                          type="button"
                          onClick={() => handleAcceptToEscrow(lot, lot.buyNowUSD!)}
                          className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                        >
                          Buy Now ({formatMoneyFromUSD(lot.buyNowUSD, currency)})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleAcceptToEscrow(lot, lot.currentTopBidUSD)}
                        className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                      >
                        Hammer Close → Escrow
                      </button>
                    </div>

                    {/* Make an Offer / Counter */}
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <input
                        type="number"
                        min={1}
                        value={offerAmounts[lot.id] ?? ''}
                        onChange={(e) =>
                          setOfferAmounts((prev) => ({ ...prev, [lot.id]: e.target.value }))
                        }
                        placeholder="Offer USD"
                        className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                      />
                      <input
                        type="text"
                        value={offerNotes[lot.id] ?? ''}
                        onChange={(e) =>
                          setOfferNotes((prev) => ({ ...prev, [lot.id]: e.target.value }))
                        }
                        placeholder="Offer conditions / courier note..."
                        className="min-w-[140px] flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendOffer(lot, 'buyer')}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        <span>{t.aucMakeOfferBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendOffer(lot, 'seller')}
                        className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        Seller Counter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* 2. Sold Comps Index (Inline SVG Range Chart) & 3. Split Payouts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sold Comps */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-950">
                Sold Market Comps Index
              </h2>
            </div>
            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-900">
              Illustrative Demo Comps
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">{t.aucCompsDisclaimer}</p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {['all', 'Mezuzah', 'Tefillin', 'Megillah', 'TorahMantle', 'MegillahCase'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCompCategoryFilter(cat)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    compCategoryFilter === cat
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'all' ? t.all : cat}
                </button>
              )
            )}
          </div>

          <div className="mt-4 space-y-4">
            {filteredComps.map((comp) => {
              const leftPct = (comp.minUSD / maxCompValue) * 100;
              const widthPct = Math.max(4, ((comp.maxUSD - comp.minUSD) / maxCompValue) * 100);
              const medianPct = (comp.medianUSD / maxCompValue) * 100;

              return (
                <div key={comp.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{comp.label}</span>
                      <span className="ms-2 text-[11px] text-slate-500">
                        {comp.scriptOrMaterial} · {comp.sampleCount} comps
                      </span>
                    </div>
                    <div className="font-mono text-[11px] font-semibold text-indigo-800 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(comp.minUSD, currency)} –{' '}
                      <strong>{formatMoneyFromUSD(comp.medianUSD, currency)}</strong> –{' '}
                      {formatMoneyFromUSD(comp.maxUSD, currency)}
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 400 22"
                    className="mt-2 h-5 w-full overflow-visible"
                    role="img"
                    aria-label={comp.label}
                  >
                    <rect x="0" y="8" width="400" height="6" rx="3" fill="#e2e8f0" />
                    <rect
                      x={(leftPct / 100) * 400}
                      y="7"
                      width={(widthPct / 100) * 400}
                      height="8"
                      rx="4"
                      fill="#6366f1"
                    />
                    <circle
                      cx={(medianPct / 100) * 400}
                      cy="11"
                      r="5.5"
                      fill="#f59e0b"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              );
            })}
          </div>
        </div>

        {/* Multi-Party Split Payouts & Consignment Simulator */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
          <div className="flex items-center gap-2">
            <Split className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-slate-950">{t.aucSplitTitle}</h2>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="mb-1 block font-semibold text-slate-600">Gross Sale (USD)</label>
              <input
                type="number"
                min={0}
                value={grossSaleUSD}
                onChange={(e) => setGrossSaleUSD(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">
                Independent Magiah Fee (USD)
              </label>
              <input
                type="number"
                min={0}
                value={magiahFeeUSD}
                onChange={(e) => setMagiahFeeUSD(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">
                Consignment Gallery Share (%)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={consignmentPct}
                onChange={(e) => setConsignmentPct(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-600">Platform Fee (%)</label>
              <input
                type="number"
                min={0}
                max={25}
                value={simPlatformPct}
                onChange={(e) => setSimPlatformPct(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold tabular-nums"
              />
            </div>
          </div>

          <label className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-medium text-emerald-950">
            <input
              type="checkbox"
              checked={includeAutoMaaser10}
              onChange={(e) => setIncludeAutoMaaser10(e.target.checked)}
              className="rounded border-emerald-400"
            />
            <span>{t.aucAutoMaaserLabel}</span>
          </label>

          {/* Breakdown Card */}
          <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Platform Fee ({simPlatformPct}%)</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatMoneyFromUSD(payoutBreakdown.platformFeeUSD, currency, {
                  showDecimals: true,
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Consignment Partner ({consignmentPct}%)</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatMoneyFromUSD(payoutBreakdown.consignmentUSD, currency, {
                  showDecimals: true,
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Independent Magiah Fee</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatMoneyFromUSD(payoutBreakdown.magiahFeeUSD, currency, {
                  showDecimals: true,
                })}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="font-bold text-slate-900">Sofer / Maker Payout</span>
              <span className="font-bold text-indigo-700 tabular-nums">
                {formatMoneyFromUSD(payoutBreakdown.soferMakerPayoutUSD, currency, {
                  showDecimals: true,
                })}
              </span>
            </div>
            {includeAutoMaaser10 && (
              <div className="flex justify-between text-emerald-800">
                <span className="font-semibold">Auto-Maaser 10% Allocation</span>
                <span className="font-bold tabular-nums">
                  {formatMoneyFromUSD(payoutBreakdown.autoMaaser10USD, currency, {
                    showDecimals: true,
                  })}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm">
              <span className="font-bold text-slate-950">Net Retained by Seller</span>
              <span className="font-bold text-slate-950 tabular-nums">
                {formatMoneyFromUSD(payoutBreakdown.netAfterMaaserUSD, currency, {
                  showDecimals: true,
                })}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!includeAutoMaaser10 || payoutBreakdown.autoMaaser10USD <= 0 || maaserRoutedBusy}
              onClick={handleRouteMaaserClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              <HeartHandshake className="h-4 w-4" />
              <span>{t.aucSyncMaaserBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('maaser')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>View Maaser Ledger</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

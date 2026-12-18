import { useCallback, useEffect, useState } from 'react';
import type {
  ActiveTab,
  BusinessRole,
  BusinessTransaction,
  CharityAppeal,
  CharityDonationEntry,
  Currency,
  CustomProofStatus,
  CustomRoleSchema,
  Department,
  DisputeCase,
  EscrowDeal,
  HolidayKey,
  InsuranceQuote,
  JudaicaCustomSpec,
  Language,
  MaaserRecipient,
  MaaserTransfer,
  MarketItem,
  MarketingCampaign,
  MediaAsset,
  ObservanceRegion,
  OcrVerificationResult,
  ResellerInventoryLot,
  StoreCoupon,
  StoreProfile,
  StoreSeasonalBanner,
  ToastMessage,
  TorahCampaign,
  TorahDonorEntry,
  TorahEventProvider,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import { fetchLiveRates } from './utils/currency';
import { buildCartLineItem } from './services/judaicaService';
import {
  advanceCustomProofStatus,
  createEscrowDealFromCart,
  createEscrowDealFromItem,
  transitionEscrowDealStatus,
} from './services/escrowService';
import { computeCombinedNetProfitAllRoles } from './services/businessAnalyticsService';
import { computeMaaserBalance, createMaaserTransferRecord } from './services/maaserService';
import {
  advanceTorahCampaignStage,
  confirmTorahDonorAllocation,
} from './services/torahCampaignService';
import { createEscrowBookingForCeremony } from './services/torahEventService';
import { getActiveFieldsForRole } from './services/schemaBuilderService';
import {
  loadAppState,
  resetAllDemoData,
  saveAppState,
  type PersistedAppState,
} from './services/storageService';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { MarketplaceView } from './components/MarketplaceView';
import { JudaicaBoutiqueView } from './components/JudaicaBoutiqueView';
import { HolidayCalendarView } from './components/HolidayCalendarView';
import { SeferTorahCampaignView } from './components/SeferTorahCampaignView';
import { BusinessManagementView } from './components/BusinessManagementView';
import { MaaserView } from './components/MaaserView';
import { CharityAppealsView } from './components/CharityAppealsView';
import { TorahEventsView } from './components/TorahEventsView';
import { EscrowView } from './components/EscrowView';
import { RegistryView } from './components/RegistryView';
import { DashboardView } from './components/DashboardView';
import { StoreDashboardView } from './components/StoreDashboardView';
import { MarketingBotView } from './components/MarketingBotView';
import { JudaicaCartDrawer } from './components/JudaicaCartDrawer';
import { PublicStorefrontModal } from './components/PublicStorefrontModal';
import { DemoInfoModal } from './components/DemoInfoModal';
import { CertificateOcrModal } from './components/CertificateOcrModal';
import { InspectionViewerModal } from './components/InspectionViewerModal';
import { DisputeProtocolModal } from './components/DisputeProtocolModal';
import { SchemaBuilderModal } from './components/SchemaBuilderModal';
import { ToastStack } from './components/Toast';

export default function App() {
  const [state, setState] = useState<PersistedAppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('marketplace');
  const [cartOpen, setCartOpen] = useState(false);
  const [storefrontOpen, setStorefrontOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [schemaBuilderOpen, setSchemaBuilderOpen] = useState(false);
  const [schemaBuilderRole, setSchemaBuilderRole] = useState<BusinessRole>('store');
  const [inspectionItem, setInspectionItem] = useState<MarketItem | null>(null);
  const [disputeTargetDealId, setDisputeTargetDealId] = useState<string | null>(null);
  const [registryQuery, setRegistryQuery] = useState<string>('KV-101');
  const [judaicaPresetCategory, setJudaicaPresetCategory] = useState<string | null>(null);
  const [botPresetItemId, setBotPresetItemId] = useState<string | null>(null);
  const [botPresetHolidayKey, setBotPresetHolidayKey] = useState<HolidayKey | null>(null);
  const [botPresetTorahCampaignId, setBotPresetTorahCampaignId] = useState<string | null>(null);
  const [ocrPrefillDraft, setOcrPrefillDraft] = useState<OcrVerificationResult | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const t = TRANSLATIONS[state.language];

  // Sync <html lang dir> cleanly for Georgian (LTR), English (LTR), Hebrew (RTL)
  useEffect(() => {
    const dir = state.language === 'he' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.language;
    document.documentElement.dir = dir;
  }, [state.language]);

  // Persist structured app state to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Non-blocking FX live adapter check (falls back safely to 1 / 3.65 / 2.75)
  useEffect(() => {
    void fetchLiveRates();
  }, []);

  const notify = useCallback(
    (message: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  function handleChangeLanguage(language: Language) {
    setState((prev) => ({ ...prev, language }));
  }

  function handleChangeCurrency(currency: Currency) {
    setState((prev) => ({ ...prev, currency }));
  }

  function handleChangeObservanceRegion(observanceRegion: ObservanceRegion) {
    setState((prev) => ({ ...prev, observanceRegion }));
  }

  function handleCopyCoupon(code: string) {
    navigator.clipboard?.writeText(code);
    notify(`${t.toastCopied}: ${code}`, 'success');
  }

  function handleNavigateBanner(targetDept: Department | 'campaigns', targetCategory?: string) {
    if (targetDept === 'campaigns') {
      setActiveTab('campaigns');
    } else if (targetDept === 'judaica') {
      if (targetCategory) setJudaicaPresetCategory(targetCategory);
      setActiveTab('judaica');
    } else {
      setActiveTab('marketplace');
    }
  }

  function handleToggleWatchlist(itemId: string) {
    setState((prev) => {
      const exists = prev.watchlistIds.includes(itemId);
      return {
        ...prev,
        watchlistIds: exists
          ? prev.watchlistIds.filter((id) => id !== itemId)
          : [...prev.watchlistIds, itemId],
      };
    });
  }

  function handleBuyViaEscrow(
    item: MarketItem,
    buyerName: string,
    discountUSD = 0,
    couponCode?: string,
    customSpec?: JudaicaCustomSpec,
    insuranceQuote?: InsuranceQuote
  ) {
    const deal = createEscrowDealFromItem({
      item,
      buyerName,
      currency: state.currency,
      discountUSD,
      couponCode,
      insuranceQuote,
      customBundleItem: customSpec
        ? {
            itemId: item.id,
            title: item.title,
            qty: 1,
            unitPriceUSD: item.priceUSD,
            customSpec,
          }
        : undefined,
    });

    setState((prev) => ({
      ...prev,
      deals: [deal, ...prev.deals],
      items: prev.items.map((i) =>
        i.id === item.id && i.stockQty > 0
          ? {
              ...i,
              stockQty: i.stockQty - 1,
              status: i.stockQty - 1 === 0 ? 'reserved' : i.status,
            }
          : i
      ),
      coupons: couponCode
        ? prev.coupons.map((c) =>
            c.code.toUpperCase() === couponCode.toUpperCase()
              ? { ...c, usedCount: c.usedCount + 1 }
              : c
          )
        : prev.coupons,
    }));

    notify(`${t.toastEscrowCreated}: ${deal.id}`, 'success');
    setActiveTab('escrow');
  }

  function handleAddToBag(item: MarketItem, customSpec?: JudaicaCustomSpec) {
    const newLine = buildCartLineItem(item, 1, customSpec);
    setState((prev) => {
      if (!customSpec) {
        const existing = prev.cart.find((c) => c.itemId === item.id && !c.customSpec);
        if (existing) {
          return {
            ...prev,
            cart: prev.cart.map((c) =>
              c.cartLineId === existing.cartLineId
                ? {
                    ...c,
                    quantity: c.quantity + 1,
                    lineTotalUSD: (c.quantity + 1) * c.unitPriceUSD,
                  }
                : c
            ),
          };
        }
      }
      return {
        ...prev,
        cart: [...prev.cart, newLine],
      };
    });
    notify(`${t.toastAddedToBag}: ${item.title}`, 'success');
  }

  function handleUpdateCartQty(cartLineId: string, delta: number) {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((line) => {
          if (line.cartLineId !== cartLineId) return line;
          const nextQty = line.quantity + delta;
          if (nextQty <= 0) return null;
          const perUnit = line.unitPriceUSD + (line.customSpec?.additionalFeeUSD || 0);
          return {
            ...line,
            quantity: nextQty,
            lineTotalUSD: perUnit * nextQty,
          };
        })
        .filter((line): line is NonNullable<typeof line> => Boolean(line)),
    }));
  }

  function handleRemoveCartLine(cartLineId: string) {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((line) => line.cartLineId !== cartLineId),
    }));
  }

  function handleCheckoutCartEscrow(params: {
    buyerName: string;
    couponCode?: string;
    discountUSD: number;
    insuranceQuote?: InsuranceQuote;
  }) {
    if (state.cart.length === 0) return;
    const subtotalUSD = state.cart.reduce((a, b) => a + b.lineTotalUSD, 0);
    const deal = createEscrowDealFromCart({
      cartItems: state.cart,
      buyerName: params.buyerName,
      currency: state.currency,
      subtotalUSD,
      discountUSD: params.discountUSD,
      couponCode: params.couponCode,
      insuranceQuote: params.insuranceQuote,
    });

    setState((prev) => ({
      ...prev,
      deals: [deal, ...prev.deals],
      cart: [],
      coupons: params.couponCode
        ? prev.coupons.map((c) =>
            c.code.toUpperCase() === params.couponCode!.toUpperCase()
              ? { ...c, usedCount: c.usedCount + 1 }
              : c
          )
        : prev.coupons,
    }));

    notify(`${t.toastEscrowCreated}: ${deal.id}`, 'success');
    setActiveTab('escrow');
  }

  function handleApproveProof(dealId: string) {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId ? advanceCustomProofStatus(d, 'proof_approved', 'Buyer') : d
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  function handleAdvanceProof(dealId: string, nextProof: CustomProofStatus) {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId ? advanceCustomProofStatus(d, nextProof, prev.storeProfile.name) : d
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  function handleMarkShipped(dealId: string, trackingCode: string, insuranceQuote?: InsuranceQuote) {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? transitionEscrowDealStatus(
              d,
              'shipped',
              prev.storeProfile.name,
              `Marked shipped with tracking ${trackingCode}${
                insuranceQuote ? ` (${insuranceQuote.policyNumber})` : ''
              }`,
              { trackingCode, insuranceQuote }
            )
          : d
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  function handleConfirmDelivery(dealId: string) {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? transitionEscrowDealStatus(
              d,
              'inspection',
              d.buyerName,
              'Delivery confirmed; buyer inspection window opened.'
            )
          : d
      ),
    }));
    notify(t.toastSaved, 'info');
  }

  function handleReleaseFunds(dealId: string) {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? transitionEscrowDealStatus(
              d,
              'completed',
              d.buyerName,
              'Buyer approved inspection; escrow funds released to seller.'
            )
          : d
      ),
    }));
    notify(t.toastFundsReleased, 'success');
  }

  function handleOpenDispute(dealId: string, reason: string) {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? transitionEscrowDealStatus(d, 'disputed', d.buyerName, `Dispute opened: ${reason}`, {
              disputeReason: reason,
            })
          : d
      ),
    }));
    notify(t.toastDisputeOpened, 'warning');
  }

  function handleResolveDispute(
    dealId: string,
    outcome: 'release_to_seller' | 'refund_to_buyer'
  ) {
    const nextStatus = outcome === 'release_to_seller' ? 'completed' : 'refunded';
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? transitionEscrowDealStatus(
              d,
              nextStatus,
              'Demo Arbitrator',
              outcome === 'release_to_seller'
                ? 'Arbitrator resolved dispute: funds released to seller.'
                : 'Arbitrator resolved dispute: escrow refunded to buyer.'
            )
          : d
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  // Phase 2 — Module F OCR handlers
  function handleSaveOcrReport(report: OcrVerificationResult) {
    setState((prev) => ({
      ...prev,
      ocrReports: [report, ...prev.ocrReports.filter((r) => r.id !== report.id)],
    }));
    notify(t.toastSaved, 'success');
  }

  function handleAttachOcrToRegistry(report: OcrVerificationResult) {
    setState((prev) => {
      const targetId = report.extractedCertId.toLowerCase();
      return {
        ...prev,
        ocrReports: [report, ...prev.ocrReports.filter((r) => r.id !== report.id)],
        items: prev.items.map((item) => {
          if (item.id.toLowerCase() !== targetId) return item;
          return {
            ...item,
            ocrVerified: report.registryMatch === 'matched',
            provenance: [
              ...item.provenance,
              {
                id: `prov-ocr-${Date.now()}`,
                timestamp: report.timestamp,
                actor: `Certificate OCR (${report.mode})`,
                action: `OCR Cross-Check (${report.registryMatch} · ${report.confidenceScore.toFixed(1)}%)`,
                notes:
                  report.anomalies.length > 0
                    ? report.anomalies.join(' ')
                    : `Verified against Registry digest. Certifier: ${report.extractedSoferName}`,
                hash: report.verificationDigest.slice(0, 12),
              },
            ],
          };
        }),
      };
    });
    notify(t.toastSaved, 'success');
  }

  // Phase 2 — Module I Halachic Dispute Protocol handlers
  function handleCreateDisputeProtocol(dispute: DisputeCase, deal: EscrowDeal) {
    setState((prev) => ({
      ...prev,
      disputes: [dispute, ...prev.disputes],
      deals: prev.deals.map((d) =>
        d.id === deal.id
          ? transitionEscrowDealStatus(
              d,
              'disputed',
              d.buyerName,
              `Halachic Dispute Protocol filed (${dispute.id} · ${dispute.preferredTrack})`,
              { disputeReason: dispute.claimSummary, disputeCaseId: dispute.id }
            )
          : d
      ),
    }));
    notify(t.toastDisputeOpened, 'warning');
  }

  function handleUpdateDisputeProtocol(dispute: DisputeCase) {
    setState((prev) => ({
      ...prev,
      disputes: prev.disputes.map((d) => (d.id === dispute.id ? dispute : d)),
    }));
  }

  function handleResolveDisputeProtocol(
    dispute: DisputeCase,
    deal: EscrowDeal,
    outcome: 'release_to_seller' | 'refund_to_buyer' | 'partial_split'
  ) {
    const nextEscrowStatus = outcome === 'refund_to_buyer' ? 'refunded' : 'completed';
    setState((prev) => ({
      ...prev,
      disputes: prev.disputes.map((d) => (d.id === dispute.id ? dispute : d)),
      deals: prev.deals.map((d) =>
        d.id === deal.id
          ? transitionEscrowDealStatus(
              d,
              nextEscrowStatus,
              dispute.assignedPanelLabel,
              `Dispute ${dispute.id} resolved (${outcome}) · Hash ${dispute.resolutionHash}. ${dispute.resolutionNotes || ''}`
            )
          : d
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  // Phase 3 — Module K Sefer Torah handlers
  async function handleSubmitTorahDedication(
    campaignId: string,
    updatedCampaign: TorahCampaign,
    donorEntry: TorahDonorEntry,
    paidViaMaaser: boolean
  ) {
    setState((prev) => ({
      ...prev,
      torahCampaigns: prev.torahCampaigns.map((c) => (c.id === campaignId ? updatedCampaign : c)),
    }));

    if (paidViaMaaser) {
      const matchedRecipient: MaaserRecipient = state.maaserRecipients.find(
        (r) => r.linkedCampaignId === campaignId
      ) || {
        id: `rec-torah-${campaignId}`,
        displayName: updatedCampaign.title,
        category: 'torah_campaign',
        location: state.storeProfile.location,
        contact: updatedCampaign.organizerName,
        preferredMethod: 'internal_vault',
        transferDetails: updatedCampaign.id,
        verified: true,
        linkedCampaignId: campaignId,
        createdAt: new Date().toISOString(),
      };
      const maaserTx = await createMaaserTransferRecord({
        recipient: matchedRecipient,
        amountUSD: donorEntry.totalUSD,
        method: 'internal_vault',
        anonymous: donorEntry.dedicationKind === 'anonymous',
        blessingNote: `${donorEntry.certificateId} — ${donorEntry.honoreeName}`,
      });
      setState((prev) => ({
        ...prev,
        maaserTransfers: [maaserTx, ...prev.maaserTransfers],
      }));
    }
  }

  function handleConfirmTorahAllocation(campaignId: string, donorEntryId: string) {
    setState((prev) => ({
      ...prev,
      torahCampaigns: prev.torahCampaigns.map((c) =>
        c.id === campaignId ? confirmTorahDonorAllocation(c, donorEntryId) : c
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  function handleAdvanceTorahStage(campaignId: string) {
    setState((prev) => ({
      ...prev,
      torahCampaigns: prev.torahCampaigns.map((c) =>
        c.id === campaignId ? advanceTorahCampaignStage(c) : c
      ),
    }));
    notify(t.toastSaved, 'success');
  }

  // Phase 3 — Module O Reseller Lot mark sold (creates realized P&L tx)
  function handleMarkLotSold(lotId: string, soldPriceUSD: number) {
    const target = state.resellerLots.find((l) => l.id === lotId);
    if (!target || target.status === 'sold') return;
    const today = new Date().toISOString().slice(0, 10);
    const totalCost = target.acquisitionCostUSD + target.restorationCheckCostUSD;
    const realizedTx: BusinessTransaction = {
      id: `tx-lot-${Date.now()}`,
      role: 'reseller',
      kind: 'sale',
      title: `${target.title} (${target.id})`,
      department: 'stam',
      channel: 'direct_offline',
      grossUSD: soldPriceUSD,
      directCostUSD: totalCost,
      feeOrDiscountUSD: 0,
      netProfitUSD: soldPriceUSD - totalCost,
      dateISO: today,
      notes: 'Reseller arbitrage lot realized sale',
    };

    setState((prev) => ({
      ...prev,
      resellerLots: prev.resellerLots.map((l) =>
        l.id === lotId ? { ...l, status: 'sold', soldPriceUSD, soldDateISO: today } : l
      ),
      businessTransactions: [realizedTx, ...prev.businessTransactions],
    }));
    notify(t.toastSaved, 'success');
  }

  // Phase 3 — Module Q Maaser Transfer with auto-credit to Module K & Module R
  function handleCommitMaaserTransfer(transfer: MaaserTransfer) {
    setState((prev) => {
      let nextTorah = prev.torahCampaigns;
      let nextAppeals = prev.charityAppeals;

      if (transfer.linkedCampaignId) {
        nextTorah = prev.torahCampaigns.map((c) => {
          if (c.id !== transfer.linkedCampaignId) return c;
          const seq = 1001 + c.donorWall.length;
          const newEntry: TorahDonorEntry = {
            id: `td-msr-${Date.now()}`,
            campaignId: c.id,
            certificateId: `TORAH-KV-${seq}`,
            certificateHash: transfer.receiptDigest,
            donorName: transfer.anonymous ? 'Anonymous Donor' : 'Maaser Allocation Member',
            honoreeName: transfer.blessingNote || 'Allocated from Maaser Kesafim Ledger',
            dedicationKind: transfer.anonymous ? 'anonymous' : 'hatzlacha',
            displayOnDonorWall: !transfer.anonymous,
            notifyFinalLetterCeremony: true,
            lines: [
              {
                id: `tdl-msr-${Date.now()}`,
                tierKind: 'custom',
                quantity: 1,
                unitPriceUSD: transfer.amountUSD,
                lineTotalUSD: transfer.amountUSD,
                note: 'Allocated via Maaser Ledger',
              },
            ],
            totalUSD: transfer.amountUSD,
            confirmationStatus: 'confirmed',
            paidViaMaaser: true,
            createdAt: transfer.createdAt,
          };
          return {
            ...c,
            raisedUSD: c.raisedUSD + transfer.amountUSD,
            donorWall: [newEntry, ...c.donorWall],
            updatedAt: transfer.createdAt,
          };
        });
      }

      if (transfer.linkedAppealId) {
        nextAppeals = prev.charityAppeals.map((apl) => {
          if (apl.id !== transfer.linkedAppealId) return apl;
          const newDonation: CharityDonationEntry = {
            id: `apl-msr-${Date.now()}`,
            appealId: apl.id,
            donorDisplay: transfer.anonymous ? 'Anonymous Donor' : 'Maaser Allocation Member',
            amountUSD: transfer.amountUSD,
            anonymous: transfer.anonymous,
            paidViaMaaser: true,
            blessingNote: transfer.blessingNote,
            receiptDigest: transfer.receiptDigest,
            createdAt: transfer.createdAt,
          };
          return {
            ...apl,
            raisedUSD: apl.raisedUSD + transfer.amountUSD,
            donations: [newDonation, ...apl.donations],
          };
        });
      }

      return {
        ...prev,
        maaserTransfers: [transfer, ...prev.maaserTransfers],
        torahCampaigns: nextTorah,
        charityAppeals: nextAppeals,
      };
    });
  }

  // Phase 3 — Module R Appeal Donation with optional Maaser ledger debit
  async function handleDonateToAppeal(
    appealId: string,
    updatedAppeal: CharityAppeal,
    donation: CharityDonationEntry,
    paidViaMaaser: boolean
  ) {
    setState((prev) => ({
      ...prev,
      charityAppeals: prev.charityAppeals.map((a) => (a.id === appealId ? updatedAppeal : a)),
    }));

    if (paidViaMaaser) {
      const matchedRecipient: MaaserRecipient = state.maaserRecipients.find(
        (r) => r.linkedAppealId === appealId
      ) || {
        id: `rec-apl-${appealId}`,
        displayName:
          updatedAppeal.privacyMasked && updatedAppeal.maskedDisplayTitle
            ? updatedAppeal.maskedDisplayTitle
            : updatedAppeal.title,
        category: 'charity_appeal',
        location: updatedAppeal.location,
        contact: updatedAppeal.contactInfo,
        preferredMethod: 'internal_vault',
        transferDetails: updatedAppeal.id,
        verified: updatedAppeal.verificationTier === 'rabbi_gabbai_verified',
        linkedAppealId: appealId,
        createdAt: new Date().toISOString(),
      };
      const maaserTx = await createMaaserTransferRecord({
        recipient: matchedRecipient,
        amountUSD: donation.amountUSD,
        method: 'internal_vault',
        anonymous: donation.anonymous,
        blessingNote: donation.blessingNote,
      });
      setState((prev) => ({
        ...prev,
        maaserTransfers: [maaserTx, ...prev.maaserTransfers],
      }));
    }
  }

  // Phase 3 — Module S Ceremony Booking -> Escrow Deal
  function handleBookCeremonyEscrow(params: {
    provider: TorahEventProvider;
    packageId: string;
    ceremonyDate: string;
    venueNote: string;
    guestCount: number;
    buyerName: string;
  }) {
    const pkg =
      params.provider.packages.find((p) => p.id === params.packageId) ??
      params.provider.packages[0];
    if (!pkg) return;

    const deal = createEscrowBookingForCeremony({
      provider: params.provider,
      pkg,
      ceremonyDate: params.ceremonyDate,
      venueNote: params.venueNote,
      guestCount: params.guestCount,
      buyerName: params.buyerName,
      currency: state.currency,
    });

    setState((prev) => ({
      ...prev,
      deals: [deal, ...prev.deals],
    }));
    notify(`${t.toastEscrowCreated}: ${deal.id}`, 'success');
    setActiveTab('escrow');
  }

  async function handleResetDemo() {
    const fresh = await resetAllDemoData();
    setState(fresh);
    notify(t.toastResetDone, 'info');
  }

  const cartItemCount = state.cart.reduce((acc, line) => acc + line.quantity, 0);
  const disputeDeal = disputeTargetDealId
    ? state.deals.find((d) => d.id === disputeTargetDealId) ?? null
    : null;
  const activeDisputeForDeal = disputeDeal
    ? state.disputes.find(
        (disp) => disp.dealId === disputeDeal.id || disp.id === disputeDeal.disputeCaseId
      ) ?? null
    : null;

  const combinedProfit = computeCombinedNetProfitAllRoles({
    manualTransactions: state.businessTransactions,
    deals: state.deals,
    items: state.items,
    torahCampaigns: state.torahCampaigns,
    platformFeePercent: state.storeProfile.platformFeePercent,
  });
  const maaserSummary = computeMaaserBalance({
    netProfitBasisUSD: combinedProfit.totalNetProfitUSD,
    ratePercent: state.maaserRatePercent,
    transfers: state.maaserTransfers,
  });
  const storeSchemaFields = getActiveFieldsForRole(state.customSchemasByRole.store);

  return (
    <div
      dir={state.language === 'he' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-50 text-slate-900 pb-24 md:pb-12"
    >
      <Header
        t={t}
        language={state.language}
        currency={state.currency}
        activeTab={activeTab}
        cartCount={cartItemCount}
        onChangeLanguage={handleChangeLanguage}
        onChangeCurrency={handleChangeCurrency}
        onSelectTab={setActiveTab}
        onOpenCart={() => setCartOpen(true)}
        onOpenDemoInfo={() => setDemoModalOpen(true)}
      />

      {/* Subtle simulated notice strip */}
      <div className="no-print border-b border-slate-200/70 bg-white px-4 py-1.5 text-center text-[11px] font-medium text-slate-500">
        {t.simulatedBannerNotice}
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'marketplace' && (
          <MarketplaceView
            t={t}
            language={state.language}
            currency={state.currency}
            items={state.items}
            mediaAssets={state.mediaAssets}
            storeSchemaFields={storeSchemaFields}
            coupons={state.coupons}
            storeProfile={state.storeProfile}
            seasonalBanners={state.seasonalBanners}
            observanceRegion={state.observanceRegion}
            watchlistIds={state.watchlistIds}
            onToggleWatchlist={handleToggleWatchlist}
            onBuyViaEscrow={(item, buyerName, discount, code, insuranceQuote) =>
              handleBuyViaEscrow(item, buyerName, discount, code, undefined, insuranceQuote)
            }
            onVerifyInRegistry={(item) => {
              setRegistryQuery(item.id);
              setActiveTab('registry');
            }}
            onOpenJudaica={(presetCat) => {
              if (presetCat) setJudaicaPresetCategory(presetCat);
              setActiveTab('judaica');
            }}
            onOpenCalendar={() => setActiveTab('calendar')}
            onOpenStorefront={() => setStorefrontOpen(true)}
            onInspectArVr={(item) => setInspectionItem(item)}
            onOpenOcrModal={() => setOcrModalOpen(true)}
            onCopyCoupon={handleCopyCoupon}
            onNavigateBanner={handleNavigateBanner}
          />
        )}

        {activeTab === 'judaica' && (
          <JudaicaBoutiqueView
            t={t}
            language={state.language}
            currency={state.currency}
            items={state.items}
            mediaAssets={state.mediaAssets}
            storeSchemaFields={storeSchemaFields}
            seasonalBanners={state.seasonalBanners}
            observanceRegion={state.observanceRegion}
            presetCategory={judaicaPresetCategory}
            onClearPresetCategory={() => setJudaicaPresetCategory(null)}
            onAddToBag={handleAddToBag}
            onBuyNowEscrow={(item, spec) =>
              handleBuyViaEscrow(item, 'Davit M.', 0, undefined, spec)
            }
            onOpenCart={() => setCartOpen(true)}
            onOpenStorefront={() => setStorefrontOpen(true)}
            onBackToStam={() => setActiveTab('marketplace')}
            onOpenCalendar={() => setActiveTab('calendar')}
            onInspectArVr={(item) => setInspectionItem(item)}
            onCopyCoupon={handleCopyCoupon}
            onNavigateBanner={handleNavigateBanner}
          />
        )}

        {activeTab === 'calendar' && (
          <HolidayCalendarView
            t={t}
            currency={state.currency}
            observanceRegion={state.observanceRegion}
            onChangeObservanceRegion={handleChangeObservanceRegion}
            items={state.items}
            mediaAssets={state.mediaAssets}
            onInspectItem={(item) => setInspectionItem(item)}
            onGenerateHolidayPromo={(holidayKey) => {
              setBotPresetHolidayKey(holidayKey);
              setActiveTab('bot');
            }}
          />
        )}

        {activeTab === 'campaigns' && (
          <SeferTorahCampaignView
            t={t}
            language={state.language}
            currency={state.currency}
            campaigns={state.torahCampaigns}
            mediaAssets={state.mediaAssets}
            maaserOwedUSD={maaserSummary.remainingOwedUSD}
            onSubmitDedication={(campaignId, updated, donorEntry, paidViaMaaser) => {
              void handleSubmitTorahDedication(campaignId, updated, donorEntry, paidViaMaaser);
            }}
            onOpenJudaicaCategory={(category) => {
              setJudaicaPresetCategory(category);
              setActiveTab('judaica');
            }}
            onOpenTorahEvents={() => setActiveTab('events')}
            onNotify={notify}
          />
        )}

        {activeTab === 'appeals' && (
          <CharityAppealsView
            t={t}
            currency={state.currency}
            appeals={state.charityAppeals}
            mediaAssets={state.mediaAssets}
            maaserOwedUSD={maaserSummary.remainingOwedUSD}
            onAddMediaAssets={(newAssets) =>
              setState((prev) => ({ ...prev, mediaAssets: [...prev.mediaAssets, ...newAssets] }))
            }
            onUpdateMediaAsset={(id, patch) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: prev.mediaAssets.map((a) => (a.id === id ? { ...a, ...patch } : a)),
              }))
            }
            onRemoveMediaAsset={(id) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: prev.mediaAssets.filter((a) => a.id !== id),
              }))
            }
            onDonateToAppeal={(appealId, updatedAppeal, donation, paidViaMaaser) => {
              void handleDonateToAppeal(appealId, updatedAppeal, donation, paidViaMaaser);
            }}
            onCreateAppeal={(appeal) =>
              setState((prev) => ({
                ...prev,
                charityAppeals: [appeal, ...prev.charityAppeals],
              }))
            }
            onNotify={notify}
          />
        )}

        {activeTab === 'events' && (
          <TorahEventsView
            t={t}
            currency={state.currency}
            providers={state.torahEventProviders}
            mediaAssets={state.mediaAssets}
            onAddMediaAssets={(newAssets) =>
              setState((prev) => ({ ...prev, mediaAssets: [...prev.mediaAssets, ...newAssets] }))
            }
            onUpdateMediaAsset={(id, patch) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: prev.mediaAssets.map((a) => (a.id === id ? { ...a, ...patch } : a)),
              }))
            }
            onRemoveMediaAsset={(id) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: prev.mediaAssets.filter((a) => a.id !== id),
              }))
            }
            onCreateProvider={(provider) =>
              setState((prev) => ({
                ...prev,
                torahEventProviders: [provider, ...prev.torahEventProviders],
              }))
            }
            onBookCeremonyEscrow={handleBookCeremonyEscrow}
            onNotify={notify}
          />
        )}

        {activeTab === 'escrow' && (
          <EscrowView
            t={t}
            currency={state.currency}
            deals={state.deals}
            disputes={state.disputes}
            onApproveProof={handleApproveProof}
            onMarkShipped={handleMarkShipped}
            onConfirmDelivery={handleConfirmDelivery}
            onReleaseFunds={handleReleaseFunds}
            onOpenDispute={handleOpenDispute}
            onOpenDisputeProtocol={(deal) => setDisputeTargetDealId(deal.id)}
            onResolveDispute={handleResolveDispute}
          />
        )}

        {activeTab === 'registry' && (
          <RegistryView
            t={t}
            currency={state.currency}
            items={state.items}
            torahCampaigns={state.torahCampaigns}
            ocrReports={state.ocrReports}
            initialQuery={registryQuery}
            onOpenOcrModal={() => setOcrModalOpen(true)}
            onNotify={notify}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            t={t}
            currency={state.currency}
            items={state.items}
            deals={state.deals}
            cart={state.cart}
            watchlistIds={state.watchlistIds}
            ocrReports={state.ocrReports}
            torahCampaigns={state.torahCampaigns}
            onToggleWatchlist={handleToggleWatchlist}
            onNavigateTab={setActiveTab}
            onVerifyInRegistry={(item) => {
              setRegistryQuery(item.id);
              setActiveTab('registry');
            }}
            onOpenOcrModal={() => setOcrModalOpen(true)}
            onNotify={notify}
          />
        )}

        {activeTab === 'store' && (
          <StoreDashboardView
            t={t}
            language={state.language}
            currency={state.currency}
            observanceRegion={state.observanceRegion}
            storeProfile={state.storeProfile}
            items={state.items}
            deals={state.deals}
            coupons={state.coupons}
            mediaAssets={state.mediaAssets}
            seasonalBanners={state.seasonalBanners}
            torahCampaigns={state.torahCampaigns}
            storeSchema={state.customSchemasByRole.store}
            ocrPrefillDraft={ocrPrefillDraft}
            onClearOcrPrefill={() => setOcrPrefillDraft(null)}
            onUpdateStoreProfile={(patch: Partial<StoreProfile>) => {
              setState((prev) => ({
                ...prev,
                storeProfile: { ...prev.storeProfile, ...patch },
              }));
            }}
            onAddMarketItem={(newItem) =>
              setState((prev) => ({ ...prev, items: [newItem, ...prev.items] }))
            }
            onUpdateMarketItem={(itemId, patch) =>
              setState((prev) => ({
                ...prev,
                items: prev.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)),
              }))
            }
            onAdvanceProof={handleAdvanceProof}
            onMarkShipped={handleMarkShipped}
            onOpenDispute={handleOpenDispute}
            onOpenDisputeProtocol={(deal) => setDisputeTargetDealId(deal.id)}
            onAddCoupon={(coupon: StoreCoupon) =>
              setState((prev) => ({ ...prev, coupons: [coupon, ...prev.coupons] }))
            }
            onToggleCoupon={(couponId) =>
              setState((prev) => ({
                ...prev,
                coupons: prev.coupons.map((c) =>
                  c.id === couponId ? { ...c, active: !c.active } : c
                ),
              }))
            }
            onDeleteCoupon={(couponId) =>
              setState((prev) => ({
                ...prev,
                coupons: prev.coupons.filter((c) => c.id !== couponId),
              }))
            }
            onUpdateSeasonalBanner={(bannerId, patch) =>
              setState((prev) => ({
                ...prev,
                seasonalBanners: prev.seasonalBanners.map((b) =>
                  b.id === bannerId ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b
                ),
              }))
            }
            onAddMediaAssets={(newAssets: MediaAsset[]) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: [...prev.mediaAssets, ...newAssets],
              }))
            }
            onUpdateMediaAsset={(assetId, patch) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: prev.mediaAssets.map((a) =>
                  a.id === assetId ? { ...a, ...patch } : a
                ),
              }))
            }
            onRemoveMediaAsset={(assetId) =>
              setState((prev) => ({
                ...prev,
                mediaAssets: prev.mediaAssets.filter((a) => a.id !== assetId),
              }))
            }
            onOpenStorefront={() => setStorefrontOpen(true)}
            onPromoteInBot={(itemId) => {
              setBotPresetItemId(itemId);
              setActiveTab('bot');
            }}
            onPromoteHolidayInBot={(holidayKey) => {
              setBotPresetHolidayKey(holidayKey);
              setActiveTab('bot');
            }}
            onPromoteTorahCampaignInBot={(campaignId) => {
              setBotPresetTorahCampaignId(campaignId);
              setActiveTab('bot');
            }}
            onCreateTorahCampaign={(campaign) =>
              setState((prev) => ({
                ...prev,
                torahCampaigns: [campaign, ...prev.torahCampaigns],
              }))
            }
            onConfirmTorahAllocation={handleConfirmTorahAllocation}
            onAdvanceTorahStage={handleAdvanceTorahStage}
            onOpenSchemaBuilder={(role) => {
              setSchemaBuilderRole(role);
              setSchemaBuilderOpen(true);
            }}
            onOpenOcrModal={() => setOcrModalOpen(true)}
            onVerifyInRegistry={(item) => {
              setRegistryQuery(item.id);
              setActiveTab('registry');
            }}
            onNavigateTab={setActiveTab}
            onResetDemo={() => void handleResetDemo()}
            onNotify={notify}
          />
        )}

        {activeTab === 'business' && (
          <BusinessManagementView
            t={t}
            language={state.language}
            currency={state.currency}
            deals={state.deals}
            items={state.items}
            coupons={state.coupons}
            torahCampaigns={state.torahCampaigns}
            platformFeePercent={state.storeProfile.platformFeePercent}
            manualTransactions={state.businessTransactions}
            resellerLots={state.resellerLots}
            schemasByRole={state.customSchemasByRole}
            mediaAssets={state.mediaAssets}
            onAddBusinessTransaction={(tx: BusinessTransaction) =>
              setState((prev) => ({
                ...prev,
                businessTransactions: [tx, ...prev.businessTransactions],
              }))
            }
            onAddResellerLot={(lot: ResellerInventoryLot) =>
              setState((prev) => ({
                ...prev,
                resellerLots: [lot, ...prev.resellerLots],
              }))
            }
            onMarkLotSold={handleMarkLotSold}
            onOpenSchemaBuilder={(role) => {
              setSchemaBuilderRole(role);
              setSchemaBuilderOpen(true);
            }}
            onNavigateTab={setActiveTab}
            onNotify={notify}
          />
        )}

        {activeTab === 'maaser' && (
          <MaaserView
            t={t}
            language={state.language}
            currency={state.currency}
            ratePercent={state.maaserRatePercent}
            onChangeRatePercent={(rate) =>
              setState((prev) => ({ ...prev, maaserRatePercent: rate }))
            }
            manualTransactions={state.businessTransactions}
            deals={state.deals}
            items={state.items}
            torahCampaigns={state.torahCampaigns}
            charityAppeals={state.charityAppeals}
            platformFeePercent={state.storeProfile.platformFeePercent}
            recipients={state.maaserRecipients}
            transfers={state.maaserTransfers}
            onAddRecipient={(recipient: MaaserRecipient) =>
              setState((prev) => ({
                ...prev,
                maaserRecipients: [recipient, ...prev.maaserRecipients],
              }))
            }
            onRemoveRecipient={(id) =>
              setState((prev) => ({
                ...prev,
                maaserRecipients: prev.maaserRecipients.filter((r) => r.id !== id),
              }))
            }
            onCommitTransfer={handleCommitMaaserTransfer}
            onNavigateTab={setActiveTab}
            onNotify={notify}
          />
        )}

        {activeTab === 'bot' && (
          <MarketingBotView
            t={t}
            currency={state.currency}
            observanceRegion={state.observanceRegion}
            items={state.items}
            torahCampaigns={state.torahCampaigns}
            charityAppeals={state.charityAppeals}
            eventProviders={state.torahEventProviders}
            campaigns={state.campaigns}
            presetItemId={botPresetItemId}
            presetHolidayKey={botPresetHolidayKey}
            presetTorahCampaignId={botPresetTorahCampaignId}
            onClearPresetItem={() => setBotPresetItemId(null)}
            onClearPresetHoliday={() => setBotPresetHolidayKey(null)}
            onClearPresetTorahCampaign={() => setBotPresetTorahCampaignId(null)}
            onSaveCampaign={(campaign: MarketingCampaign) =>
              setState((prev) => ({
                ...prev,
                campaigns: [campaign, ...prev.campaigns],
              }))
            }
            onDeleteCampaign={(id) =>
              setState((prev) => ({
                ...prev,
                campaigns: prev.campaigns.filter((c) => c.id !== id),
              }))
            }
            onNavigateTab={setActiveTab}
            onNotify={notify}
          />
        )}
      </main>

      <BottomNav t={t} activeTab={activeTab} onSelectTab={setActiveTab} />

      <JudaicaCartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        t={t}
        currency={state.currency}
        defaultRegion={state.storeProfile.defaultShippingRegion}
        cart={state.cart}
        items={state.items}
        mediaAssets={state.mediaAssets}
        coupons={state.coupons}
        onUpdateQty={handleUpdateCartQty}
        onRemoveLine={handleRemoveCartLine}
        onCheckoutEscrow={handleCheckoutCartEscrow}
      />

      <PublicStorefrontModal
        open={storefrontOpen}
        onClose={() => setStorefrontOpen(false)}
        t={t}
        currency={state.currency}
        store={state.storeProfile}
        items={state.items}
        mediaAssets={state.mediaAssets}
        onInspectItem={(item) => {
          setActiveTab(item.department === 'stam' ? 'marketplace' : 'judaica');
        }}
      />

      <DemoInfoModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        t={t}
        currency={state.currency}
        onResetDemo={() => void handleResetDemo()}
      />

      <CertificateOcrModal
        t={t}
        isOpen={ocrModalOpen}
        onClose={() => setOcrModalOpen(false)}
        storeId={state.storeProfile.id}
        items={state.items}
        mediaAssets={state.mediaAssets}
        onAddAssets={(newAssets) =>
          setState((prev) => ({
            ...prev,
            mediaAssets: [...prev.mediaAssets, ...newAssets],
          }))
        }
        onUpdateAsset={(assetId, patch) =>
          setState((prev) => ({
            ...prev,
            mediaAssets: prev.mediaAssets.map((a) =>
              a.id === assetId ? { ...a, ...patch } : a
            ),
          }))
        }
        onRemoveAsset={(assetId) =>
          setState((prev) => ({
            ...prev,
            mediaAssets: prev.mediaAssets.filter((a) => a.id !== assetId),
          }))
        }
        onSaveReport={handleSaveOcrReport}
        onAttachToRegistry={handleAttachOcrToRegistry}
        onPrefillListing={(report) => {
          setOcrPrefillDraft(report);
          setActiveTab('store');
        }}
        onNotify={notify}
      />

      <InspectionViewerModal
        t={t}
        item={inspectionItem}
        mediaAssets={state.mediaAssets}
        onClose={() => setInspectionItem(null)}
      />

      <DisputeProtocolModal
        t={t}
        currency={state.currency}
        deal={disputeDeal}
        existingDispute={activeDisputeForDeal}
        ocrReports={state.ocrReports}
        mediaAssets={state.mediaAssets}
        onAddAssets={(newAssets) =>
          setState((prev) => ({
            ...prev,
            mediaAssets: [...prev.mediaAssets, ...newAssets],
          }))
        }
        onUpdateAsset={(assetId, patch) =>
          setState((prev) => ({
            ...prev,
            mediaAssets: prev.mediaAssets.map((a) =>
              a.id === assetId ? { ...a, ...patch } : a
            ),
          }))
        }
        onRemoveAsset={(assetId) =>
          setState((prev) => ({
            ...prev,
            mediaAssets: prev.mediaAssets.filter((a) => a.id !== assetId),
          }))
        }
        onCreateDispute={handleCreateDisputeProtocol}
        onUpdateDispute={handleUpdateDisputeProtocol}
        onResolveDispute={handleResolveDisputeProtocol}
        onNotify={notify}
        onClose={() => setDisputeTargetDealId(null)}
      />

      <SchemaBuilderModal
        open={schemaBuilderOpen}
        onClose={() => setSchemaBuilderOpen(false)}
        t={t}
        language={state.language}
        initialRole={schemaBuilderRole}
        schemasByRole={state.customSchemasByRole}
        onUpdateRoleSchema={(role: BusinessRole, updated: CustomRoleSchema) =>
          setState((prev) => ({
            ...prev,
            customSchemasByRole: { ...prev.customSchemasByRole, [role]: updated },
          }))
        }
        onNotify={notify}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((x) => x.id !== id))}
      />
    </div>
  );
}

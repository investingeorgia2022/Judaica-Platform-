import { useEffect, useState } from 'react';
import {
  Bot,
  Calendar,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  Microscope,
  Plus,
  Printer,
  Scale,
  ScanLine,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Store,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ActiveTab,
  BusinessRole,
  Currency,
  CustomProofStatus,
  CustomRoleSchema,
  Department,
  EscrowDeal,
  HolidayKey,
  IndependentSpecialist,
  InsuranceQuote,
  InventoryStatus,
  JudaicaCategory,
  JudaicaMaterial,
  JudaicaTradition,
  Language,
  MarketItem,
  MediaAsset,
  ObservanceRegion,
  OcrVerificationResult,
  StamCategory,
  StolenScrollAlert,
  StoreCoupon,
  StoreProfile,
  StoreSeasonalBanner,
  TorahCampaign,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { SEED_SPECIALISTS } from '../data/seedData';
import { formatMoneyFromUSD } from '../utils/currency';
import { exportRowsToCsv } from '../utils/csvExport';
import { formatBytes } from '../utils/imageProcessor';
import {
  computeStoreFinancials,
  createMarketItemFromStore,
  type CreateOrUpdateItemInput,
} from '../services/storeService';
import { getActiveStorageProvider, getLocalStorageQuotaStats } from '../services/mediaService';
import { JUDAICA_TAXONOMY } from '../services/judaicaService';
import {
  computeCampaignProgress,
  createNewTorahCampaign,
} from '../services/torahCampaignService';
import {
  getActiveFieldsForRole,
  resolveTrilingualLabel,
} from '../services/schemaBuilderService';
import { canAssignInspector, findCatalogStolenCollisions } from '../services/trustService';
import { MediaUploadManager } from './MediaUploadManager';
import { ItemVisualFrame } from './ArtworkRenderer';
import { InsuranceCalculator } from './InsuranceCalculator';
import { SeasonalBanner } from './SeasonalBanner';
import {
  DynamicFieldRenderer,
  formatDynamicColumnValue,
} from './DynamicFieldRenderer';

interface StoreDashboardViewProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  observanceRegion: ObservanceRegion;
  storeProfile: StoreProfile;
  items: MarketItem[];
  deals: EscrowDeal[];
  coupons: StoreCoupon[];
  mediaAssets: MediaAsset[];
  seasonalBanners: StoreSeasonalBanner[];
  torahCampaigns: TorahCampaign[];
  storeSchema: CustomRoleSchema;
  stolenAlerts?: StolenScrollAlert[];
  specialists?: IndependentSpecialist[];
  ocrPrefillDraft?: OcrVerificationResult | null;
  onClearOcrPrefill?: () => void;
  onUpdateStoreProfile: (patch: Partial<StoreProfile>) => void;
  onAddMarketItem: (item: MarketItem) => void;
  onUpdateMarketItem: (itemId: string, patch: Partial<MarketItem>) => void;
  onAdvanceProof: (dealId: string, nextProof: CustomProofStatus) => void;
  onMarkShipped: (dealId: string, trackingCode: string, insuranceQuote?: InsuranceQuote) => void;
  onAssignInspector?: (dealId: string, inspectorId: string, inspectorLabel: string) => void;
  onOpenDispute: (dealId: string, reason: string) => void;
  onOpenDisputeProtocol: (deal: EscrowDeal) => void;
  onAddCoupon: (coupon: StoreCoupon) => void;
  onToggleCoupon: (couponId: string) => void;
  onDeleteCoupon: (couponId: string) => void;
  onUpdateSeasonalBanner: (bannerId: string, patch: Partial<StoreSeasonalBanner>) => void;
  onAddMediaAssets: (newAssets: MediaAsset[]) => void;
  onUpdateMediaAsset: (assetId: string, patch: Partial<MediaAsset>) => void;
  onRemoveMediaAsset: (assetId: string) => void;
  onOpenStorefront: () => void;
  onPromoteInBot: (itemId: string) => void;
  onPromoteHolidayInBot: (holidayKey: HolidayKey) => void;
  onPromoteTorahCampaignInBot: (campaignId: string) => void;
  onCreateTorahCampaign: (campaign: TorahCampaign) => void;
  onConfirmTorahAllocation: (campaignId: string, donorEntryId: string) => void;
  onAdvanceTorahStage: (campaignId: string) => void;
  onOpenSchemaBuilder: (role: BusinessRole) => void;
  onOpenOcrModal: () => void;
  onOpenManuscriptModal?: () => void;
  onVerifyInRegistry: (item: MarketItem) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onResetDemo: () => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

type StoreSubTab =
  | 'overview'
  | 'profile'
  | 'catalog'
  | 'orders'
  | 'ledger'
  | 'coupons'
  | 'banners'
  | 'torah_campaigns'
  | 'settings';

export function StoreDashboardView({
  t,
  language,
  currency,
  observanceRegion,
  storeProfile,
  items,
  deals,
  coupons,
  mediaAssets,
  seasonalBanners,
  torahCampaigns,
  storeSchema,
  stolenAlerts = [],
  specialists = SEED_SPECIALISTS,
  ocrPrefillDraft,
  onClearOcrPrefill,
  onUpdateStoreProfile,
  onAddMarketItem,
  onUpdateMarketItem,
  onAdvanceProof,
  onMarkShipped,
  onAssignInspector,
  onOpenDisputeProtocol,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon,
  onUpdateSeasonalBanner,
  onAddMediaAssets,
  onUpdateMediaAsset,
  onRemoveMediaAsset,
  onOpenStorefront,
  onPromoteInBot,
  onPromoteHolidayInBot,
  onPromoteTorahCampaignInBot,
  onCreateTorahCampaign,
  onConfirmTorahAllocation,
  onAdvanceTorahStage,
  onOpenSchemaBuilder,
  onOpenOcrModal,
  onOpenManuscriptModal,
  onVerifyInRegistry,
  onNavigateTab,
  onResetDemo,
  onNotify,
}: StoreDashboardViewProps) {
  const [subTab, setSubTab] = useState<StoreSubTab>('overview');
  const [storageStats, setStorageStats] = useState({ count: 0, totalBytes: 0 });
  const [showStorageDocs, setShowStorageDocs] = useState(false);
  const [previewBannerId, setPreviewBannerId] = useState<string | null>(null);
  const [shippedQuoteMap, setShippedQuoteMap] = useState<Record<string, InsuranceQuote>>({});

  // Catalog filters & Listing Modal
  const [catDeptFilter, setCatDeptFilter] = useState<'all' | Department>('all');
  const [catStatusFilter, setCatStatusFilter] = useState<'all' | InventoryStatus>('all');
  const [catSearch, setCatSearch] = useState('');
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [formState, setFormState] = useState<CreateOrUpdateItemInput>({
    department: 'stam',
    title: '',
    category: 'Mezuzah',
    priceUSD: 180,
    stockQty: 3,
    dimensions: '15 × 15 cm',
    description: '',
    certifierName: storeProfile.credentialLabel,
    scriptStyle: 'Beit Yosef',
    material: 'sterling_925',
    tradition: 'modern_universal',
    madeToOrder: false,
    leadTimeLabel: '2–4 days',
    customizationAllowed: 'none',
    embroideryBaseFeeUSD: 45,
    engravingBaseFeeUSD: 30,
    status: 'available',
    mediaAssetIds: [],
    customTypeId: undefined,
    customFieldValues: {},
  });

  // Torah Campaign creation state (Module K)
  const [newCampTitle, setNewCampTitle] = useState('');
  const [newCampSubtitle, setNewCampSubtitle] = useState('');
  const [newCampTargetUSD, setNewCampTargetUSD] = useState('54000');
  const [newCampCoverIds, setNewCampCoverIds] = useState<string[]>([]);

  // Orders fulfillment state
  const [trackingMap, setTrackingMap] = useState<Record<string, string>>({});
  const [inspectorMap, setInspectorMap] = useState<Record<string, string>>({});
  const [packingSlipDeal, setPackingSlipDeal] = useState<EscrowDeal | null>(null);

  // Coupon creation state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed_usd'>('percent');
  const [newCouponValue, setNewCouponValue] = useState('10');
  const [newCouponMinOrder, setNewCouponMinOrder] = useState('100');

  useEffect(() => {
    getLocalStorageQuotaStats().then(setStorageStats);
  }, [mediaAssets.length, subTab]);

  useEffect(() => {
    if (!ocrPrefillDraft) return;
    setEditingItemId(null);
    setSubTab('catalog');
    setFormState((prev) => ({
      ...prev,
      department: 'stam',
      title: `Certified Scroll (${ocrPrefillDraft.extractedCertId})`,
      category: 'Mezuzah',
      certifierName: ocrPrefillDraft.extractedSoferName,
      scriptStyle: ocrPrefillDraft.extractedScriptStyle || 'Beit Yosef',
      description: `Pre-filled via Certificate OCR (${ocrPrefillDraft.id}). Extracted Hash: ${ocrPrefillDraft.extractedHash}.`,
      mediaAssetIds: ocrPrefillDraft.mediaAssetId ? [ocrPrefillDraft.mediaAssetId] : [],
      status: 'available',
    }));
    setListingModalOpen(true);
    onClearOcrPrefill?.();
  }, [ocrPrefillDraft, onClearOcrPrefill]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setListingModalOpen(false);
        setPackingSlipDeal(null);
        setShowStorageDocs(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const financials = computeStoreFinancials(deals, storeProfile.platformFeePercent);
  const activeListingsCount = items.filter((i) => i.status !== 'draft' && i.status !== 'sold').length;
  const activeProvider = getActiveStorageProvider();

  function openNewListingModal(dept: Department) {
    setEditingItemId(null);
    setFormState({
      department: dept,
      title: '',
      category: dept === 'stam' ? 'Mezuzah' : 'TorahMantle',
      priceUSD: dept === 'stam' ? 220 : 450,
      stockQty: 3,
      dimensions: dept === 'stam' ? '15 × 15 cm' : '80 × 40 cm',
      description: '',
      certifierName: storeProfile.credentialLabel,
      scriptStyle: 'Beit Yosef',
      material: 'sterling_925',
      tradition: 'modern_universal',
      madeToOrder: false,
      leadTimeLabel: '3–5 days',
      customizationAllowed: dept === 'judaica' ? 'engraving' : 'none',
      embroideryBaseFeeUSD: 45,
      engravingBaseFeeUSD: 30,
      status: 'available',
      mediaAssetIds: [],
      customTypeId: undefined,
      customFieldValues: {},
    });
    setListingModalOpen(true);
  }

  function openEditListingModal(item: MarketItem) {
    setEditingItemId(item.id);
    setFormState({
      id: item.id,
      department: item.department,
      title: item.title,
      category: item.category,
      priceUSD: item.priceUSD,
      stockQty: item.stockQty,
      dimensions: item.dimensions,
      description: item.description,
      certifierName: item.certifierName,
      scriptStyle: item.scriptStyle || 'Beit Yosef',
      material: item.judaicaMeta?.material || 'sterling_925',
      tradition: item.judaicaMeta?.tradition || 'modern_universal',
      madeToOrder: item.judaicaMeta?.madeToOrder ?? false,
      leadTimeLabel: item.judaicaMeta?.leadTimeLabel || '2–4 days',
      customizationAllowed: item.judaicaMeta?.customizationAllowed || 'none',
      embroideryBaseFeeUSD: item.judaicaMeta?.embroideryBaseFeeUSD ?? 45,
      engravingBaseFeeUSD: item.judaicaMeta?.engravingBaseFeeUSD ?? 30,
      status: item.status,
      mediaAssetIds: [...item.mediaAssetIds],
      customTypeId: item.customTypeId,
      customFieldValues: { ...(item.customFieldValues || {}) },
    });
    setListingModalOpen(true);
  }

  async function handleSaveListing(e: React.FormEvent) {
    e.preventDefault();
    if (!formState.title.trim()) return;

    if (editingItemId) {
      const existing = items.find((i) => i.id === editingItemId);
      onUpdateMarketItem(editingItemId, {
        department: formState.department,
        title: formState.title.trim(),
        category: formState.category,
        priceUSD: Number(formState.priceUSD) || 0,
        stockQty: Number(formState.stockQty) || 0,
        dimensions: formState.dimensions,
        description: formState.description,
        certifierName: formState.certifierName,
        scriptStyle: formState.department === 'stam' ? formState.scriptStyle : undefined,
        status: formState.status,
        mediaAssetIds: [...formState.mediaAssetIds],
        customTypeId: formState.customTypeId || undefined,
        customFieldValues: formState.customFieldValues,
        judaicaMeta:
          formState.department === 'judaica'
            ? {
                ...(existing?.judaicaMeta || {
                  group: 'everyday_gifts',
                  material: 'sterling_925',
                  tradition: 'modern_universal',
                  madeToOrder: false,
                  leadTimeLabel: '2–4 days',
                  customizationAllowed: 'none',
                  artworkVariant: 'judaica_generic',
                }),
                material: formState.material || 'sterling_925',
                tradition: formState.tradition || 'modern_universal',
                madeToOrder: Boolean(formState.madeToOrder),
                leadTimeLabel: formState.leadTimeLabel || '2–4 days',
                customizationAllowed: formState.customizationAllowed || 'none',
              }
            : undefined,
      });
      onNotify(t.toastSaved, 'success');
    } else {
      const created = await createMarketItemFromStore(formState, storeProfile);
      onAddMarketItem(created);
      onNotify(t.toastListingPublished, 'success');
    }
    setListingModalOpen(false);
  }

  async function handleDuplicateListing(item: MarketItem) {
    const dup = await createMarketItemFromStore(
      {
        department: item.department,
        title: `${item.title} (Copy)`,
        category: item.category,
        priceUSD: item.priceUSD,
        stockQty: item.stockQty,
        dimensions: item.dimensions,
        description: item.description,
        certifierName: item.certifierName,
        scriptStyle: item.scriptStyle,
        material: item.judaicaMeta?.material,
        tradition: item.judaicaMeta?.tradition,
        madeToOrder: item.judaicaMeta?.madeToOrder,
        leadTimeLabel: item.judaicaMeta?.leadTimeLabel,
        customizationAllowed: item.judaicaMeta?.customizationAllowed,
        status: 'draft',
        mediaAssetIds: [...item.mediaAssetIds],
      },
      storeProfile
    );
    onAddMarketItem(dup);
    onNotify(t.toastListingPublished, 'success');
  }

  function handleExportLedgerCsv() {
    exportRowsToCsv(
      `kedushavault-ledger-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Deal ID',
        'Date',
        'Item',
        'Department',
        'Gross (USD)',
        'Discount (USD)',
        'Platform Fee (USD)',
        'Net (USD)',
        'Status',
      ],
      financials.ledgerRows.map((r) => [
        r.dealId,
        r.date,
        r.itemTitle,
        r.department,
        r.grossUSD,
        r.discountUSD,
        r.feeUSD,
        r.netUSD,
        r.status,
      ])
    );
  }

  function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = newCouponCode.trim().toUpperCase();
    if (!cleanCode) return;
    onAddCoupon({
      id: `cpn-${Date.now()}`,
      code: cleanCode,
      type: newCouponType,
      value: Math.max(1, Number(newCouponValue) || 10),
      minOrderUSD: Math.max(0, Number(newCouponMinOrder) || 0),
      maxUses: 100,
      usedCount: 0,
      expiresAt: '2027-12-31',
      active: true,
    });
    setNewCouponCode('');
    onNotify(t.toastSaved, 'success');
  }

  const filteredCatalog = items.filter((item) => {
    if (catDeptFilter !== 'all' && item.department !== catDeptFilter) return false;
    if (catStatusFilter !== 'all' && item.status !== catStatusFilter) return false;
    if (catSearch.trim()) {
      const q = catSearch.trim().toLowerCase();
      return item.title.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    }
    return true;
  });

  // 7-period demo stacked chart data (reflects live completed deals on P7)
  const completedStamLive = deals
    .filter((d) => d.status === 'completed' && d.department === 'stam')
    .reduce((a, b) => a + b.amountUSD, 0);
  const completedJudaicaLive = deals
    .filter((d) => d.status === 'completed' && d.department === 'judaica')
    .reduce((a, b) => a + b.amountUSD, 0);

  const chartSeries = [
    { label: 'P1', stam: 1600, judaica: 950 },
    { label: 'P2', stam: 1950, judaica: 1100 },
    { label: 'P3', stam: 1450, judaica: 1320 },
    { label: 'P4', stam: 2100, judaica: 1180 },
    { label: 'P5', stam: 1850, judaica: 1400 },
    { label: 'P6', stam: 2250, judaica: 1300 },
    { label: 'Live', stam: 800 + completedStamLive, judaica: 650 + completedJudaicaLive },
  ];
  const maxBar = Math.max(...chartSeries.map((c) => c.stam + c.judaica), 1);

  const activeStoreFields = getActiveFieldsForRole(storeSchema);
  const customTableCols = activeStoreFields.filter((f) => f.showAsTableColumn);
  const activeCustomTypes = storeSchema.productTypes.filter((pt) => !pt.archived && pt.enabled);

  function handleCreateTorahCampaignForm(e: React.FormEvent) {
    e.preventDefault();
    if (!newCampTitle.trim()) return;
    const created = createNewTorahCampaign({
      storeId: storeProfile.id,
      organizerName: storeProfile.name,
      title: newCampTitle,
      subtitle: newCampSubtitle,
      targetUSD: Number(newCampTargetUSD) || 54000,
      coverAssetId: newCampCoverIds[0],
    });
    onCreateTorahCampaign(created);
    setNewCampTitle('');
    setNewCampSubtitle('');
    setNewCampCoverIds([]);
    onNotify(t.toastSaved, 'success');
  }

  const subTabs: { id: StoreSubTab; label: string }[] = [
    { id: 'overview', label: t.storeTabOverview },
    { id: 'profile', label: t.storeTabProfile },
    { id: 'catalog', label: t.storeTabCatalog },
    { id: 'orders', label: t.storeTabOrders },
    { id: 'ledger', label: t.storeTabLedger },
    { id: 'coupons', label: t.storeTabCoupons },
    { id: 'banners', label: t.storeTabBanners },
    { id: 'torah_campaigns', label: t.storeTabTorahCampaigns },
    { id: 'settings', label: t.storeTabSettings },
  ];

  const stamCategoryOptions: StamCategory[] = [
    'Mezuzah',
    'Tefillin',
    'Megillah',
    'SeferTorah',
    'Inspection',
  ];
  const judaicaCategoryOptions: JudaicaCategory[] = Object.values(JUDAICA_TAXONOMY).flat();

  return (
    <section className="space-y-6">
      {/* Mobile Hub Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 md:hidden no-scrollbar">
        <button
          type="button"
          onClick={() => onNavigateTab('dashboard')}
          className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap"
        >
          {t.hubBuyerTab}
        </button>
        <button
          type="button"
          className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-950 shadow-sm whitespace-nowrap"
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

      {/* Store Hero */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Store className="h-4 w-4" />
              <span>{storeProfile.name}</span>
              <span aria-hidden="true">·</span>
              <span>{t.baselineDemoHint}</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.storeDashTitle}</h1>
            <p className="text-sm text-slate-300">{t.storeDashSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onOpenStorefront}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 shrink-0 self-start lg:self-auto"
          >
            <ExternalLink className="h-4 w-4" />
            <span>{t.storeQuickPreviewShop}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {subTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.storeGrossSales}</p>
              <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums" dir="ltr">
                {formatMoneyFromUSD(financials.grossVolumeUSD, currency)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 tabular-nums" dir="ltr">
                STaM {formatMoneyFromUSD(financials.stamGrossUSD, currency)} · Judaica{' '}
                {formatMoneyFromUSD(financials.judaicaGrossUSD, currency)} · Services{' '}
                {formatMoneyFromUSD(financials.serviceGrossUSD, currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.storeHeldEscrow}</p>
              <p className="mt-1 text-xl font-bold text-amber-700 tabular-nums" dir="ltr">
                {formatMoneyFromUSD(financials.heldInEscrowUSD, currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">
                {t.storeNetPayout} ({storeProfile.platformFeePercent}% fee)
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-700 tabular-nums" dir="ltr">
                {formatMoneyFromUSD(financials.availableNetPayoutUSD, currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.storeActiveListings}</p>
              <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums" dir="ltr">
                {activeListingsCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.storePendingProofs}</p>
              <p className="mt-1 text-xl font-bold text-indigo-700 tabular-nums" dir="ltr">
                {financials.pendingCustomProofsCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">{t.storeMediaUsage}</p>
              <p className="font-mono-code mt-1 text-lg font-bold text-slate-950 tabular-nums" dir="ltr">
                {storageStats.count} · {formatBytes(storageStats.totalBytes)}
              </p>
            </div>
          </div>

          {/* Stolen/Duplicate Registry Guard Alert */}
          {findCatalogStolenCollisions(items, stolenAlerts).length > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0" />
                <span>
                  Stolen/Duplicate Registry match detected in active catalog — inspect inside Trust Center.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('trust')}
                className="rounded-lg bg-rose-700 px-3 py-1 font-semibold text-white hover:bg-rose-800"
              >
                {t.navTrust}
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => openNewListingModal('stam')}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {t.storeQuickNewStam}
            </button>
            <button
              type="button"
              onClick={() => openNewListingModal('judaica')}
              className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {t.storeQuickNewJudaica}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('coupons')}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.storeQuickNewCoupon}
            </button>
            <button
              type="button"
              onClick={onOpenStorefront}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.storeQuickPreviewShop}
            </button>
            {onOpenManuscriptModal && (
              <button
                type="button"
                onClick={onOpenManuscriptModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
              >
                <Microscope className="h-3.5 w-3.5" />
                <span>{t.msCheckBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab('auctions')}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.navAuctions}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('commission')}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.navCommission}
            </button>
          </div>

          {/* Inline SVG Stacked Bar Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-950">{t.storeRevenueChartTitle}</h2>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
                  <span>{t.storeDeptStam}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                  <span>{t.storeDeptJudaica}</span>
                </span>
              </div>
            </div>

            <svg viewBox="0 0 560 190" className="w-full" role="img" aria-label={t.storeRevenueChartTitle}>
              {chartSeries.map((pt, idx) => {
                const x = 34 + idx * 74;
                const stamH = Math.round((pt.stam / maxBar) * 130);
                const judH = Math.round((pt.judaica / maxBar) * 130);
                const baseY = 156;
                return (
                  <g key={pt.label}>
                    <rect
                      x={x}
                      y={baseY - stamH}
                      width="36"
                      height={stamH}
                      rx="4"
                      fill="#4f46e5"
                    />
                    <rect
                      x={x}
                      y={baseY - stamH - judH}
                      width="36"
                      height={judH}
                      rx="4"
                      fill="#fbbf24"
                    />
                    <text
                      x={x + 18}
                      y="176"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#64748b"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* 2. PROFILE & BRANDING */}
      {subTab === 'profile' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeNameLabel}
                </label>
                <input
                  type="text"
                  value={storeProfile.name}
                  onChange={(e) => onUpdateStoreProfile({ name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeSlugLabel}
                </label>
                <input
                  type="text"
                  value={storeProfile.slug}
                  onChange={(e) => onUpdateStoreProfile({ slug: e.target.value })}
                  className="font-mono-code mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.storeTaglineLabel}
              </label>
              <input
                type="text"
                value={storeProfile.tagline}
                onChange={(e) => onUpdateStoreProfile({ tagline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">{t.storeBioLabel}</label>
              <textarea
                rows={3}
                value={storeProfile.bio}
                onChange={(e) => onUpdateStoreProfile({ bio: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeLocationLabel}
                </label>
                <input
                  type="text"
                  value={storeProfile.location}
                  onChange={(e) => onUpdateStoreProfile({ location: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeThemeLabel}
                </label>
                <select
                  value={storeProfile.accentTheme}
                  onChange={(e) =>
                    onUpdateStoreProfile({
                      accentTheme: e.target.value as StoreProfile['accentTheme'],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="indigo_gold">Indigo & Gold</option>
                  <option value="emerald_gold">Emerald & Gold</option>
                  <option value="obsidian_silver">Obsidian & Silver</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.storeCredentialsLabel}
              </label>
              <input
                type="text"
                value={storeProfile.credentialLabel}
                onChange={(e) => onUpdateStoreProfile({ credentialLabel: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onOpenStorefront}
                className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {t.storeQuickPreviewShop}
              </button>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-950">{t.storeLogoUploaderLabel}</h3>
              <MediaUploadManager
                t={t}
                purpose="store_logo"
                storeId={storeProfile.id}
                entityId={storeProfile.id}
                maxItems={1}
                assets={mediaAssets}
                assetIds={storeProfile.logoAssetId ? [storeProfile.logoAssetId] : []}
                onChangeAssetIds={(ids) => onUpdateStoreProfile({ logoAssetId: ids[0] })}
                onAddAssets={onAddMediaAssets}
                onUpdateAsset={onUpdateMediaAsset}
                onRemoveAsset={onRemoveMediaAsset}
                onNotify={onNotify}
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-950">{t.storeBannerUploaderLabel}</h3>
              <MediaUploadManager
                t={t}
                purpose="store_banner"
                storeId={storeProfile.id}
                entityId={storeProfile.id}
                maxItems={1}
                assets={mediaAssets}
                assetIds={storeProfile.bannerAssetId ? [storeProfile.bannerAssetId] : []}
                onChangeAssetIds={(ids) => onUpdateStoreProfile({ bannerAssetId: ids[0] })}
                onAddAssets={onAddMediaAssets}
                onUpdateAsset={onUpdateMediaAsset}
                onRemoveAsset={onRemoveMediaAsset}
                onNotify={onNotify}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. CATALOG & INVENTORY */}
      {subTab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <select
                value={catDeptFilter}
                onChange={(e) => setCatDeptFilter(e.target.value as 'all' | Department)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
              >
                <option value="all">{t.escrowDeptAll}</option>
                <option value="stam">{t.storeDeptStam}</option>
                <option value="judaica">{t.storeDeptJudaica}</option>
              </select>
              <select
                value={catStatusFilter}
                onChange={(e) => setCatStatusFilter(e.target.value as 'all' | InventoryStatus)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800"
              >
                <option value="all">{t.all}</option>
                {(Object.keys(t.inventoryStatuses) as InventoryStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {t.inventoryStatuses[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenSchemaBuilder('store')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>{t.schemaBuilderBtn}</span>
              </button>
              <button
                type="button"
                onClick={onOpenOcrModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <ScanLine className="h-3.5 w-3.5" />
                <span>{t.ocrPrefillListingBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => openNewListingModal('stam')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.storeQuickNewStam}</span>
              </button>
              <button
                type="button"
                onClick={() => openNewListingModal('judaica')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.storeQuickNewJudaica}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredCatalog.map((item) => {
              const matchedType = item.customTypeId
                ? storeSchema.productTypes.find((pt) => pt.id === item.customTypeId)
                : undefined;
              return (
              <div
                key={item.id}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200">
                  <ItemVisualFrame item={item} mediaAssets={mediaAssets} className="h-24 w-24" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono-code text-[11px] text-slate-500" dir="ltr">
                        {item.id} · {item.department.toUpperCase()} · {item.mediaAssetIds.length} photo(s)
                        {matchedType ? ` · ${resolveTrilingualLabel(matchedType.labels, language)}` : ''}
                      </p>
                      <h3 className="truncate text-sm font-semibold text-slate-950">{item.title}</h3>
                    </div>
                    <span className="font-bold text-slate-950 tabular-nums shrink-0" dir="ltr">
                      {formatMoneyFromUSD(item.priceUSD, currency)}
                    </span>
                  </div>

                  {customTableCols.length > 0 && item.customFieldValues && (
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {customTableCols.map((col) => {
                        const formatted = formatDynamicColumnValue(
                          col,
                          item.customFieldValues,
                          currency
                        );
                        if (!formatted || formatted === '—') return null;
                        return (
                          <span
                            key={col.id}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700"
                          >
                            {resolveTrilingualLabel(col.labels, language)}: {formatted}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        onUpdateMarketItem(item.id, { status: e.target.value as InventoryStatus })
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-800"
                    >
                      {(Object.keys(t.inventoryStatuses) as InventoryStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {t.inventoryStatuses[st]}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => openEditListingModal(item)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {t.edit}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDuplicateListing(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{t.duplicate}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onVerifyInRegistry(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      <span>{t.navRegistry}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPromoteInBot(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Bot className="h-3 w-3" />
                      <span>{t.storePromoteBotBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. ORDERS & FULFILLMENT */}
      {subTab === 'orders' && (
        <div className="space-y-4">
          {deals.map((deal) => (
            <div
              key={deal.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono-code text-xs text-slate-500" dir="ltr">
                    {deal.id} · {deal.department.toUpperCase()} · {t.escrowStatuses[deal.status]}
                  </p>
                  <h3 className="mt-0.5 text-base font-semibold text-slate-950">{deal.itemTitle}</h3>
                  <p className="text-xs text-slate-600">
                    {t.buyerNameLabel}: {deal.buyerName} ·{' '}
                    <span className="tabular-nums font-semibold" dir="ltr">
                      {formatMoneyFromUSD(deal.amountUSD, currency)}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPackingSlipDeal(deal)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{t.storePrintPackingSlipBtn}</span>
                </button>
              </div>

              {deal.customProofStatus !== 'not_required' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <span className="font-semibold text-slate-800">
                    {t.proofStatuses[deal.customProofStatus]}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {deal.customProofStatus === 'pending_proof' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceProof(deal.id, 'proof_approved')}
                        className="rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-700"
                      >
                        {t.approveCustomProofBtn}
                      </button>
                    )}
                    {deal.customProofStatus === 'proof_approved' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceProof(deal.id, 'in_production')}
                        className="rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700"
                      >
                        {t.storeStartProdBtn}
                      </button>
                    )}
                    {deal.customProofStatus === 'in_production' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceProof(deal.id, 'ready_to_ship')}
                        className="rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-700"
                      >
                        {t.storeMarkReadyBtn}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {deal.status === 'inEscrow' && (
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <InsuranceCalculator
                    t={t}
                    currency={currency}
                    declaredValueUSD={deal.amountUSD}
                    defaultRegion={deal.insuranceQuote?.region ?? storeProfile.defaultShippingRegion}
                    defaultTier={deal.insuranceQuote?.tier}
                    seedRef={deal.id}
                    compact
                    onQuoteChange={(quote) =>
                      setShippedQuoteMap((prev) => ({ ...prev, [deal.id]: quote }))
                    }
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={trackingMap[deal.id] || ''}
                      onChange={(e) =>
                        setTrackingMap((prev) => ({ ...prev, [deal.id]: e.target.value }))
                      }
                      placeholder={t.trackingPlaceholder}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onMarkShipped(
                          deal.id,
                          trackingMap[deal.id] || `KV-TRK-${Math.floor(1000 + Math.random() * 8999)}`,
                          shippedQuoteMap[deal.id]
                        )
                      }
                      className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      {t.markShippedBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDisputeProtocol(deal)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <Scale className="h-3.5 w-3.5" />
                      <span>{t.disputeProtocolBtn}</span>
                    </button>
                  </div>
                </div>
              )}

              {(() => {
                const isActive =
                  deal.status === 'inEscrow' ||
                  deal.status === 'shipped' ||
                  deal.status === 'inspection';
                if (!isActive && !deal.assignedInspectorId) return null;
                const selectedId =
                  inspectorMap[deal.id] ??
                  deal.assignedInspectorId ??
                  specialists[0]?.entityId ??
                  '';
                const selectedSpec = specialists.find((s) => s.entityId === selectedId);
                const selectedLabel =
                  selectedSpec?.fullName ??
                  (selectedId === deal.storeId ? `Seller / Self (${deal.storeId})` : selectedId);
                const coi = selectedId
                  ? canAssignInspector(deal.storeId, selectedId)
                  : { allowed: false, reason: 'Select an independent inspector.' };

                return (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                        <ShieldCheck className="h-4 w-4 text-indigo-600" />
                        <span>{t.escInspectorSectionTitle}</span>
                      </span>
                      {deal.assignedInspectorId && (
                        <span
                          className="rounded-lg bg-emerald-100 px-2 py-0.5 font-mono-code text-[11px] font-semibold text-emerald-900"
                          dir="ltr"
                        >
                          {t.escAssignedLabel} {deal.assignedInspectorId}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={selectedId}
                          onChange={(e) =>
                            setInspectorMap((prev) => ({ ...prev, [deal.id]: e.target.value }))
                          }
                          className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                        >
                          <option value={deal.storeId}>
                            {t.escSellerSelfLabel} ({deal.storeId}) — COI
                          </option>
                          {specialists.map((spec) => (
                            <option key={spec.id} value={spec.entityId}>
                              {spec.fullName} ({spec.entityId} · {spec.role})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (!coi.allowed) {
                              onNotify(
                                coi.reason || 'Conflict-of-interest lock prevented assignment.',
                                'error'
                              );
                              return;
                            }
                            onAssignInspector?.(deal.id, selectedId, selectedLabel);
                          }}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            coi.allowed
                              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {t.escAssignInspectorBtn}
                        </button>
                      </div>
                    )}
                    {isActive && !coi.allowed && coi.reason && (
                      <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-900">
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                        <span>{coi.reason}</span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}

      {/* 5. FINANCIAL LEDGER & PAYOUTS */}
      {subTab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-600">
              <p className="font-semibold text-slate-900">{storeProfile.payoutMethodLabel}</p>
              <p className="mt-0.5">
                {t.storePlatformFeeLabel}: {storeProfile.platformFeePercent}%
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportLedgerCsv}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.storeExportCsvBtn}</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold text-start">ID</th>
                  <th className="px-4 py-3 font-semibold text-start">{t.storeItemTitleLabel}</th>
                  <th className="px-4 py-3 font-semibold text-start">{t.storeLedgerDept}</th>
                  <th className="px-4 py-3 font-semibold text-end">{t.storeLedgerGross}</th>
                  <th className="px-4 py-3 font-semibold text-end">{t.storeLedgerDiscount}</th>
                  <th className="px-4 py-3 font-semibold text-end">{t.storeLedgerFee}</th>
                  <th className="px-4 py-3 font-semibold text-end">{t.storeLedgerNet}</th>
                  <th className="px-4 py-3 font-semibold text-start">{t.storeLedgerStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {financials.ledgerRows.map((row) => (
                  <tr key={row.dealId} className="hover:bg-slate-50">
                    <td className="font-mono-code px-4 py-3 font-semibold text-slate-900" dir="ltr">
                      {row.dealId}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{row.itemTitle}</td>
                    <td className="px-4 py-3 uppercase text-indigo-700 font-medium">
                      {row.department}
                    </td>
                    <td className="px-4 py-3 text-end tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(row.grossUSD, currency)}
                    </td>
                    <td className="px-4 py-3 text-end text-emerald-700 tabular-nums" dir="ltr">
                      -{formatMoneyFromUSD(row.discountUSD, currency)}
                    </td>
                    <td className="px-4 py-3 text-end text-slate-500 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(row.feeUSD, currency)}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(row.netUSD, currency)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{t.escrowStatuses[row.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. COUPONS */}
      {subTab === 'coupons' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCoupon}
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <Tag className="h-4 w-4 text-indigo-600" />
              <span>{t.storeCouponCreateBtn}</span>
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.storeCouponCodeLabel}
              </label>
              <input
                type="text"
                required
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                placeholder="PURIM20"
                className="font-mono-code mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs uppercase text-slate-900"
                dir="ltr"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeCouponTypeLabel}
                </label>
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed_usd')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="percent">%</option>
                  <option value="fixed_usd">USD $</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeCouponValueLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.storeCouponMinOrderLabel}
              </label>
              <input
                type="number"
                min={0}
                value={newCouponMinOrder}
                onChange={(e) => setNewCouponMinOrder(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {t.storeCouponCreateBtn}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {coupons.map((cpn) => (
              <div
                key={cpn.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="font-mono-code text-sm font-bold text-slate-950" dir="ltr">
                    {cpn.code}
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums" dir="ltr">
                    {cpn.type === 'percent' ? `${cpn.value}% OFF` : `$${cpn.value} USD OFF`} · Min $
                    {cpn.minOrderUSD} · Used {cpn.usedCount}/{cpn.maxUses}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCoupon(cpn.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      cpn.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cpn.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCoupon(cpn.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. SEASONAL BANNERS & HOLIDAY MANAGER */}
      {subTab === 'banners' && (
        <div className="space-y-6">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <Calendar className="h-4 w-4 text-indigo-600" />
                <span>{t.bannerPreviewNotice}</span>
              </span>
              {previewBannerId && (
                <button
                  type="button"
                  onClick={() => setPreviewBannerId(null)}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Reset Preview
                </button>
              )}
            </div>
            <SeasonalBanner
              t={t}
              banners={seasonalBanners}
              mediaAssets={mediaAssets}
              observanceRegion={observanceRegion}
              previewBannerId={previewBannerId}
              onNavigateTarget={() => {}}
              onCopyCoupon={(code) => {
                navigator.clipboard?.writeText(code);
                onNotify(t.toastCopied, 'success');
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {seasonalBanners.map((banner) => (
              <div
                key={banner.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs font-semibold text-indigo-700">
                      {t.holidayNames[banner.holidayKey] || banner.holidayKey}
                    </div>
                    <div className="font-mono-code text-[11px] text-slate-400" dir="ltr">
                      {banner.id}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewBannerId(banner.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={banner.enabled}
                        onChange={(e) =>
                          onUpdateSeasonalBanner(banner.id, { enabled: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      />
                      <span>{t.bannerEnabledLabel}</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.bannerHeadlineLabel}
                  </label>
                  <input
                    type="text"
                    value={banner.headline}
                    onChange={(e) =>
                      onUpdateSeasonalBanner(banner.id, { headline: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.bannerSubtitleLabel}
                  </label>
                  <input
                    type="text"
                    value={banner.subtitle}
                    onChange={(e) =>
                      onUpdateSeasonalBanner(banner.id, { subtitle: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.bannerCtaLabel}
                    </label>
                    <input
                      type="text"
                      value={banner.ctaLabel}
                      onChange={(e) =>
                        onUpdateSeasonalBanner(banner.id, { ctaLabel: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.bannerCouponLabel}
                    </label>
                    <select
                      value={banner.couponCode || ''}
                      onChange={(e) =>
                        onUpdateSeasonalBanner(banner.id, {
                          couponCode: e.target.value || undefined,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      <option value="">—</option>
                      {coupons.map((c) => (
                        <option key={c.id} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.bannerLeadDaysLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={banner.leadDaysBefore}
                      onChange={(e) =>
                        onUpdateSeasonalBanner(banner.id, {
                          leadDaysBefore: Math.max(1, Number(e.target.value) || 45),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-700">
                    {t.bannerCustomImageLabel}
                  </p>
                  <MediaUploadManager
                    t={t}
                    purpose="store_banner"
                    storeId={storeProfile.id}
                    entityId={banner.id}
                    maxItems={1}
                    assets={mediaAssets}
                    assetIds={banner.customBannerAssetId ? [banner.customBannerAssetId] : []}
                    onChangeAssetIds={(ids) =>
                      onUpdateSeasonalBanner(banner.id, { customBannerAssetId: ids[0] })
                    }
                    onAddAssets={onAddMediaAssets}
                    onUpdateAsset={onUpdateMediaAsset}
                    onRemoveAsset={onRemoveMediaAsset}
                    onNotify={onNotify}
                  />
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onPromoteHolidayInBot(banner.holidayKey)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    <span>{t.holidayGeneratePromoBtn}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7B. TORAH CROWDFUNDING CAMPAIGNS (MODULE K) */}
      {subTab === 'torah_campaigns' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateTorahCampaignForm}
            className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-4"
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <ScrollText className="h-4 w-4 text-indigo-600" />
              <span>{t.torahCreateCampaignBtn}</span>
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.storeItemTitleLabel}
              </label>
              <input
                type="text"
                required
                value={newCampTitle}
                onChange={(e) => setNewCampTitle(e.target.value)}
                placeholder="Ashdod Unity Sefer Torah 5788"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.bannerSubtitleLabel}
              </label>
              <input
                type="text"
                value={newCampSubtitle}
                onChange={(e) => setNewCampSubtitle(e.target.value)}
                placeholder="Sephardic Ari Script · Escrow Milestones"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.torahTargetLabel} (USD)
              </label>
              <input
                type="number"
                min={1000}
                required
                value={newCampTargetUSD}
                onChange={(e) => setNewCampTargetUSD(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
              />
            </div>
            <div>
              <MediaUploadManager
                t={t}
                purpose="campaign_cover"
                storeId={storeProfile.id}
                entityId="new-torah-campaign"
                maxItems={1}
                assets={mediaAssets}
                assetIds={newCampCoverIds}
                onChangeAssetIds={setNewCampCoverIds}
                onAddAssets={onAddMediaAssets}
                onUpdateAsset={onUpdateMediaAsset}
                onRemoveAsset={onRemoveMediaAsset}
                onNotify={onNotify}
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {t.torahCreateCampaignBtn}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-8">
            {torahCampaigns.map((camp) => {
              const prog = computeCampaignProgress(camp);
              return (
                <div
                  key={camp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <p className="font-mono-code text-xs text-indigo-700 font-semibold" dir="ltr">
                        {camp.id} · {t.torahStages[camp.stage] || camp.stage}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-slate-950">{camp.title}</h3>
                      <p className="text-xs text-slate-500">{camp.subtitle}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onAdvanceTorahStage(camp.id)}
                        className="rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {t.torahAdvanceStageBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          exportRowsToCsv(
                            `torah-donors-${camp.id}.csv`,
                            ['Cert ID', 'Donor', 'Honoree', 'Kind', 'USD', 'Status', 'Date'],
                            camp.donorWall.map((d) => [
                              d.certificateId,
                              d.donorName,
                              d.honoreeName,
                              d.dedicationKind,
                              d.totalUSD,
                              d.confirmationStatus,
                              d.createdAt.slice(0, 10),
                            ])
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{t.storeExportCsvBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPromoteTorahCampaignInBot(camp.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        <span>{t.storePromoteBotBtn}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(camp.raisedUSD, currency)} /{' '}
                        {formatMoneyFromUSD(camp.targetUSD, currency)}
                      </span>
                      <span className="text-indigo-700 tabular-nums" dir="ltr">
                        {prog.percentFunded.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${Math.min(100, prog.percentFunded)}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700">
                      {t.torahDonorWallTitle} ({camp.donorWall.length})
                    </p>
                    {camp.donorWall.slice(0, 6).map((donor) => (
                      <div
                        key={donor.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-mono-code font-bold text-slate-900" dir="ltr">
                            {donor.certificateId}
                          </span>{' '}
                          · <span className="font-medium text-slate-800">{donor.donorName}</span> —{' '}
                          <span className="text-slate-600">{donor.honoreeName}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-semibold text-slate-900 tabular-nums" dir="ltr">
                            {formatMoneyFromUSD(donor.totalUSD, currency)}
                          </span>
                          {donor.confirmationStatus === 'pending_sofer_confirmation' ? (
                            <button
                              type="button"
                              onClick={() => onConfirmTorahAllocation(camp.id, donor.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>{t.torahConfirmAllocationBtn}</span>
                            </button>
                          ) : (
                            <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              {t.torahCertSoferConfirmed}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. SETTINGS & STORAGE */}
      {subTab === 'settings' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{t.storePlatformFeeLabel}</span>
                <span className="font-mono-code text-indigo-700 tabular-nums" dir="ltr">
                  {storeProfile.platformFeePercent}%
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={storeProfile.platformFeePercent}
                onChange={(e) =>
                  onUpdateStoreProfile({ platformFeePercent: Number(e.target.value) })
                }
                className="mt-2 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.storeInspectionWindowLabel}
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={storeProfile.defaultInspectionDays}
                onChange={(e) =>
                  onUpdateStoreProfile({ defaultInspectionDays: Number(e.target.value) || 7 })
                }
                className="mt-1 w-32 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onResetDemo}
                className="rounded-xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                {t.resetDemoData}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
              <Database className="h-4 w-4 text-indigo-600" />
              <span>{t.storeStorageBackendTitle}</span>
            </div>
            <p className="text-xs text-slate-600">
              Active Provider:{' '}
              <span className="font-mono-code font-semibold text-slate-900" dir="ltr">
                {activeProvider === 'local' ? 'local (IndexedDB Demo)' : activeProvider}
              </span>
            </p>
            <p className="font-mono-code text-xs text-slate-500 tabular-nums" dir="ltr">
              {storageStats.count} stored media asset(s) · {formatBytes(storageStats.totalBytes)}
            </p>
            <button
              type="button"
              onClick={() => setShowStorageDocs(true)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              {t.storeViewSqlRulesBtn}
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Listing Modal with Embedded MediaUploadManager */}
      {listingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setListingModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleSaveListing(e)}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-950">
                {editingItemId ? t.storeEditListingTitle : t.storeCreateListingTitle}
              </h2>
              <button
                type="button"
                onClick={() => setListingModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() =>
                    setFormState((s) => ({ ...s, department: 'stam', category: 'Mezuzah' }))
                  }
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                    formState.department === 'stam'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  {t.storeDeptStam}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormState((s) => ({ ...s, department: 'judaica', category: 'TorahMantle' }))
                  }
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                    formState.department === 'judaica'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  {t.storeDeptJudaica}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.storeItemTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.storeItemCategoryLabel}
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  >
                    {formState.department === 'stam'
                      ? stamCategoryOptions.map((c) => (
                          <option key={c} value={c}>
                            {t.stamCategories[c]}
                          </option>
                        ))
                      : judaicaCategoryOptions.map((c) => (
                          <option key={c} value={c}>
                            {t.judaicaCategories[c]}
                          </option>
                        ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.storeItemPriceLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formState.priceUSD}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, priceUSD: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.storeItemStockLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formState.stockQty}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, stockQty: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.storeItemDimensionsLabel}
                  </label>
                  <input
                    type="text"
                    value={formState.dimensions}
                    onChange={(e) => setFormState((s) => ({ ...s, dimensions: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              {formState.department === 'judaica' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.storeItemMaterialLabel}
                    </label>
                    <select
                      value={formState.material}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          material: e.target.value as JudaicaMaterial,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      {(Object.keys(t.judaicaMaterials) as JudaicaMaterial[]).map((mat) => (
                        <option key={mat} value={mat}>
                          {t.judaicaMaterials[mat]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.storeItemTraditionLabel}
                    </label>
                    <select
                      value={formState.tradition}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          tradition: e.target.value as JudaicaTradition,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      {(Object.keys(t.judaicaTraditions) as JudaicaTradition[]).map((tr) => (
                        <option key={tr} value={tr}>
                          {t.judaicaTraditions[tr]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.storeItemCustomizationLabel}
                    </label>
                    <select
                      value={formState.customizationAllowed}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          customizationAllowed: e.target.value as
                            | 'none'
                            | 'embroidery'
                            | 'engraving'
                            | 'both',
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      <option value="none">None</option>
                      <option value="embroidery">{t.studioEmbroideryMode}</option>
                      <option value="engraving">{t.studioEngravingMode}</option>
                      <option value="both">Both</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeItemCertifierLabel}
                </label>
                <input
                  type="text"
                  value={formState.certifierName}
                  onChange={(e) => setFormState((s) => ({ ...s, certifierName: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.storeItemDescriptionLabel}
                </label>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              {activeCustomTypes.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.schemaTypesTab}
                  </label>
                  <select
                    value={formState.customTypeId || ''}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        customTypeId: e.target.value || undefined,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="">—</option>
                    {activeCustomTypes.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {resolveTrilingualLabel(pt.labels, language)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeStoreFields.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-indigo-800">
                      {t.schemaCustomFieldsSection}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenSchemaBuilder('store')}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      {t.schemaBuilderBtn}
                    </button>
                  </div>
                  <DynamicFieldRenderer
                    t={t}
                    language={language}
                    currency={currency}
                    fields={activeStoreFields}
                    values={formState.customFieldValues || {}}
                    mode="edit"
                    includePrivate={true}
                    storeId={storeProfile.id}
                    entityId={editingItemId || 'new-item'}
                    mediaAssets={mediaAssets}
                    onChange={(key, val) =>
                      setFormState((s) => ({
                        ...s,
                        customFieldValues: { ...(s.customFieldValues || {}), [key]: val },
                      }))
                    }
                    onAddMediaAssets={onAddMediaAssets}
                    onUpdateMediaAsset={onUpdateMediaAsset}
                    onRemoveMediaAsset={onRemoveMediaAsset}
                    onNotify={onNotify}
                  />
                </div>
              )}

              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-800">{t.storeItemPhotosLabel}</p>
                <MediaUploadManager
                  t={t}
                  purpose="product_photo"
                  storeId={storeProfile.id}
                  entityId={editingItemId || 'new-item'}
                  maxItems={6}
                  assets={mediaAssets}
                  assetIds={formState.mediaAssetIds}
                  onChangeAssetIds={(ids) => setFormState((s) => ({ ...s, mediaAssetIds: ids }))}
                  onAddAssets={onAddMediaAssets}
                  onUpdateAsset={onUpdateMediaAsset}
                  onRemoveAsset={onRemoveMediaAsset}
                  onNotify={onNotify}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setListingModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Packing Slip Modal */}
      {packingSlipDeal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setPackingSlipDeal(null)}
        >
          <div
            className="print-only-sheet w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold text-indigo-700">{storeProfile.name}</p>
                <h2 className="text-base font-bold text-slate-950">{t.storePackingSlipTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setPackingSlipDeal(null)}
                className="no-print rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs space-y-1.5 text-slate-700">
              <p>
                <strong>Deal ID:</strong>{' '}
                <span className="font-mono-code" dir="ltr">
                  {packingSlipDeal.id}
                </span>
              </p>
              <p>
                <strong>{t.buyerNameLabel}:</strong> {packingSlipDeal.buyerName}
              </p>
              <p>
                <strong>Item:</strong> {packingSlipDeal.itemTitle}
              </p>
              {packingSlipDeal.bundleItems?.map((b) => (
                <div
                  key={`${b.itemId}-${b.customSpec?.mode || 'std'}-${b.customSpec?.dedicationText || 'plain'}-${b.qty}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 mt-2"
                >
                  <p className="font-semibold">
                    {b.title} ×{b.qty}
                  </p>
                  {b.customSpec && (
                    <div className="mt-1 space-y-0.5 text-slate-600">
                      <p>Mode: {b.customSpec.mode}</p>
                      <p>Text: {b.customSpec.dedicationText || '—'}</p>
                      <p>
                        Dimensions: {b.customSpec.customHeightCm || '-'} ×{' '}
                        {b.customSpec.customWidthCm || b.customSpec.customDiameterCm || '-'} cm
                      </p>
                      {b.customSpec.giftWrap && (
                        <p>Gift Card: {b.customSpec.giftCardMessage || 'Included'}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="no-print flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{t.certPrintBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Storage SQL & Firebase Rules Modal */}
      {showStorageDocs && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setShowStorageDocs(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-950">{t.storeStorageBackendTitle}</h2>
              <button
                type="button"
                onClick={() => setShowStorageDocs(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Full production schemas are included in{' '}
              <code className="font-mono-code bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">
                docs/storage/supabase-storage.sql
              </code>{' '}
              and{' '}
              <code className="font-mono-code bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">
                docs/storage/firebase-storage.rules
              </code>
              . Set{' '}
              <code className="font-mono-code bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">
                VITE_STORAGE_PROVIDER=supabase
              </code>{' '}
              or{' '}
              <code className="font-mono-code bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">
                firebase
              </code>{' '}
              when ready to connect cloud buckets.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

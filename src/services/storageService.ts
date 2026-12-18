import {
  SEED_BUSINESS_TRANSACTIONS,
  SEED_CHARITY_APPEALS,
  SEED_COUPONS,
  SEED_CUSTOM_SCHEMAS_BY_ROLE,
  SEED_ESCROW_DEALS,
  SEED_MAASER_RECIPIENTS,
  SEED_MAASER_TRANSFERS,
  SEED_MARKET_ITEMS,
  SEED_MARKETING_CAMPAIGNS,
  SEED_RESELLER_LOTS,
  SEED_SEASONAL_BANNERS,
  SEED_STORE_PROFILE,
  SEED_TORAH_CAMPAIGNS,
  SEED_TORAH_EVENT_PROVIDERS,
} from '../data/seedData';
import type {
  BusinessRole,
  BusinessTransaction,
  CharityAppeal,
  Currency,
  CustomRoleSchema,
  DisputeCase,
  EscrowDeal,
  JudaicaCartItem,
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
  TorahCampaign,
  TorahEventProvider,
} from '../types';
import { clearAllIndexedDbMedia } from '../utils/indexedDbMedia';

const STORAGE_KEY = 'kedushavault_p1_state_v1';

export interface PersistedAppState {
  version: number;
  language: Language;
  currency: Currency;
  observanceRegion: ObservanceRegion;
  storeProfile: StoreProfile;
  items: MarketItem[];
  coupons: StoreCoupon[];
  deals: EscrowDeal[];
  cart: JudaicaCartItem[];
  watchlistIds: string[];
  campaigns: MarketingCampaign[];
  mediaAssets: MediaAsset[];
  ocrReports: OcrVerificationResult[];
  disputes: DisputeCase[];
  seasonalBanners: StoreSeasonalBanner[];
  // Phase 3
  torahCampaigns: TorahCampaign[];
  activeBusinessRole: BusinessRole;
  businessTransactions: BusinessTransaction[];
  resellerLots: ResellerInventoryLot[];
  customSchemasByRole: Record<BusinessRole, CustomRoleSchema>;
  maaserRatePercent: number;
  maaserRecipients: MaaserRecipient[];
  maaserTransfers: MaaserTransfer[];
  charityAppeals: CharityAppeal[];
  torahEventProviders: TorahEventProvider[];
}

export function getDefaultAppState(): PersistedAppState {
  return {
    version: 3,
    language: 'ka', // Georgian is the default initial language
    currency: 'USD',
    observanceRegion: 'diaspora',
    storeProfile: { ...SEED_STORE_PROFILE },
    items: SEED_MARKET_ITEMS.map((item) => ({
      ...item,
      mediaAssetIds: [...item.mediaAssetIds],
      provenance: [...item.provenance],
    })),
    coupons: SEED_COUPONS.map((c) => ({ ...c })),
    deals: SEED_ESCROW_DEALS.map((d) => ({
      ...d,
      auditLog: [...d.auditLog],
    })),
    cart: [],
    watchlistIds: ['KV-101', 'JD-201'],
    campaigns: SEED_MARKETING_CAMPAIGNS.map((c) => ({ ...c })),
    mediaAssets: [],
    ocrReports: [],
    disputes: [],
    seasonalBanners: SEED_SEASONAL_BANNERS.map((b) => ({ ...b })),
    torahCampaigns: SEED_TORAH_CAMPAIGNS.map((c) => ({
      ...c,
      tiers: c.tiers.map((t) => ({ ...t })),
      parashaSlots: c.parashaSlots.map((p) => ({ ...p })),
      donorWall: c.donorWall.map((d) => ({ ...d, lines: d.lines.map((l) => ({ ...l })) })),
    })),
    activeBusinessRole: 'store',
    businessTransactions: SEED_BUSINESS_TRANSACTIONS.map((tx) => ({ ...tx })),
    resellerLots: SEED_RESELLER_LOTS.map((lot) => ({ ...lot })),
    customSchemasByRole: {
      sofer: {
        ...SEED_CUSTOM_SCHEMAS_BY_ROLE.sofer,
        productTypes: SEED_CUSTOM_SCHEMAS_BY_ROLE.sofer.productTypes.map((p) => ({ ...p })),
        fields: SEED_CUSTOM_SCHEMAS_BY_ROLE.sofer.fields.map((f) => ({ ...f })),
      },
      store: {
        ...SEED_CUSTOM_SCHEMAS_BY_ROLE.store,
        productTypes: SEED_CUSTOM_SCHEMAS_BY_ROLE.store.productTypes.map((p) => ({ ...p })),
        fields: SEED_CUSTOM_SCHEMAS_BY_ROLE.store.fields.map((f) => ({ ...f })),
      },
      reseller: {
        ...SEED_CUSTOM_SCHEMAS_BY_ROLE.reseller,
        productTypes: SEED_CUSTOM_SCHEMAS_BY_ROLE.reseller.productTypes.map((p) => ({ ...p })),
        fields: SEED_CUSTOM_SCHEMAS_BY_ROLE.reseller.fields.map((f) => ({ ...f })),
      },
    },
    maaserRatePercent: 10,
    maaserRecipients: SEED_MAASER_RECIPIENTS.map((r) => ({ ...r })),
    maaserTransfers: SEED_MAASER_TRANSFERS.map((tx) => ({ ...tx })),
    charityAppeals: SEED_CHARITY_APPEALS.map((a) => ({
      ...a,
      donations: a.donations.map((d) => ({ ...d })),
    })),
    torahEventProviders: SEED_TORAH_EVENT_PROVIDERS.map((p) => ({
      ...p,
      serviceCities: [...p.serviceCities],
      availableDates: [...p.availableDates],
      packages: p.packages.map((pkg) => ({ ...pkg })),
      portfolioAssetIds: [...p.portfolioAssetIds],
    })),
  };
}

export function loadAppState(): PersistedAppState {
  if (typeof window === 'undefined') return getDefaultAppState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultAppState();
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    const defaults = getDefaultAppState();
    return {
      version: 3,
      language:
        parsed.language === 'ka' || parsed.language === 'en' || parsed.language === 'he'
          ? parsed.language
          : 'ka',
      currency:
        parsed.currency === 'USD' || parsed.currency === 'ILS' || parsed.currency === 'GEL'
          ? parsed.currency
          : 'USD',
      observanceRegion:
        parsed.observanceRegion === 'israel' || parsed.observanceRegion === 'diaspora'
          ? parsed.observanceRegion
          : 'diaspora',
      storeProfile: parsed.storeProfile
        ? { ...defaults.storeProfile, ...parsed.storeProfile }
        : defaults.storeProfile,
      items: Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : defaults.items,
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : defaults.coupons,
      deals: Array.isArray(parsed.deals) ? parsed.deals : defaults.deals,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      watchlistIds: Array.isArray(parsed.watchlistIds)
        ? parsed.watchlistIds
        : defaults.watchlistIds,
      campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : defaults.campaigns,
      mediaAssets: Array.isArray(parsed.mediaAssets) ? parsed.mediaAssets : [],
      ocrReports: Array.isArray(parsed.ocrReports) ? parsed.ocrReports : [],
      disputes: Array.isArray(parsed.disputes) ? parsed.disputes : [],
      seasonalBanners:
        Array.isArray(parsed.seasonalBanners) && parsed.seasonalBanners.length > 0
          ? parsed.seasonalBanners
          : defaults.seasonalBanners,
      torahCampaigns:
        Array.isArray(parsed.torahCampaigns) && parsed.torahCampaigns.length > 0
          ? parsed.torahCampaigns
          : defaults.torahCampaigns,
      activeBusinessRole:
        parsed.activeBusinessRole === 'sofer' ||
        parsed.activeBusinessRole === 'store' ||
        parsed.activeBusinessRole === 'reseller'
          ? parsed.activeBusinessRole
          : 'store',
      businessTransactions:
        Array.isArray(parsed.businessTransactions) && parsed.businessTransactions.length > 0
          ? parsed.businessTransactions
          : defaults.businessTransactions,
      resellerLots:
        Array.isArray(parsed.resellerLots) && parsed.resellerLots.length > 0
          ? parsed.resellerLots
          : defaults.resellerLots,
      customSchemasByRole: parsed.customSchemasByRole
        ? {
            sofer: parsed.customSchemasByRole.sofer || defaults.customSchemasByRole.sofer,
            store: parsed.customSchemasByRole.store || defaults.customSchemasByRole.store,
            reseller: parsed.customSchemasByRole.reseller || defaults.customSchemasByRole.reseller,
          }
        : defaults.customSchemasByRole,
      maaserRatePercent:
        typeof parsed.maaserRatePercent === 'number' && parsed.maaserRatePercent > 0
          ? parsed.maaserRatePercent
          : 10,
      maaserRecipients:
        Array.isArray(parsed.maaserRecipients) && parsed.maaserRecipients.length > 0
          ? parsed.maaserRecipients
          : defaults.maaserRecipients,
      maaserTransfers: Array.isArray(parsed.maaserTransfers)
        ? parsed.maaserTransfers
        : defaults.maaserTransfers,
      charityAppeals:
        Array.isArray(parsed.charityAppeals) && parsed.charityAppeals.length > 0
          ? parsed.charityAppeals
          : defaults.charityAppeals,
      torahEventProviders:
        Array.isArray(parsed.torahEventProviders) && parsed.torahEventProviders.length > 0
          ? parsed.torahEventProviders
          : defaults.torahEventProviders,
    };
  } catch {
    return getDefaultAppState();
  }
}

export function saveAppState(state: PersistedAppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota guard
  }
}

export async function resetAllDemoData(): Promise<PersistedAppState> {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  await clearAllIndexedDbMedia();
  const fresh = getDefaultAppState();
  saveAppState(fresh);
  return fresh;
}


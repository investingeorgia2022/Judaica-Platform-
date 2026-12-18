export type Language = 'ka' | 'en' | 'he';
export type Currency = 'USD' | 'ILS' | 'GEL';
export type Department = 'stam' | 'judaica';
export type ObservanceRegion = 'israel' | 'diaspora';

export type ActiveTab =
  | 'marketplace'
  | 'judaica'
  | 'calendar'
  | 'campaigns'
  | 'escrow'
  | 'registry'
  | 'dashboard'
  | 'store'
  | 'bot'
  | 'business'
  | 'maaser'
  | 'appeals'
  | 'events'
  | 'lifecycle'
  | 'commission'
  | 'trust'
  | 'compliance'
  | 'auctions'
  | 'gabbai'
  | 'specialists'
  | 'heirloom';

export type HubSection = 'buyer' | 'store' | 'business' | 'maaser' | 'bot';
export type BusinessRole = 'sofer' | 'store' | 'reseller';
export type StorageProvider = 'local' | 'supabase' | 'firebase';

export type MediaPurpose =
  | 'product_photo'
  | 'store_logo'
  | 'store_banner'
  | 'certificate_scan'
  | 'dispute_evidence'
  | 'campaign_cover'
  | 'manuscript_scan'
  | 'journal_column'
  | 'heirloom_media'
  | 'appeal_cover'
  | 'event_portfolio';

export interface MediaAsset {
  id: string;
  ownerStoreId?: string;
  purpose: MediaPurpose;
  visibility: 'public' | 'private';
  provider: StorageProvider;
  bucket: string;
  storagePath: string;
  publicUrl?: string;
  localIndexedDbKey?: string;
  mimeType: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  width?: number;
  height?: number;
  sha256: string;
  caption?: string;
  isPrimary?: boolean;
  createdAt: string;
}

export type StamCategory = 'Mezuzah' | 'Tefillin' | 'Megillah' | 'SeferTorah' | 'Inspection';

export type JudaicaGroup =
  | 'torah_synagogue'
  | 'cases_covers'
  | 'shabbat_havdalah'
  | 'holidays'
  | 'everyday_gifts';

export type JudaicaCategory =
  | 'TorahMantle'
  | 'TorahHardCase'
  | 'TorahCrown'
  | 'TorahFinials'
  | 'TorahBreastplate'
  | 'TorahYad'
  | 'TorahGartel'
  | 'Parochet'
  | 'BimahCover'
  | 'MegillahCase'
  | 'MezuzahCase'
  | 'TallitTefillinBag'
  | 'KiddushCup'
  | 'Candlesticks'
  | 'HavdalahSet'
  | 'ChallahSet'
  | 'NetilatCup'
  | 'Hanukkiah'
  | 'SederPlate'
  | 'EtrogBox'
  | 'Shofar'
  | 'TallitTzitzit'
  | 'Kippah'
  | 'SiddurCover'
  | 'TzedakahBox'
  | 'WallArtGift';

export type ItemCategory = StamCategory | JudaicaCategory | string;

export type JudaicaMaterial =
  | 'velvet_silk'
  | 'sterling_925'
  | 'silver_plated'
  | 'olive_wood'
  | 'jerusalem_stone'
  | 'brass_pewter'
  | 'genuine_leather'
  | 'anodized_aluminum'
  | 'crystal_glass'
  | 'ceramic'
  | 'natural_horn';

export type JudaicaTradition =
  | 'ashkenazi'
  | 'sephardi_mizrahi'
  | 'chassidic'
  | 'modern_universal';

export type CustomizationMode = 'none' | 'embroidery' | 'engraving' | 'both';

export type CustomProofStatus =
  | 'not_required'
  | 'pending_proof'
  | 'proof_approved'
  | 'in_production'
  | 'ready_to_ship';

export type FabricColor = 'navy' | 'burgundy' | 'ivory' | 'emerald' | 'obsidian';
export type ThreadColor = 'gold' | 'silver' | 'white' | 'royal_blue';
export type PersonalizationFontStyle = 'classic_hebrew' | 'traditional_script' | 'modern_sans';

export interface JudaicaCustomSpec {
  mode: 'embroidery' | 'engraving';
  dedicationText: string;
  fontStyle: PersonalizationFontStyle;
  fabricColor?: FabricColor;
  threadColor?: ThreadColor;
  customHeightCm?: number;
  customDiameterCm?: number;
  customWidthCm?: number;
  giftWrap: boolean;
  giftCardMessage?: string;
  additionalFeeUSD: number;
  estimatedLeadDays: string;
}

export type SeasonalTag =
  | 'purim'
  | 'pesach'
  | 'hanukkah'
  | 'rosh_hashanah'
  | 'shabbat'
  | 'wedding'
  | 'synagogue'
  | 'shavuot'
  | 'sukkot';

export type JudaicaArtworkVariant =
  | 'torah_mantle'
  | 'torah_tik'
  | 'megillah_silver'
  | 'megillah_wood'
  | 'mezuzah_stone'
  | 'tallit_bag'
  | 'torah_crown'
  | 'parochet'
  | 'kiddush_cup'
  | 'havdalah_set'
  | 'hanukkiah'
  | 'seder_plate'
  | 'etrog_box'
  | 'siddur_cover'
  | 'judaica_generic';

export interface JudaicaItemMeta {
  group: JudaicaGroup;
  material: JudaicaMaterial;
  hallmarkOrGrade?: string;
  tradition: JudaicaTradition;
  madeToOrder: boolean;
  leadTimeLabel: string;
  customizationAllowed: CustomizationMode;
  embroideryBaseFeeUSD?: number;
  engravingBaseFeeUSD?: number;
  giftWrapFeeUSD?: number;
  compatibleScrollSizeCm?: string;
  seasonalTag?: SeasonalTag;
  artworkVariant: JudaicaArtworkVariant | string;
}

export type InventoryStatus = 'available' | 'lowStock' | 'reserved' | 'sold' | 'draft';

export type EscrowStatus =
  | 'inEscrow'
  | 'shipped'
  | 'inspection'
  | 'completed'
  | 'disputed'
  | 'refunded';

export type ShippingRegion =
  | 'domestic_il'
  | 'israel_georgia'
  | 'israel_us_eu'
  | 'international';

export type InsuranceTier = 'standard' | 'enhanced' | 'vault_door_to_door';

export interface StoreProfile {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  bio: string;
  location: string;
  credentialLabel: string;
  verified: boolean;
  logoAssetId?: string;
  bannerAssetId?: string;
  contactWhatsapp: string;
  contactTelegram: string;
  accentTheme: 'indigo_gold' | 'emerald_gold' | 'obsidian_silver';
  defaultShippingRegion: ShippingRegion;
  defaultInspectionDays: number;
  platformFeePercent: number;
  payoutMethodLabel: string;
  operatingHours: string;
  autoInsurancePreview: boolean;
  createdAt: string;
}

export interface StoreCoupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed_usd';
  value: number;
  minOrderUSD: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface JudaicaCartItem {
  cartLineId: string;
  itemId: string;
  storeId: string;
  title: string;
  unitPriceUSD: number;
  quantity: number;
  customSpec?: JudaicaCustomSpec;
  lineTotalUSD: number;
}

export interface ProvenanceEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  notes: string;
  hash: string;
}

export interface MarketItem {
  id: string;
  sku?: string;
  department: Department;
  storeId: string;
  title: string;
  seller: string;
  sellerVerified: boolean;
  category: ItemCategory;
  customTypeId?: string;
  customFieldValues?: Record<string, unknown>;
  scriptStyle?: string;
  dimensions: string;
  priceUSD: number;
  costBasisUSD?: number;
  stockQty: number;
  mediaAssetIds: string[];
  hash: string;
  shortHash: string;
  certified: boolean;
  certifierName: string;
  certificateKind: 'stam_kashrut' | 'judaica_artisan_hallmark';
  inspectionDate: string;
  description: string;
  status: InventoryStatus;
  provenance: ProvenanceEvent[];
  ocrVerified?: boolean;
  judaicaMeta?: JudaicaItemMeta;
  inspectionPreviewMeta?: {
    linesCount?: number;
    parchmentGrade?: string;
    inkType?: string;
  };
}

export interface EscrowBundleItem {
  itemId: string;
  title: string;
  qty: number;
  unitPriceUSD: number;
  customSpec?: JudaicaCustomSpec;
}

export interface InsuranceQuote {
  tier: InsuranceTier;
  region: ShippingRegion;
  declaredValueUSD: number;
  premiumUSD: number;
  deductibleUSD: number;
  maxCoverageUSD: number;
  carrierLabel: string;
  policyNumber?: string;
  isSimulated: true;
  estimatedDays: string;
}

export interface EscrowAuditEntry {
  timestamp: string;
  status: string;
  note: string;
  actor: string;
}

export interface EscrowDeal {
  id: string;
  department: Department | 'service';
  itemId: string;
  storeId: string;
  itemTitle: string;
  bundleItems?: EscrowBundleItem[];
  buyerName: string;
  sellerName: string;
  assignedInspectorId?: string;
  amountUSD: number;
  discountUSD?: number;
  couponCode?: string;
  currencyAtPurchase: Currency;
  status: EscrowStatus;
  customProofStatus: CustomProofStatus;
  hash: string;
  trackingCode?: string;
  insuranceQuote?: InsuranceQuote;
  disputeCaseId?: string;
  disputeReason?: string;
  multiSigApprovals?: {
    role: 'gabbai' | 'treasurer';
    approverName: string;
    approvedAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
  auditLog: EscrowAuditEntry[];
}

export interface MarketingCampaign {
  id: string;
  sourceType:
    | 'stam_item'
    | 'judaica_item'
    | 'holiday_promo'
    | 'torah_campaign'
    | 'charity_appeal'
    | 'event_service'
    | 'custom';
  itemId?: string;
  holidayKey?: string;
  campaignId?: string;
  channel: 'telegram' | 'whatsapp' | 'instagram' | 'facebook';
  language: Language;
  tone: 'trust' | 'professional' | 'concise';
  promptInput: string;
  generatedText: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

/* Phase 2–4 Extensible Model Types (kept in unified types file per specification) */
export interface OcrVerificationResult {
  id: string;
  fileName: string;
  mediaAssetId?: string;
  extractedCertId: string;
  extractedSoferName: string;
  extractedScriptStyle: string;
  extractedDate: string;
  extractedHash: string;
  confidenceScore: number;
  registryMatch: 'matched' | 'mismatch' | 'unregistered';
  anomalies: string[];
  mode: 'demo_local' | 'live_vision_api';
  timestamp: string;
  verificationDigest: string;
}

export type HolidayKey =
  | 'tu_bishvat'
  | 'purim'
  | 'pesach'
  | 'shavuot'
  | 'rosh_hashanah'
  | 'yom_kippur'
  | 'sukkot'
  | 'shemini_atzeret_simchat_torah'
  | 'hanukkah';

export interface HolidayEvent {
  id: string;
  key: HolidayKey;
  hebrewYear: number;
  hebrewDateLabel: string;
  startsAtISO: string;
  endsAtISO: string;
  diasporaExtraDayNoteKey?: string;
  jerusalemNoteKey?: string;
  accentTheme: string;
  recommendedStamCategories: StamCategory[];
  recommendedJudaicaCategories: JudaicaCategory[];
  recommendedCouponCode?: string;
  relatedCampaignId?: string;
  bannerPriority: number;
}

export interface StoreSeasonalBanner {
  id: string;
  storeId: string;
  holidayKey: HolidayKey;
  enabled: boolean;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  targetDepartment: Department | 'campaigns';
  targetCategory?: string;
  couponCode?: string;
  leadDaysBefore: number;
  customBannerAssetId?: string;
  updatedAt: string;
}

export type HalachicDisputeStage =
  | 'filing'
  | 'evidence_review'
  | 'peshara_mediation'
  | 'beis_din_panel'
  | 'resolved';

export type DisputeReasonCategory =
  | 'authenticity'
  | 'condition_damage'
  | 'delayed_transit'
  | 'description_mismatch'
  | 'custom_spec_mismatch';

export interface DisputeCase {
  id: string;
  dealId: string;
  stage: HalachicDisputeStage;
  reasonCategory: DisputeReasonCategory;
  claimSummary: string;
  preferredTrack: 'peshara' | 'din_torah_panel';
  evidenceIds: string[];
  evidenceAssetIds?: string[];
  assignedPanelLabel: string;
  mediationProposal?: string;
  mediationAcceptedByBuyer?: boolean;
  mediationAcceptedBySeller?: boolean;
  panelReviewNotes?: string;
  resolutionOutcome?: 'release_to_seller' | 'refund_to_buyer' | 'partial_split';
  resolutionNotes?: string;
  resolutionHash?: string;
  createdAt: string;
  updatedAt: string;
}

/* ==================== PHASE 3 TYPES (MODULES K, O, P, Q, R, S) ==================== */

/* Module K — Sefer Torah Crowdfunding & Dedication */
export type TorahBookId = 'bereshit' | 'shemot' | 'vayikra' | 'bamidbar' | 'devarim';

export interface TorahBookStat {
  id: TorahBookId;
  hebrewName: string;
  englishName: string;
  lettersCount: number;
  parshiyotCount: number;
  columnsCount: number;
}

export interface TorahParashaSlot {
  id: string;
  bookId: TorahBookId;
  indexInTorah: number;
  hebrewName: string;
  englishName: string;
  status: 'available' | 'reserved' | 'dedicated';
  dedicatedBy?: string;
}

export type TorahTierKind =
  | 'letter'
  | 'word'
  | 'verse'
  | 'column'
  | 'parasha'
  | 'book'
  | 'custom';

export interface TorahSponsorshipTier {
  kind: TorahTierKind;
  priceUSD: number;
  vipBadge?: boolean;
  enabled: boolean;
}

export type TorahDedicationKind =
  | 'lilui_nishmat'
  | 'refuah_shlema'
  | 'hatzlacha'
  | 'kavod'
  | 'anonymous';

export type TorahWritingStage =
  | 'parchment_prep'
  | 'writing_bereshit_shemot'
  | 'writing_vayikra_bamidbar'
  | 'writing_devarim'
  | 'proofreading'
  | 'final_letters_ceremony';

export interface TorahDedicationLine {
  id: string;
  tierKind: TorahTierKind;
  quantity: number;
  unitPriceUSD: number;
  bookId?: TorahBookId;
  parashaId?: string;
  note?: string; // preferred letter/initials, word, verse ref, etc.
  lineTotalUSD: number;
}

export interface TorahDonorEntry {
  id: string;
  campaignId: string;
  certificateId: string; // TORAH-KV-XXXX
  certificateHash: string;
  donorName: string;
  honoreeName: string;
  dedicationKind: TorahDedicationKind;
  contactInfo?: string;
  displayOnDonorWall: boolean;
  notifyFinalLetterCeremony: boolean;
  lines: TorahDedicationLine[];
  totalUSD: number;
  confirmationStatus: 'pending_sofer_confirmation' | 'confirmed';
  paidViaMaaser?: boolean;
  createdAt: string;
}

export interface TorahCampaign {
  id: string;
  storeId: string;
  organizerName: string;
  title: string;
  subtitle: string;
  traditionNote: string;
  coverAssetId?: string;
  escrowProtected: boolean;
  status: 'active' | 'completed' | 'draft';
  stage: TorahWritingStage;
  targetUSD: number;
  raisedUSD: number;
  totalLettersReference: number;
  totalParshiyotReference: number;
  totalColumnsReference: number;
  tiers: TorahSponsorshipTier[];
  parashaSlots: TorahParashaSlot[];
  donorWall: TorahDonorEntry[];
  createdAt: string;
  updatedAt: string;
}

/* Module O — Role-Based Personal Business Management ERP */
export type BusinessChannel = 'marketplace' | 'storefront' | 'direct_offline' | 'ai_bot';

export interface BusinessTransaction {
  id: string;
  role: BusinessRole;
  kind: 'sale' | 'expense' | 'commission';
  title: string;
  department?: Department | 'torah_fund' | 'service';
  channel: BusinessChannel;
  grossUSD: number;
  directCostUSD: number;
  feeOrDiscountUSD: number;
  netProfitUSD: number;
  couponCode?: string;
  soferOutputUnits?: number; // columns/pages completed
  turnaroundDays?: number;
  dateISO: string;
  notes?: string;
}

export interface ResellerInventoryLot {
  id: string;
  title: string;
  category: string;
  ownershipType: 'owned' | 'consignment';
  acquisitionCostUSD: number;
  restorationCheckCostUSD: number;
  listedPriceUSD: number;
  soldPriceUSD?: number;
  acquiredDateISO: string;
  soldDateISO?: string;
  status: 'active_stock' | 'sold';
  notes?: string;
}

/* Module P — No-Code Custom Fields & Product Type Builder */
export type CustomFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'currency'
  | 'select'
  | 'date'
  | 'checkbox'
  | 'file';

export interface TrilingualLabel {
  ka: string;
  en?: string;
  he?: string;
}

export interface CustomFieldDefinition {
  id: string;
  key: string;
  productTypeId?: string; // undefined = applies to all types for this role
  type: CustomFieldType;
  labels: TrilingualLabel;
  placeholder?: string;
  options?: string[]; // for 'select'
  required: boolean;
  visibility: 'private' | 'public';
  showAsTableColumn: boolean;
  showAsFilter: boolean;
  order: number;
  lockedSystem?: boolean;
  archived: boolean;
}

export interface CustomProductTypeDefinition {
  id: string;
  labels: TrilingualLabel;
  enabled: boolean;
  order: number;
  archived: boolean;
}

export interface CustomRoleSchema {
  role: BusinessRole;
  productTypes: CustomProductTypeDefinition[];
  fields: CustomFieldDefinition[];
  updatedAt: string;
}

/* Module Q — Maaser Kesafim / Tzedakah Allocation & Transfer */
export type MaaserRecipientCategory =
  | 'platform_user'
  | 'individual_family'
  | 'verified_charity_kollel'
  | 'torah_campaign'
  | 'charity_appeal';

export type MaaserTransferMethod =
  | 'bit'
  | 'paybox'
  | 'bank_iban'
  | 'internal_vault'
  | 'cash_self_reported';

export interface MaaserRecipient {
  id: string;
  displayName: string;
  category: MaaserRecipientCategory;
  location: string;
  contact: string;
  preferredMethod: MaaserTransferMethod;
  transferDetails: string;
  internalNote?: string;
  verified: boolean;
  linkedCampaignId?: string;
  linkedAppealId?: string;
  createdAt: string;
}

export interface MaaserTransfer {
  id: string;
  recipientId: string;
  recipientName: string;
  recipientCategory: MaaserRecipientCategory;
  amountUSD: number;
  method: MaaserTransferMethod;
  anonymous: boolean;
  blessingNote?: string;
  receiptDigest: string;
  linkedCampaignId?: string;
  linkedAppealId?: string;
  createdAt: string;
}

/* Module R — Community Tzedakah & Emergency Aid Appeals Hub */
export type CharityAppealCategory =
  | 'hachnasat_kallah'
  | 'refuah_shlema'
  | 'families_in_need'
  | 'widows_orphans'
  | 'shabbat_food'
  | 'torah_education'
  | 'emergency_relief'
  | 'general';

export interface CharityDonationEntry {
  id: string;
  appealId: string;
  donorDisplay: string;
  amountUSD: number;
  anonymous: boolean;
  paidViaMaaser: boolean;
  blessingNote?: string;
  receiptDigest: string;
  createdAt: string;
}

export interface CharityAppeal {
  id: string;
  category: CharityAppealCategory;
  title: string;
  maskedDisplayTitle?: string;
  summary: string;
  location: string;
  organizerName: string;
  contactInfo: string;
  rabbiReference?: string;
  verificationTier: 'community_submitted' | 'rabbi_gabbai_verified';
  privacyMasked: boolean;
  urgency: 'standard' | 'urgent';
  goalUSD: number;
  raisedUSD: number;
  coverAssetId?: string;
  donations: CharityDonationEntry[];
  createdAt: string;
}

/* Module S — Hachnasat Sefer Torah Ceremony Services Marketplace */
export type EventServiceCategory =
  | 'full_production'
  | 'music_orchestra'
  | 'torah_car_chuppah'
  | 'shofar_chazan'
  | 'catering_seuda'
  | 'photo_video_drone'
  | 'kids_flags';

export interface EventPackageTier {
  id: string;
  tierName: 'Basic' | 'Classic' | 'VIP Royal Procession' | string;
  priceUSD: number;
  summary: string;
  durationHours: string;
}

export interface TorahEventProvider {
  id: string;
  businessName: string;
  category: EventServiceCategory;
  serviceCities: string[];
  description: string;
  leadTimeLabel: string;
  ratingDemo: number;
  reviewsCountDemo: number;
  availableDates: string[];
  packages: EventPackageTier[];
  contactWhatsapp: string;
  contactTelegram: string;
  portfolioAssetIds: string[];
  escrowEligible: boolean;
  verifiedDemo: boolean;
  createdAt: string;
}



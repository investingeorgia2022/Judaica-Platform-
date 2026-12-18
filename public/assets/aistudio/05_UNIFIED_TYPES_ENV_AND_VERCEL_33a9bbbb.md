# KedushaVault — Unified TypeScript Models, `.env.example` & `vercel.json`

Use this reference so `src/types/index.ts` stays strictly extensible from Phase 1 through Phase 4 without refactoring or breaking earlier components.

---

## 1. Unified `src/types/index.ts` Blueprint

### Core & Navigation `[P1, extended cleanly]`
- `Language = 'ka' | 'en' | 'he'`
- `Currency = 'USD' | 'ILS' | 'GEL'`
- `Department = 'stam' | 'judaica'`
- `ObservanceRegion = 'israel' | 'diaspora'`
- `ActiveTab = 'marketplace' | 'judaica' | 'calendar' | 'campaigns' | 'escrow' | 'registry' | 'dashboard' | 'store' | 'bot' | 'business' | 'maaser' | 'appeals' | 'events' | 'lifecycle' | 'commission' | 'trust' | 'compliance' | 'auctions' | 'gabbai' | 'specialists' | 'heirloom'`
- `HubSection = 'buyer' | 'store' | 'business' | 'maaser' | 'bot'`
- `BusinessRole = 'sofer' | 'store' | 'reseller'`
- `StorageProvider = 'local' | 'supabase' | 'firebase'`

### Media & Storage `[P1]`
- `MediaPurpose = 'product_photo' | 'store_logo' | 'store_banner' | 'certificate_scan' | 'dispute_evidence' | 'campaign_cover' | 'manuscript_scan' | 'journal_column' | 'heirloom_media' | 'appeal_cover' | 'event_portfolio'`
- `MediaAsset`: `id`, `ownerStoreId?`, `purpose: MediaPurpose`, `visibility: 'public' | 'private'`, `provider: StorageProvider`, `bucket`, `storagePath`, `publicUrl?`, `localIndexedDbKey?`, `mimeType`, `originalSizeBytes`, `compressedSizeBytes`, `width?`, `height?`, `sha256`, `caption?`, `isPrimary?: boolean`, `createdAt`

### Categories, Judaica & Customization `[P1]`
- `StamCategory = 'Mezuzah' | 'Tefillin' | 'Megillah' | 'SeferTorah' | 'Inspection'`
- `JudaicaGroup = 'torah_synagogue' | 'cases_covers' | 'shabbat_havdalah' | 'holidays' | 'everyday_gifts'`
- `JudaicaCategory = 'TorahMantle' | 'TorahHardCase' | 'TorahCrown' | 'TorahFinials' | 'TorahBreastplate' | 'TorahYad' | 'TorahGartel' | 'Parochet' | 'BimahCover' | 'MegillahCase' | 'MezuzahCase' | 'TallitTefillinBag' | 'KiddushCup' | 'Candlesticks' | 'HavdalahSet' | 'ChallahSet' | 'NetilatCup' | 'Hanukkiah' | 'SederPlate' | 'EtrogBox' | 'Shofar' | 'TallitTzitzit' | 'Kippah' | 'SiddurCover' | 'TzedakahBox' | 'WallArtGift'`
- `ItemCategory = StamCategory | JudaicaCategory | string` *(allow string for archived/custom `Module P` types while keeping strong union hints)*
- `JudaicaMaterial = 'velvet_silk' | 'sterling_925' | 'silver_plated' | 'olive_wood' | 'jerusalem_stone' | 'brass_pewter' | 'genuine_leather' | 'anodized_aluminum' | 'crystal_glass' | 'ceramic' | 'natural_horn'`
- `JudaicaTradition = 'ashkenazi' | 'sephardi_mizrahi' | 'chassidic' | 'modern_universal'`
- `CustomizationMode = 'none' | 'embroidery' | 'engraving' | 'both'`
- `CustomProofStatus = 'not_required' | 'pending_proof' | 'proof_approved' | 'in_production' | 'ready_to_ship'`
- `JudaicaCustomSpec`: `mode: 'embroidery' | 'engraving'`, `dedicationText`, `fontStyle: 'classic_hebrew' | 'traditional_script' | 'modern_sans'`, `fabricColor?`, `threadColor?: 'gold' | 'silver' | 'white' | 'royal_blue'`, `customHeightCm?`, `customDiameterCm?`, `customWidthCm?`, `giftWrap: boolean`, `giftCardMessage?`, `additionalFeeUSD: number`, `estimatedLeadDays: string`
- `JudaicaItemMeta`: `group: JudaicaGroup`, `material: JudaicaMaterial`, `hallmarkOrGrade?`, `tradition: JudaicaTradition`, `madeToOrder: boolean`, `leadTimeLabel: string`, `customizationAllowed: CustomizationMode`, `embroideryBaseFeeUSD?`, `engravingBaseFeeUSD?`, `giftWrapFeeUSD?`, `compatibleScrollSizeCm?`, `seasonalTag?: 'purim' | 'pesach' | 'hanukkah' | 'rosh_hashanah' | 'shabbat' | 'wedding' | 'synagogue' | 'shavuot' | 'sukkot'`, `artworkVariant: string`

### Store, Catalog, Escrow, Registry & Marketing `[P1]`
- `InventoryStatus = 'available' | 'lowStock' | 'reserved' | 'sold' | 'draft'`
- `EscrowStatus = 'inEscrow' | 'shipped' | 'inspection' | 'completed' | 'disputed' | 'refunded'`
- `ShippingRegion = 'domestic_il' | 'israel_georgia' | 'israel_us_eu' | 'international'`
- `InsuranceTier = 'standard' | 'enhanced' | 'vault_door_to_door'`
- `StoreProfile`: `id`, `slug`, `name`, `tagline`, `bio`, `location`, `credentialLabel`, `verified`, `logoAssetId?`, `bannerAssetId?`, `contactWhatsapp`, `contactTelegram`, `accentTheme: 'indigo_gold' | 'emerald_gold' | 'obsidian_silver'`, `defaultShippingRegion`, `defaultInspectionDays`, `platformFeePercent`, `payoutMethodLabel`, `operatingHours`, `createdAt`
- `StoreCoupon`: `id`, `code`, `type: 'percent' | 'fixed_usd'`, `value`, `minOrderUSD`, `maxUses`, `usedCount`, `expiresAt`, `active`
- `JudaicaCartItem`: `cartLineId`, `itemId`, `storeId`, `title`, `unitPriceUSD`, `quantity`, `customSpec?: JudaicaCustomSpec`, `lineTotalUSD`
- `ProvenanceEvent`: `id`, `timestamp`, `actor`, `action`, `notes`, `hash`
- `MarketItem`: `id`, `sku?`, `department: Department`, `storeId`, `title`, `seller`, `sellerVerified`, `category: ItemCategory`, `customTypeId?`, `customFieldValues?: Record<string, unknown>`, `scriptStyle?`, `dimensions`, `priceUSD`, `costBasisUSD?`, `stockQty`, `mediaAssetIds: string[]`, `hash`, `certified`, `certifierName`, `certificateKind: 'stam_kashrut' | 'judaica_artisan_hallmark'`, `inspectionDate`, `description`, `status: InventoryStatus`, `provenance: ProvenanceEvent[]`, `ocrVerified?: boolean`, `judaicaMeta?: JudaicaItemMeta`, `inspectionPreviewMeta?: { linesCount?: number; parchmentGrade?: string; inkType?: string }`
- `EscrowDeal`: `id`, `department: Department | 'service'`, `itemId`, `storeId`, `itemTitle`, `bundleItems?: { itemId: string; title: string; qty: number; unitPriceUSD: number; customSpec?: JudaicaCustomSpec }[]`, `buyerName`, `sellerName`, `assignedInspectorId?`, `amountUSD`, `discountUSD?`, `couponCode?`, `currencyAtPurchase`, `status`, `customProofStatus: CustomProofStatus`, `hash`, `trackingCode?`, `insuranceQuote?`, `disputeCaseId?`, `disputeReason?`, `multiSigApprovals?: { role: 'gabbai' | 'treasurer'; approverName: string; approvedAt: string }[]`, `createdAt`, `updatedAt`, `auditLog: EscrowAuditEntry[]`
- `EscrowAuditEntry`: `timestamp`, `status`, `note`, `actor`
- `MarketingCampaign`: `id`, `sourceType: 'stam_item' | 'judaica_item' | 'holiday_promo' | 'torah_campaign' | 'charity_appeal' | 'event_service' | 'custom'`, `itemId?`, `holidayKey?`, `campaignId?`, `channel: 'telegram' | 'whatsapp' | 'instagram' | 'facebook'`, `language`, `tone: 'trust' | 'professional' | 'concise'`, `promptInput`, `generatedText`, `createdAt`

### Phase 2 Types (`F, G, H, I, M`)
- `InsuranceQuote`: `tier`, `region`, `declaredValueUSD`, `premiumUSD`, `deductibleUSD`, `maxCoverageUSD`, `carrierLabel`, `policyNumber?`, `isSimulated: true`, `estimatedDays`
- `OcrVerificationResult`: `id`, `fileName`, `mediaAssetId?`, `extractedCertId`, `extractedSoferName`, `extractedScriptStyle`, `extractedDate`, `extractedHash`, `confidenceScore`, `registryMatch: 'matched' | 'mismatch' | 'unregistered'`, `anomalies: string[]`, `mode: 'demo_local' | 'live_vision_api'`, `timestamp`, `verificationDigest`
- `HalachicDisputeStage = 'filing' | 'evidence_review' | 'peshara_mediation' | 'beis_din_panel' | 'resolved'`
- `DisputeCase`: `id`, `dealId`, `stage`, `reasonCategory: 'authenticity' | 'condition_damage' | 'delayed_transit' | 'description_mismatch' | 'custom_spec_mismatch'`, `claimSummary`, `preferredTrack: 'peshara' | 'din_torah_panel'`, `evidenceIds: string[]`, `evidenceAssetIds?: string[]`, `assignedPanelLabel`, `mediationProposal?`, `resolutionOutcome?: 'release_to_seller' | 'refund_to_buyer' | 'partial_split'`, `resolutionNotes?`, `resolutionHash?`, `createdAt`, `updatedAt`
- `HolidayKey = 'tu_bishvat' | 'purim' | 'pesach' | 'shavuot' | 'rosh_hashanah' | 'yom_kippur' | 'sukkot' | 'shemini_atzeret_simchat_torah' | 'hanukkah'`
- `HolidayEvent`: `id`, `key: HolidayKey`, `hebrewYear`, `hebrewDateLabel`, `startsAtISO`, `endsAtISO`, `diasporaExtraDayNoteKey?`, `jerusalemNoteKey?`, `accentTheme`, `recommendedStamCategories: StamCategory[]`, `recommendedJudaicaCategories: JudaicaCategory[]`, `recommendedCouponCode?`, `relatedCampaignId?`, `bannerPriority: number`
- `StoreSeasonalBanner`: `id`, `storeId`, `holidayKey: HolidayKey`, `enabled`, `headline`, `subtitle`, `ctaLabel`, `targetDepartment: Department | 'campaigns'`, `targetCategory?`, `couponCode?`, `leadDaysBefore: number`, `customBannerAssetId?`, `updatedAt`

### Phase 3 Types (`K, O, P, Q, R, S`)
- `TorahUnitType = 'letter' | 'word' | 'verse' | 'column' | 'parasha' | 'book' | 'custom'`
- `TorahBookStat`: `id: 'bereshit' | 'shemot' | 'vayikra' | 'bamidbar' | 'devarim'`, `nameKey`, `hebrewName`, `lettersCount`, `parshiyotCount`, `columnsCount`, `parshiyotNames: string[]`
- `TorahSponsorshipTier`: `unitType: TorahUnitType`, `priceUSD`, `unitLabelKey`, `availableCount?`, `allowQuantity: boolean`, `vipBadge?: boolean`
- `TorahMilestoneStage = 'parchment_prep' | 'writing_bereshit_shemot' | 'writing_vayikra_bamidbar' | 'writing_devarim' | 'proofreading' | 'final_letters_ceremony'`
- `TorahCampaign`: `id`, `storeId`, `coverAssetId?`, `title`, `organizerName`, `synagogueOrRecipient`, `soferName`, `description`, `targetUSD`, `raisedUSD`, `totalLettersTarget`, `lettersSponsored`, `wordsSponsored`, `versesSponsored`, `escrowProtected`, `currentStage: TorahMilestoneStage`, `tiers: TorahSponsorshipTier[]`, `reservedSections: Record<string, 'reserved' | 'dedicated'>`, `status: 'active' | 'paused' | 'completed'`, `createdAt`, `endDate?`
- `DedicationType = 'ilui_nishmat' | 'refuah_shlema' | 'hatzlacha' | 'kavod' | 'anonymous'`
- `DedicationCartLine`: `id`, `campaignId`, `unitType`, `quantity`, `unitPriceUSD`, `amountUSD`, `selectedBookId?`, `selectedParasha?`, `requestedText?`
- `TorahDonationRecord`: `id`, `certificateId`, `campaignId`, `storeId`, `lines: DedicationCartLine[]`, `totalUSD`, `currencyAtPurchase`, `dedicationType`, `honoreeName`, `donorName`, `donorEmailOrPhone`, `showOnPublicWall`, `requestFinalCeremonyLetter`, `escrowVaulted`, `allocationStatus: 'pending_sofer_confirmation' | 'confirmed'`, `certificateHash`, `createdAt`
- `BusinessLedgerEntry`: `id`, `role: BusinessRole`, `type: 'sale' | 'expense' | 'commission' | 'refund'`, `source: 'marketplace' | 'storefront' | 'offline' | 'ai_bot'`, `department?`, `title`, `grossUSD`, `costUSD`, `feeUSD`, `netUSD`, `date`, `itemId?`, `dealId?`
- `CustomFieldType = 'text' | 'textarea' | 'number' | 'currency' | 'select' | 'date' | 'checkbox' | 'file'`
- `CustomFieldDef`: `id`, `role: BusinessRole`, `productTypeId?`, `labels: { ka: string; en?: string; he?: string }`, `fieldType: CustomFieldType`, `options?: string[]`, `required: boolean`, `visibility: 'private' | 'public'`, `showAsTableColumn: boolean`, `showAsFilter: boolean`, `order: number`, `archived: boolean`
- `CustomProductType`: `id`, `role: BusinessRole`, `labels: { ka: string; en?: string; he?: string }`, `department: Department | 'service'`, `order: number`, `archived: boolean`
- `MaaserRecipient`: `id`, `name`, `kind: 'user' | 'family' | 'charity' | 'torah_campaign' | 'charity_appeal'`, `linkedId?`, `location?`, `contact?`, `paymentNote?`, `verified: boolean`
- `MaaserTransfer`: `id`, `role: BusinessRole`, `recipientId`, `recipientName`, `amountUSD`, `method: 'bit' | 'paybox' | 'bank' | 'internal' | 'cash'`, `anonymous: boolean`, `message?`, `receiptHash`, `createdAt`
- `CharityAppealCategory = 'hachnasat_kallah' | 'refuah_shlema' | 'families_in_need' | 'widows_orphans' | 'shabbat_food' | 'torah_education' | 'emergency_relief' | 'general'`
- `CharityAppeal`: `id`, `category: CharityAppealCategory`, `title`, `displayRecipientLabel`, `privacyMasked: boolean`, `urgent: boolean`, `verifiedStatus: 'pending_review' | 'rabbi_verified'`, `verifierLabel?`, `targetUSD`, `raisedUSD`, `description`, `coverAssetId?`, `createdAt`
- `TorahEventCategory = 'full_production' | 'music_orchestra' | 'torah_car_chuppah' | 'shofar_chazan' | 'catering_seuda' | 'photo_video_drone' | 'kids_flags'`
- `TorahEventProvider`: `id`, `name`, `category: TorahEventCategory`, `serviceCities: string[]`, `description`, `packages: { id: string; title: string; priceUSD: number; includes: string[] }[]`, `contactWhatsapp?`, `contactTelegram?`, `portfolioAssetIds: string[]`, `verified: boolean`, `ratingDemo?: number`

### Phase 4 Types (`T–Z`)
- `ManuscriptCheckResult`: `id`, `itemId?`, `mediaAssetId?`, `mode: 'demo_local' | 'live_cv_api'`, `linesDetected: number`, `readabilityScore: number`, `anomalies: { id: string; type: 'dveikus' | 'break' | 'faded_ink' | 'tagin'; xPct: number; yPct: number; note: string }[]`, `reportDigest`, `createdAt`
- `KedushaAssetLog`: `id`, `roomLabel`, `itemType: 'mezuzah' | 'tefillin' | 'megillah' | 'torah'`, `registryItemId?`, `qrDeepLink`, `lastCheckedDate`, `nextCheckDueDate`, `notes?`
- `GemachLoan`: `id`, `itemType: 'mezuzah' | 'tefillin'`, `borrowerName`, `city`, `startDate`, `dueReturnDate`, `depositUSD`, `status: 'requested' | 'loaned' | 'returned'`
- `TorahCommissionContract`: `id`, `clientName`, `soferId`, `scriptStyle`, `material: 'klaf' | 'gevil'`, `processingType: 'hand' | 'machine' | 'shlil'`, `heightCm`, `quillType`, `mikvehNote?`, `totalPriceUSD`, `deadlineDate`, `booksProgress: { bookId: string; status: 'pending' | 'writing' | 'checked_30d_alert' | 'magiah_approved'; trancheUSD: number; escrowReleased: boolean; lastCheckedAt?: string }[]`, `journalEntries: { id: string; columnRange: string; note: string; mediaAssetId?: string; createdAt: string }[]`, `handCarryRequired: boolean`, `oneYearReminderDate?`
- `SoferPassport`: `id`, `userId`, `name`, `role: 'sofer' | 'magiah'`, `issuingAuthority`, `issuedAt`, `expiresAt`, `specimenAssetIds: string[]`, `verified: boolean`
- `StolenScrollAlert`: `id`, `itemTitle`, `category`, `sha256Fingerprint`, `cityReported`, `dateReported`, `description`, `maskedContact`
- `TaxReceiptPreview`: `id`, `jurisdiction: 'il_section_46' | 'us_501c3'`, `donationId`, `donorTaxIdMasked`, `amountUSD`, `amountILS?`, `estimatedCreditILS?`, `allocationNumber?`, `isSimulated: true`, `createdAt`
- `AuctionListing`: `id`, `itemId`, `mode: 'open_bid' | 'sealed_bid' | 'make_offer'`, `reservePriceUSD`, `currentTopBidUSD`, `endsAtISO`, `bids: { id: string; bidderLabel: string; amountUSD: number; createdAt: string }[]`, `status: 'active' | 'accepted' | 'closed'`
- `SplitPayoutPlan`: `grossUSD`, `soferOrMakerUSD`, `magiahFeeUSD`, `resellerCommissionUSD`, `platformFeeUSD`, `autoMaaserUSD`
- `GabbaiOfficerApproval`: `dealId`, `gabbaiName`, `gabbaiApproved`, `treasurerName`, `treasurerApproved`, `thresholdUSD`
- `HeirloomRecord`: `id`, `registryItemId?`, `title`, `familyStory`, `mediaAssetIds: string[]`, `currentOwnerName`, `transfers: { fromName: string; toName: string; relationship: string; blessing: string; sha256: string; date: string }[]`
- `AppNotification`: `id`, `kind: 'escrow' | 'proof' | 'inspection_due' | 'holiday_deadline' | 'maaser' | 'commission_30d'`, `title`, `message`, `read: boolean`, `targetTab?: ActiveTab`, `createdAt`

---

## 2. `.env.example`

```env
# Optional — KedushaVault runs fully offline in Demo Mode without any keys set.

# FX Live Rates Endpoint (optional; falls back to USD=1, ILS=3.65, GEL=2.75)
VITE_FX_API_URL=

# AI Marketing & Vision OCR (RECOMMENDED: point to your server-side proxy; NEVER commit real secret keys)
VITE_MARKETING_API_URL=
VITE_GEMINI_API_KEY=
VITE_OCR_API_URL=

# External STaM Manuscript AI/CV Pre-Check Microservice (Module T — e.g. mezuzah_checker FastAPI)
VITE_MANUSCRIPT_CHECK_URL=

# Carrier Shipping Insurance API (Module G)
VITE_INSURANCE_API_URL=

# Backend / Escrow / Tax / Telegram Integration Seams
VITE_BACKEND_API_URL=
VITE_TELEGRAM_WEBHOOK_URL=

# Storage Provider Selector: local (IndexedDB demo) | supabase | firebase
VITE_STORAGE_PROVIDER=local

# Supabase Client Config (use ONLY URL + publishable/anon key; NEVER put service_role here!)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_PUBLIC_BUCKET=kedushavault-public
VITE_SUPABASE_PRIVATE_BUCKET=kedushavault-private

# Firebase Web Client Config
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_APP_ID=
```

---

## 3. `vercel.json`

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

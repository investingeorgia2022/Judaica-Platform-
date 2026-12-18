import type {
  CustomProofStatus,
  EscrowStatus,
  InventoryStatus,
  JudaicaCategory,
  JudaicaGroup,
  JudaicaMaterial,
  JudaicaTradition,
  Language,
  SeasonalTag,
  StamCategory,
} from '../types';

export interface TranslationDict {
  brandName: string;
  brandTagline: string;
  demoModeBadge: string;
  bagButton: string;
  navMarketplace: string;
  navJudaica: string;
  navCalendar: string;
  navEscrow: string;
  navRegistry: string;
  navBuyerHub: string;
  navStoreDashboard: string;
  navMarketingBot: string;
  mobileNavMarket: string;
  mobileNavBoutique: string;
  mobileNavEscrow: string;
  mobileNavRegistry: string;
  mobileNavHub: string;
  hubBuyerTab: string;
  hubStoreTab: string;
  hubBotTab: string;
  simulatedBannerNotice: string;
  // Common UI
  all: string;
  searchPlaceholder: string;
  judaicaSearchPlaceholder: string;
  registrySearchPlaceholder: string;
  close: string;
  cancel: string;
  save: string;
  delete: string;
  edit: string;
  duplicate: string;
  create: string;
  apply: string;
  resetDemoData: string;
  resetConfirmText: string;
  noResultsTitle: string;
  noResultsHint: string;
  clearFilters: string;
  demoLabel: string;
  simulatedDataNotice: string;
  // Marketplace (Module A)
  stamHeroKicker: string;
  stamHeroTitle: string;
  stamHeroSubtitle: string;
  stamHeroPrimaryCta: string;
  stamHeroSecondaryCta: string;
  verifiedCatalogCount: string;
  escrowProtectedLabel: string;
  categoryAll: string;
  catMezuzah: string;
  catTefillin: string;
  catMegillah: string;
  catSeferTorah: string;
  catInspection: string;
  detailsBtn: string;
  buyViaEscrowBtn: string;
  verifyInRegistryBtn: string;
  pairMezuzahCaseHint: string;
  pairMegillahCaseHint: string;
  certifiedStamBadge: string;
  certifiedJudaicaBadge: string;
  scriptStyleLabel: string;
  dimensionsLabel: string;
  inspectionDateLabel: string;
  certifierLabel: string;
  promoCodeLabel: string;
  promoCodePlaceholder: string;
  applyCouponBtn: string;
  couponAppliedMsg: string;
  couponInvalidMsg: string;
  couponMinOrderMsg: string;
  watchlistAdd: string;
  watchlistSaved: string;
  buyerNameLabel: string;
  buyerNamePlaceholder: string;
  // Stock statuses
  statusAvailable: string;
  statusLowStock: string;
  statusReserved: string;
  statusSold: string;
  statusDraft: string;
  // Judaica Boutique (Module L)
  judaicaHeroKicker: string;
  judaicaHeroTitle: string;
  judaicaHeroSubtitle: string;
  openBagBtn: string;
  groupAll: string;
  groupTorahSynagogue: string;
  groupCasesCovers: string;
  groupShabbatHavdalah: string;
  groupHolidays: string;
  groupEverydayGifts: string;
  filterMaterial: string;
  filterTradition: string;
  filterAvailability: string;
  filterCustomizableOnly: string;
  filterSeason: string;
  sortLabel: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  availAll: string;
  availInStock: string;
  availMadeToOrder: string;
  madeToOrderBadge: string;
  inStockBadge: string;
  leadTimeLabel: string;
  embroideryAvailable: string;
  engravingAvailable: string;
  customizeDetailsBtn: string;
  addToBagBtn: string;
  compatibleScrollLabel: string;
  // Personalization Studio
  studioTitle: string;
  studioEmbroideryMode: string;
  studioEngravingMode: string;
  studioFabricColor: string;
  studioThreadColor: string;
  studioDedicationText: string;
  studioDedicationPlaceholder: string;
  studioFontStyle: string;
  fontClassicHebrew: string;
  fontTraditionalScript: string;
  fontModernSans: string;
  studioCustomDimensions: string;
  heightCmLabel: string;
  diameterCmLabel: string;
  widthCmLabel: string;
  giftWrapLabel: string;
  giftCardPlaceholder: string;
  basePriceLabel: string;
  customizationFeeLabel: string;
  giftWrapFeeLabel: string;
  lineTotalLabel: string;
  addCustomizedToBagBtn: string;
  buyCustomizedEscrowBtn: string;
  livePreviewLabel: string;
  fabricNavy: string;
  fabricBurgundy: string;
  fabricIvory: string;
  fabricEmerald: string;
  fabricObsidian: string;
  threadGold: string;
  threadSilver: string;
  threadWhite: string;
  threadRoyalBlue: string;
  // Cart Drawer
  cartTitle: string;
  cartEmptyTitle: string;
  cartEmptyHint: string;
  cartSubtotal: string;
  cartDiscount: string;
  cartShippingEstimate: string;
  cartShippingEstimateValue: string;
  cartTotal: string;
  cartCheckoutEscrowBtn: string;
  cartRemoveItem: string;
  cartCustomSpecSummary: string;
  // Public Storefront Modal
  storefrontVerifiedBadge: string;
  storefrontTabStam: string;
  storefrontTabJudaica: string;
  storefrontWhatsapp: string;
  storefrontTelegram: string;
  storefrontHours: string;
  // Escrow (Module B)
  escrowTitle: string;
  escrowSubtitle: string;
  escrowFilterAll: string;
  escrowFilterActive: string;
  escrowFilterCompleted: string;
  escrowFilterDisputed: string;
  escrowDeptAll: string;
  escrowStatusInEscrow: string;
  escrowStatusShipped: string;
  escrowStatusInspection: string;
  escrowStatusCompleted: string;
  escrowStatusDisputed: string;
  escrowStatusRefunded: string;
  proofNotRequired: string;
  proofPending: string;
  proofApproved: string;
  proofInProduction: string;
  proofReadyToShip: string;
  approveCustomProofBtn: string;
  markShippedBtn: string;
  trackingPlaceholder: string;
  confirmDeliveryBtn: string;
  releaseFundsBtn: string;
  confirmReleasePrompt: string;
  confirmReleaseYes: string;
  openDisputeBtn: string;
  disputeReasonPlaceholder: string;
  submitDisputeBtn: string;
  resolveReleaseSellerBtn: string;
  resolveRefundBuyerBtn: string;
  auditLogToggle: string;
  bundleItemsLabel: string;
  insurancePreviewLabel: string;
  // Registry (Module C)
  registryTitle: string;
  registrySubtitle: string;
  registryFilterAll: string;
  registryFilterStam: string;
  registryFilterJudaica: string;
  registryOcrButton: string;
  registryVerifiedFound: string;
  registryNotFound: string;
  registryKindStam: string;
  registryKindJudaica: string;
  registryProvenanceTitle: string;
  registryViewCertBtn: string;
  registrySimulatedLedgerNote: string;
  certModalTitle: string;
  certCopyHash: string;
  certPrintBtn: string;
  // Buyer Hub (Module D)
  buyerHubTitle: string;
  buyerHubSubtitle: string;
  kpiTotalSpend: string;
  kpiActiveEscrow: string;
  kpiCompletedDeals: string;
  kpiTrustScore: string;
  baselineDemoHint: string;
  buyerOrdersSection: string;
  buyerWatchlistSection: string;
  buyerCustomSpecsSection: string;
  buyerCertificatesSection: string;
  // Store Dashboard (Module J)
  storeDashTitle: string;
  storeDashSubtitle: string;
  storeTabOverview: string;
  storeTabProfile: string;
  storeTabCatalog: string;
  storeTabOrders: string;
  storeTabLedger: string;
  storeTabCoupons: string;
  storeTabSettings: string;
  storeGrossSales: string;
  storeHeldEscrow: string;
  storeNetPayout: string;
  storeActiveListings: string;
  storePendingProofs: string;
  storeMediaUsage: string;
  storeDeptBreakdown: string;
  storeRevenueChartTitle: string;
  storeQuickNewStam: string;
  storeQuickNewJudaica: string;
  storeQuickNewCoupon: string;
  storeQuickPreviewShop: string;
  storeNameLabel: string;
  storeSlugLabel: string;
  storeTaglineLabel: string;
  storeBioLabel: string;
  storeLocationLabel: string;
  storeCredentialsLabel: string;
  storeThemeLabel: string;
  storeLogoUploaderLabel: string;
  storeBannerUploaderLabel: string;
  storeNewListingBtn: string;
  storeEditListingTitle: string;
  storeCreateListingTitle: string;
  storeDepartmentLabel: string;
  storeDeptStam: string;
  storeDeptJudaica: string;
  storeItemTitleLabel: string;
  storeItemPriceLabel: string;
  storeItemStockLabel: string;
  storeItemCategoryLabel: string;
  storeItemDimensionsLabel: string;
  storeItemDescriptionLabel: string;
  storeItemCertifierLabel: string;
  storeItemMaterialLabel: string;
  storeItemTraditionLabel: string;
  storeItemCustomizationLabel: string;
  storeItemMadeToOrderLabel: string;
  storeItemLeadTimeLabel: string;
  storeItemPhotosLabel: string;
  storePromoteBotBtn: string;
  storeSendProofBtn: string;
  storeStartProdBtn: string;
  storeMarkReadyBtn: string;
  storePrintPackingSlipBtn: string;
  storePackingSlipTitle: string;
  storeExportCsvBtn: string;
  storeLedgerDept: string;
  storeLedgerGross: string;
  storeLedgerDiscount: string;
  storeLedgerFee: string;
  storeLedgerNet: string;
  storeLedgerStatus: string;
  storeCouponCodeLabel: string;
  storeCouponTypeLabel: string;
  storeCouponValueLabel: string;
  storeCouponMinOrderLabel: string;
  storeCouponCreateBtn: string;
  storePlatformFeeLabel: string;
  storeInspectionWindowLabel: string;
  storeStorageBackendTitle: string;
  storeViewSqlRulesBtn: string;
  // AI Marketing Bot (Module E)
  botTitle: string;
  botSubtitle: string;
  botSourceModeLabel: string;
  botSourceStam: string;
  botSourceJudaica: string;
  botSourceCustom: string;
  botSelectItemLabel: string;
  botChannelLabel: string;
  botOutputLangLabel: string;
  botToneLabel: string;
  botToneTrust: string;
  botToneProfessional: string;
  botToneConcise: string;
  botIncludeCouponLabel: string;
  botCustomPromptLabel: string;
  botCustomPromptPlaceholder: string;
  botGenerateBtn: string;
  botCopyBtn: string;
  botToggleJsonBtn: string;
  botHistoryTitle: string;
  botApiNotice: string;
  // Media Upload Manager (Module N)
  mediaPublicBadge: string;
  mediaPrivateBadge: string;
  mediaDropzoneTitle: string;
  mediaDropzoneHint: string;
  mediaPickFilesBtn: string;
  mediaSetPrimaryBtn: string;
  mediaPrimaryLabel: string;
  mediaMoveEarlier: string;
  mediaMoveLater: string;
  mediaCaptionPlaceholder: string;
  mediaSavedBytesLabel: string;
  mediaLocalStorageNotice: string;
  mediaErrorMime: string;
  mediaErrorSize: string;
  mediaErrorMaxCount: string;
  // Demo Info Modal
  demoModalTitle: string;
  demoModalIntro: string;
  demoModalLocalItems: string;
  demoModalProdItems: string;
  demoModalFxTitle: string;
  demoModalStorageTitle: string;
  // Toast notifications
  toastEscrowCreated: string;
  toastAddedToBag: string;
  toastCopied: string;
  toastSaved: string;
  toastMediaUploaded: string;
  toastMediaRemoved: string;
  toastListingPublished: string;
  toastResetDone: string;
  toastFundsReleased: string;
  toastDisputeOpened: string;
  // Phase 2 — Module F (OCR)
  ocrModalTitle: string;
  ocrModalSubtitle: string;
  ocrUploadLabel: string;
  ocrPresetAuthenticBtn: string;
  ocrPresetMismatchBtn: string;
  ocrRunScanBtn: string;
  ocrStageCapture: string;
  ocrStageVault: string;
  ocrStageExtract: string;
  ocrStageCrossCheck: string;
  ocrStageAnomaly: string;
  ocrFieldCertId: string;
  ocrFieldSofer: string;
  ocrFieldScript: string;
  ocrFieldDate: string;
  ocrFieldHash: string;
  ocrConfidenceLabel: string;
  ocrMatchMatched: string;
  ocrMatchMismatch: string;
  ocrMatchUnregistered: string;
  ocrAttachRegistryBtn: string;
  ocrPrefillListingBtn: string;
  ocrSaveDossierBtn: string;
  ocrLocalModeNotice: string;
  ocrHistoryTitle: string;
  // Phase 2 — Module G (Insurance)
  insTitle: string;
  insIllustrativeBadge: string;
  insCorridorLabel: string;
  insTierLabel: string;
  insTierStandard: string;
  insTierEnhanced: string;
  insTierVault: string;
  insCorridorDomestic: string;
  insCorridorIlGeo: string;
  insCorridorIlUsEu: string;
  insCorridorIntl: string;
  insDeclaredValue: string;
  insPremium: string;
  insDeductible: string;
  insMaxCoverage: string;
  insEstimatedDays: string;
  insPolicyRef: string;
  // Phase 2 — Module H (AR/VR Optical Inspection)
  inspectBtn: string;
  inspectModalTitle: string;
  inspectModeLoupe: string;
  inspectMode3D: string;
  inspectModeAR: string;
  inspectModeVR: string;
  inspectFilterDaylight: string;
  inspectFilterInk: string;
  inspectFilterBacklight: string;
  inspectZoomLabel: string;
  inspectSpecimenCaption: string;
  inspectArActiveMsg: string;
  inspectArFallbackMsg: string;
  inspectVrReadyMsg: string;
  inspectVrFallbackMsg: string;
  // Phase 2 — Module I (Halachic Dispute Protocol)
  disputeProtocolBtn: string;
  disputeModalTitle: string;
  disputeDisclaimer: string;
  disputeStageFiling: string;
  disputeStageEvidence: string;
  disputeStagePeshara: string;
  disputeStagePanel: string;
  disputeStageResolved: string;
  disputeCategoryLabel: string;
  disputeCatAuthenticity: string;
  disputeCatDamage: string;
  disputeCatDelay: string;
  disputeCatMismatch: string;
  disputeCatCustomSpec: string;
  disputeTrackLabel: string;
  disputeTrackPeshara: string;
  disputeTrackPanel: string;
  disputeClaimSummaryLabel: string;
  disputeEvidenceUploadLabel: string;
  disputeAttachedAuditLabel: string;
  disputePesharaProposalLabel: string;
  disputePesharaAcceptBtn: string;
  disputePanelRefLabel: string;
  disputePanelNotesLabel: string;
  disputePartialSplitBtn: string;
  disputeResolutionNotesLabel: string;
  disputePrintDossierBtn: string;
  // Phase 2 — Module M (Holiday Calendar & Seasonal Banners)
  calendarTitle: string;
  calendarSubtitle: string;
  calendarZmanimNotice: string;
  observanceIsrael: string;
  observanceDiaspora: string;
  daysUntilLabel: string;
  holidayInProgressLabel: string;
  holidayOrderByLabel: string;
  holidayMatchingProducts: string;
  holidayGeneratePromoBtn: string;
  holidaySunsetBoundaryLabel: string;
  storeTabBanners: string;
  bannerEnabledLabel: string;
  bannerHeadlineLabel: string;
  bannerSubtitleLabel: string;
  bannerCtaLabel: string;
  bannerLeadDaysLabel: string;
  bannerCouponLabel: string;
  bannerCustomImageLabel: string;
  bannerPreviewNotice: string;
  botSourceHoliday: string;
  botSelectHolidayLabel: string;
  holidayNames: Record<string, string>;
  holidayFocusDescriptions: Record<string, string>;
  holidayNotes: Record<string, string>;
  // Taxonomy dicts
  stamCategories: Record<StamCategory, string>;
  judaicaGroups: Record<JudaicaGroup, string>;
  judaicaCategories: Record<JudaicaCategory, string>;
  judaicaMaterials: Record<JudaicaMaterial, string>;
  judaicaTraditions: Record<JudaicaTradition, string>;
  seasonalTags: Record<SeasonalTag, string>;
  inventoryStatuses: Record<InventoryStatus, string>;
  escrowStatuses: Record<EscrowStatus, string>;
  proofStatuses: Record<CustomProofStatus, string>;
  // Phase 3 — Navigation & Hub Extensions
  navTorahCampaigns: string;
  navBusinessErp: string;
  navMaaser: string;
  navAppeals: string;
  navEvents: string;
  hubBusinessTab: string;
  hubMaaserTab: string;
  // Phase 3 — Module K (Sefer Torah Crowdfunding)
  torahTitle: string;
  torahSubtitle: string;
  torahDisclaimer: string;
  torahEscrowShield: string;
  torahTargetLabel: string;
  torahRaisedLabel: string;
  torahSponsorsLabel: string;
  torahLettersStat: string;
  torahParshiyotStat: string;
  torahColumnsStat: string;
  torahStructureMapTitle: string;
  torahStages: Record<string, string>;
  torahTierLabels: Record<string, string>;
  torahCartTitle: string;
  torahAddLineBtn: string;
  torahDedicationTypeLabel: string;
  torahDedicationKinds: Record<string, string>;
  torahHonoreeLabel: string;
  torahDonorNameLabel: string;
  torahContactLabel: string;
  torahPublicWallCheckbox: string;
  torahFinalCeremonyCheckbox: string;
  torahSubmitDemoBtn: string;
  torahDonorWallTitle: string;
  torahCertModalTitle: string;
  torahCertSoferPending: string;
  torahCertSoferConfirmed: string;
  torahCrossSellTitle: string;
  torahCrossSellHint: string;
  torahBookCeremonyCta: string;
  storeTabTorahCampaigns: string;
  torahConfirmAllocationBtn: string;
  torahAdvanceStageBtn: string;
  torahCreateCampaignBtn: string;
  // Phase 3 — Module O (Role-Based Business ERP)
  erpTitle: string;
  erpSubtitle: string;
  erpRoleSofer: string;
  erpRoleStore: string;
  erpRoleReseller: string;
  erpGrossRevenue: string;
  erpDirectCosts: string;
  erpFeesDiscounts: string;
  erpNetProfit: string;
  erpChannelAttribution: string;
  erpLogOfflineBtn: string;
  erpExportPnlCsvBtn: string;
  erpSoferOutputLabel: string;
  erpResellerSpreadLabel: string;
  erpResellerCapitalTiedLabel: string;
  erpResellerVelocityLabel: string;
  erpStoreLowStockAlert: string;
  erpCouponRoiTitle: string;
  erpAddLotBtn: string;
  // Phase 3 — Module P (Custom Fields & Schema Builder)
  schemaBuilderBtn: string;
  schemaBuilderTitle: string;
  schemaTypesTab: string;
  schemaFieldsTab: string;
  schemaLockedTab: string;
  schemaAddTypeBtn: string;
  schemaAddFieldBtn: string;
  schemaVisibilityPublic: string;
  schemaVisibilityPrivate: string;
  schemaArchiveBtn: string;
  schemaArchivedBadge: string;
  schemaTypeFallbackHint: string;
  schemaLockedNotice: string;
  schemaCustomFieldsSection: string;
  // Phase 3 — Module Q (Maaser Kesafim)
  maaserTitle: string;
  maaserSubtitle: string;
  maaserHalachicDisclaimer: string;
  maaserRateLabel: string;
  maaserRate10: string;
  maaserRate20: string;
  maaserRateCustom: string;
  maaserNetBasisLabel: string;
  maaserObligationLabel: string;
  maaserAllocatedLabel: string;
  maaserOwedLabel: string;
  maaserSettledBadge: string;
  maaserRecipientsTitle: string;
  maaserAddRecipientBtn: string;
  maaserTransferBtn: string;
  maaserLedgerTitle: string;
  maaserAnonymousLabel: string;
  maaserBlessingLabel: string;
  maaserRecordTransferBtn: string;
  maaserSimulatedNotice: string;
  maaserRecipientCategories: Record<string, string>;
  maaserMethods: Record<string, string>;
  // Phase 3 — Module R (Community Tzedakah Appeals)
  appealsTitle: string;
  appealsSubtitle: string;
  appealsSubmitBtn: string;
  appealsDonateBtn: string;
  appealsPayFromMaaser: string;
  appealsPrivacyBadge: string;
  appealsVerifiedBadge: string;
  appealsCommunityBadge: string;
  appealsUrgentBadge: string;
  appealsReceiptTitle: string;
  appealsPrivacyWarning: string;
  appealCategories: Record<string, string>;
  // Phase 3 — Module S (Hachnasat Sefer Torah Ceremony Services)
  eventsTitle: string;
  eventsSubtitle: string;
  eventsSearchPlaceholder: string;
  eventsCityFilterLabel: string;
  eventsListServiceBtn: string;
  eventsBookEscrowBtn: string;
  eventsEscrowNote: string;
  eventsPackagesTitle: string;
  eventsSelectDateLabel: string;
  eventsVenuePlaceholder: string;
  eventsGuestsLabel: string;
  eventsCategories: Record<string, string>;
  // Phase 3 — AI Bot Sources
  botSourceTorahCampaign: string;
  botSourceCharityAppeal: string;
  botSourceEventService: string;
  // Phase 4 — Navigation & PWA & Notifications
  navLifecycle: string;
  navCommission: string;
  navTrust: string;
  navCompliance: string;
  navAuctions: string;
  navGabbai: string;
  navSpecialists: string;
  navHeirloom: string;
  pwaInstallBtn: string;
  pwaIosGuide: string;
  pwaOfflineBanner: string;
  notifBellLabel: string;
  notifDrawerTitle: string;
  notifEmptyLabel: string;
  voiceSearchTitle: string;
  transliteratedSearchHint: string;
  // Module T — Manuscript AI/CV Pre-Check
  msCheckBtn: string;
  msTitle: string;
  msSubtitle: string;
  msDisclaimer: string;
  msPresetClean: string;
  msPresetTouch: string;
  msRunBtn: string;
  msToggleLines: string;
  msScoreLabel: string;
  msLinesCountLabel: string;
  msAttachRegistryBtn: string;
  msExportJsonBtn: string;
  msStatusClean: string;
  msStatusFlagged: string;
  // Module U — Lifecycle, QR & Gemach
  lifeTitle: string;
  lifeSubtitle: string;
  lifeHalachicCitation: string;
  lifeAddArtifactBtn: string;
  lifeMarkCheckedBtn: string;
  lifeStatusUpToDate: string;
  lifeStatusDueSoon: string;
  lifeStatusOverdue: string;
  lifeQrCardBtn: string;
  lifeGemachTitle: string;
  lifeGemachRequestBtn: string;
  lifeGemachReturnBtn: string;
  // Module V — Sefer Torah Commission (Shtar Hazmana)
  commTitle: string;
  commSubtitle: string;
  commContractDisclaimer: string;
  commSpecTitle: string;
  commJournalTitle: string;
  commTranchesTitle: string;
  commPrintContractBtn: string;
  commHandCarryBadge: string;
  commSyncLifecycleBtn: string;
  commThirtyDayWarning: string;
  commThirtyDayAction: string;
  commComputerCheckBtn: string;
  commMagiahSignBtn: string;
  // Module W — Trust Infrastructure
  trustTitle: string;
  trustSubtitle: string;
  trustPassportsTab: string;
  trustStolenTab: string;
  trustChatTab: string;
  trustVideoTab: string;
  trustConflictLockNotice: string;
  trustReportStolenBtn: string;
  trustChatMaskedNotice: string;
  trustScheduleVideoBtn: string;
  // Module X — Compliance (Tax & Customs)
  compTitle: string;
  compSubtitle: string;
  compTaxTab: string;
  compCustomsTab: string;
  compTaxDisclaimer: string;
  compSec46CreditLabel: string;
  compIssuePreviewBtn: string;
  compCustomsDisclaimer: string;
  compPrintInvoiceBtn: string;
  // Module Y — Auctions, Comps & Split Payouts
  aucTitle: string;
  aucSubtitle: string;
  aucPlaceBidBtn: string;
  aucMakeOfferBtn: string;
  aucCompsDisclaimer: string;
  aucSplitTitle: string;
  aucAutoMaaserLabel: string;
  aucSyncMaaserBtn: string;
  // Module Z — Gabbai, Specialists & Heirloom Vault
  gabTitle: string;
  gabSubtitle: string;
  gabMultiSigTitle: string;
  gabMultiSigLockNotice: string;
  gabSignGabbaiBtn: string;
  gabSignTreasurerBtn: string;
  specTitle: string;
  specSubtitle: string;
  specRequestBookingBtn: string;
  heirTitle: string;
  heirSubtitle: string;
  heirTransferBtn: string;
  heirPrintTransferBtn: string;
  // Phase 3-4 UI Localization Parity
  loadingModule: string;
  gabInsuredAssetsLabel: string;
  gabOpenEscrowVault: string;
  gabActiveGabbaiLabel: string;
  gabActiveTreasurerLabel: string;
  gabNoMultiSigPending: string;
  gabMultiSigCleared: string;
  gabCoSignBtn: string;
  specSellerContextLabel: string;
  specBaseFeeLabel: string;
  specBookingRequested: string;
  specLinkedPassport: string;
  compDonorTypeLabel: string;
  compDonorIndividualLabel: string;
  compDonorCorporateLabel: string;
  compDraftReceiptNum: string;
  compJurisdictionLabel: string;
  compDonorTaxIdLabel: string;
  compContributionAmountLabel: string;
  compItaRefLabel: string;
  heirArchiveNewBtn: string;
  heirSaveBtn: string;
  heirCustodianLabel: string;
  heirRecipientNameLabel: string;
  heirRelationshipLabel: string;
  heirBlessingLabel: string;
  aucCurrentTopLabel: string;
  aucMinIncLabel: string;
  aucBuyNowLabel: string;
  aucOpenEscrowBtn: string;
  escInspectorSectionTitle: string;
  escAssignInspectorBtn: string;
  escAssignedLabel: string;
  escSellerSelfLabel: string;
}

const ka: TranslationDict = {
  brandName: 'KedushaVault',
  brandTagline: 'სტამი, იუდაიკა და ესქროუ საცავი',
  demoModeBadge: 'დემო რეჟიმი',
  bagButton: 'ჩანთა',
  navMarketplace: 'სტამის მარკეტი',
  navJudaica: 'იუდაიკას ბუტიკი',
  navCalendar: 'დღესასწაულების კალენდარი',
  navEscrow: 'ესქროუ',
  navRegistry: 'რეესტრი',
  navBuyerHub: 'მყიდველის ჰაბი',
  navStoreDashboard: 'მაღაზიის დაშბორდი',
  navMarketingBot: 'AI ბოტი',
  mobileNavMarket: 'სტამი',
  mobileNavBoutique: 'იუდაიკა',
  mobileNavEscrow: 'ესქროუ',
  mobileNavRegistry: 'რეესტრი',
  mobileNavHub: 'ჰაბი',
  hubBuyerTab: 'მყიდველის ჰაბი',
  hubStoreTab: 'მაღაზიის დაშბორდი',
  hubBotTab: 'AI ბოტი',
  simulatedBannerNotice: 'სიმულირებული ლოკალური დემო გარემო · ავთენტური SHA-256 ჰეშირება და IndexedDB მედია',
  all: 'ყველა',
  searchPlaceholder: 'ძებნა სახელით, სოფერით, კოდით ან ჰეშით...',
  judaicaSearchPlaceholder: 'ძებნა იუდაიკაში (მეილი, მეგილის ჩასადები, ხანუქია, მასალა...)',
  registrySearchPlaceholder: 'შეიყვანეთ ID (KV-101, JD-203) ან SHA-256 ჰეში...',
  close: 'დახურვა',
  cancel: 'გაუქმება',
  save: 'შენახვა',
  delete: 'წაშლა',
  edit: 'რედაქტირება',
  duplicate: 'დუბლირება',
  create: 'შექმნა',
  apply: 'გამოყენება',
  resetDemoData: 'დემო მონაცემების განულება',
  resetConfirmText: 'დარწმუნებული ხართ? წაიშლება ლოკალური შეკვეთები და ატვირთული ფოტოები.',
  noResultsTitle: 'ჩანაწერი ვერ მოიძებნა',
  noResultsHint: 'შეცვალეთ საძიებო სიტყვა ან გაასუფთავეთ ფილტრები.',
  clearFilters: 'ფილტრების გასუფთავება',
  demoLabel: 'დემო',
  simulatedDataNotice: 'საცდელი / სიმულირებული მონაცემები',
  stamHeroKicker: 'დაცული სტამის საცავი',
  stamHeroTitle: 'სერტიფიცირებული სეფერ თორა, თფილინი და მეზუზა ესქროუ დაცვით',
  stamHeroSubtitle: 'ყოველი წმინდა გრაგნილი გადის მაგიაჰის შემოწმებას, ინახება SHA-256 რეესტრში და იცავს მყიდველს ესქროუთი.',
  stamHeroPrimaryCta: 'იუდაიკას ბუტიკის ნახვა (თორის სამოსი და სხვა)',
  stamHeroSecondaryCta: 'რეესტრის შემოწმება',
  verifiedCatalogCount: 'ვერიფიცირებული სტამი',
  escrowProtectedLabel: 'ესქროუ დაცვა',
  categoryAll: 'ყველა',
  catMezuzah: 'მეზუზა',
  catTefillin: 'თფილინი',
  catMegillah: 'მეგილა',
  catSeferTorah: 'სეფერ თორა',
  catInspection: 'შემოწმება',
  detailsBtn: 'დეტალები',
  buyViaEscrowBtn: 'ესქროუთი ყიდვა',
  verifyInRegistryBtn: 'რეესტრში შემოწმება',
  pairMezuzahCaseHint: 'შეუხამეთ მეზუზის ჩასადები',
  pairMegillahCaseHint: 'შეუხამეთ მეგილის ჩასადები',
  certifiedStamBadge: 'სტამის კაშრუთი',
  certifiedJudaicaBadge: 'ოსტატის პროვენანსი',
  scriptStyleLabel: 'დამწერლობა (ქსავი)',
  dimensionsLabel: 'ზომა / სპეციფიკაცია',
  inspectionDateLabel: 'შემოწმების თარიღი',
  certifierLabel: 'მაგიაჰი / ორგანო',
  promoCodeLabel: 'პრომო კუპონი',
  promoCodePlaceholder: 'მაგ: VAULT10, SHALOM25',
  applyCouponBtn: 'გამოყენება',
  couponAppliedMsg: 'კუპონი გააქტიურდა',
  couponInvalidMsg: 'კუპონი არასწორია ან ვადაგასულია',
  couponMinOrderMsg: 'მინიმალური შეკვეთის თანხა არ არის მიღწეული',
  watchlistAdd: 'შენახვა',
  watchlistSaved: 'შენახულია',
  buyerNameLabel: 'მყიდველის სახელი',
  buyerNamePlaceholder: 'შეიყვანეთ მყიდველის სახელი',
  statusAvailable: 'მარაგშია',
  statusLowStock: 'მცირე მარაგი',
  statusReserved: 'დაჯავშნილია',
  statusSold: 'გაყიდულია',
  statusDraft: 'მონახაზი',
  judaicaHeroKicker: 'ლუქს იუდაიკას ბუტიკი',
  judaicaHeroTitle: 'სეფერ თორის სამოსი, ვერცხლის კლეი კოდეში და სადღესასწაულო იუდაიკა',
  judaicaHeroSubtitle: 'ინდივიდუალური ქარგვა და გრავირება ლაივ ესკიზით, სინაგოგისა და ოჯახური მემკვიდრეობისთვის.',
  openBagBtn: 'ჩანთის გახსნა',
  groupAll: 'ყველა ჯგუფი',
  groupTorahSynagogue: 'თორა და სინაგოგა',
  groupCasesCovers: 'ჩასადებები და შალითები',
  groupShabbatHavdalah: 'შაბათი და ჰავდალა',
  groupHolidays: 'დღესასწაულები',
  groupEverydayGifts: 'საჩუქრები და ყოველდღიური',
  filterMaterial: 'მასალა',
  filterTradition: 'ტრადიცია',
  filterAvailability: 'ხელმისაწვდომობა',
  filterCustomizableOnly: 'მხოლოდ პერსონალიზებადი',
  filterSeason: 'სეზონი / დღესასწაული',
  sortLabel: 'დალაგება',
  sortFeatured: 'რჩეული',
  sortPriceAsc: 'ფასი: ზრდადობით',
  sortPriceDesc: 'ფასი: კლებადობით',
  availAll: 'ყველა',
  availInStock: 'მარაგშია',
  availMadeToOrder: 'შეკვეთით მზადდება',
  madeToOrderBadge: 'შეკვეთით',
  inStockBadge: 'მარაგშია',
  leadTimeLabel: 'დამზადების ვადა',
  embroideryAvailable: 'ქარგვა ხელმისაწვდომია',
  engravingAvailable: 'გრავირება ხელმისაწვდომია',
  customizeDetailsBtn: 'პერსონალიზაცია / დეტალები',
  addToBagBtn: 'ჩანთაში დამატება',
  compatibleScrollLabel: 'თავსებადი გრაგნილი',
  studioTitle: 'პერსონალიზაციის სტუდია',
  studioEmbroideryMode: 'ქარგვა',
  studioEngravingMode: 'გრავირება',
  studioFabricColor: 'ქსოვილის ფერი',
  studioThreadColor: 'ძაფის ფერი',
  studioDedicationText: 'მიძღვნის ტექსტი (ქართული / ებრაული / ინგლისური)',
  studioDedicationPlaceholder: 'მაგ: לע״נ ... / ოჯახის სახელით',
  studioFontStyle: 'შრიფტის სტილი',
  fontClassicHebrew: 'კლასიკური ივრითი',
  fontTraditionalScript: 'ტრადიციული კალიგრაფია',
  fontModernSans: 'თანამედროვე სანს',
  studioCustomDimensions: 'ინდივიდუალური ზომები (სმ)',
  heightCmLabel: 'სიმაღლე (სმ)',
  diameterCmLabel: 'დიამეტრი (სმ)',
  widthCmLabel: 'სიგანე (სმ)',
  giftWrapLabel: 'სასაჩუქრე შეფუთვა და მიძღვნის ბარათი',
  giftCardPlaceholder: 'ბარათის ტექსტი (არასავალდებულო)...',
  basePriceLabel: 'საბაზისო ფასი',
  customizationFeeLabel: 'პერსონალიზაციის საფასური',
  giftWrapFeeLabel: 'შეფუთვის საფასური',
  lineTotalLabel: 'ჯამური ფასი',
  addCustomizedToBagBtn: 'პერსონალიზებული ნივთის ჩანთაში დამატება',
  buyCustomizedEscrowBtn: 'ესქროუთი დაუყოვნებლივ ყიდვა',
  livePreviewLabel: 'ლაივ ესკიზის პრევიუ',
  fabricNavy: 'მუქი ლურჯი',
  fabricBurgundy: 'სამეფო ბორდო',
  fabricIvory: 'სპილოსძვლისფერი',
  fabricEmerald: 'ზურმუხტისფერი',
  fabricObsidian: 'შავი ობსიდიანი',
  threadGold: 'ანტიკური ოქრო',
  threadSilver: 'ვერცხლისფერი',
  threadWhite: 'თეთრი',
  threadRoyalBlue: 'სამეფო ლურჯი',
  cartTitle: 'იუდაიკას ჩანთა',
  cartEmptyTitle: 'ჩანთა ცარიელია',
  cartEmptyHint: 'დაამატეთ ნივთები იუდაიკას ბუტიკიდან ან შექმენით პერსონალიზებული დიზაინი.',
  cartSubtotal: 'ქვეჯამი',
  cartDiscount: 'კუპონის ფასდაკლება',
  cartShippingEstimate: 'დაზღვეული მიწოდება (პრევიუ)',
  cartShippingEstimateValue: 'დაითვლება ესქროუში (დემო)',
  cartTotal: 'სულ გადასახდელი',
  cartCheckoutEscrowBtn: 'ესქროუთი გაფორმება (დემო)',
  cartRemoveItem: 'წაშლა',
  cartCustomSpecSummary: 'პერსონალიზაციის დეტალები',
  storefrontVerifiedBadge: 'ვერიფიცირებული მაღაზია',
  storefrontTabStam: 'სტამის გრაგნილები',
  storefrontTabJudaica: 'იუდაიკას კატალოგი',
  storefrontWhatsapp: 'WhatsApp კავშირი',
  storefrontTelegram: 'Telegram კავშირი',
  storefrontHours: 'სამუშაო საათები',
  escrowTitle: 'ესქროუ დაცვის საცავი',
  escrowSubtitle: 'თანხა იბლოკება ლოკალურ სიმულირებულ ესქროუში მიწოდებისა და მყიდველის ინსპექტირების დადასტურებამდე.',
  escrowFilterAll: 'ყველა',
  escrowFilterActive: 'აქტიური',
  escrowFilterCompleted: 'დასრულებული',
  escrowFilterDisputed: 'დავა',
  escrowDeptAll: 'ყველა დეპარტამენტი',
  escrowStatusInEscrow: 'ესქროუში დაბლოკილი',
  escrowStatusShipped: 'გაგზავნილია',
  escrowStatusInspection: 'ინსპექტირება',
  escrowStatusCompleted: 'დასრულებული',
  escrowStatusDisputed: 'დავა გახსნილია',
  escrowStatusRefunded: 'თანხა დაბრუნდა',
  proofNotRequired: 'ესკიზი არ სჭირდება',
  proofPending: 'ესკიზის დადასტურება მოლოდინში',
  proofApproved: 'ესკიზი დადასტურებულია',
  proofInProduction: 'წარმოებაშია',
  proofReadyToShip: 'გასაგზავნად მზადაა',
  approveCustomProofBtn: 'ესკიზის დადასტურება',
  markShippedBtn: 'გაგზავნილად მონიშვნა',
  trackingPlaceholder: 'თრექინგ კოდი (მაგ: IL-994120)',
  confirmDeliveryBtn: 'მიწოდების დადასტურება (ინსპექტირება)',
  releaseFundsBtn: 'თანხის გაშვება გამყიდველთან',
  confirmReleasePrompt: 'დაადასტურეთ თანხის საბოლოო გაშვება გამყიდველთან?',
  confirmReleaseYes: 'დიახ, გაუშვი თანხა',
  openDisputeBtn: 'დავის გახსნა',
  disputeReasonPlaceholder: 'მიუთითეთ დავის მიზეზი...',
  submitDisputeBtn: 'დავის გაგზავნა',
  resolveReleaseSellerBtn: 'გადაწყვეტილება: თანხა გამყიდველს',
  resolveRefundBuyerBtn: 'გადაწყვეტილება: დაბრუნება მყიდველს',
  auditLogToggle: 'აუდიტის ჟურნალი',
  bundleItemsLabel: 'შეკვეთის პაკეტი',
  insurancePreviewLabel: 'დაზღვევის პრევიუ',
  registryTitle: 'კრიპტოგრაფიული ავთენტურობის რეესტრი',
  registrySubtitle: 'ამოწმებს SHA-256 ჩანაწერებს და მკაცრად განასხვავებს ჰალახურ სტამის სერტიფიკატებს იუდაიკას ოსტატური პროვენანსისგან.',
  registryFilterAll: 'ყველა ჩანაწერი',
  registryFilterStam: 'სტამის კაშრუთი',
  registryFilterJudaica: 'იუდაიკას ოსტატი / პრობა',
  registryOcrButton: 'სერტიფიკატის OCR სკანირება (ფაზა 2)',
  registryVerifiedFound: 'ვერიფიცირებული ჩანაწერი ნაპოვნია',
  registryNotFound: 'ჩანაწერი ვერ მოიძებნა',
  registryKindStam: 'ჰალახური სტამის სოფერის სერტიფიკატი',
  registryKindJudaica: 'იუდაიკას მასალის / ოსტატის პროვენანსი',
  registryProvenanceTitle: 'პროვენანსის ქრონოლოგია',
  registryViewCertBtn: 'ციფრული სერტიფიკატის ნახვა',
  registrySimulatedLedgerNote: 'დემო ჰეშები გამოთვლილია რეალური ბრაუზერის SHA-256 API-ით (სიმულირებული რეესტრი).',
  certModalTitle: 'ავთენტურობის ციფრული სერტიფიკატი',
  certCopyHash: 'ჰეშის კოპირება',
  certPrintBtn: 'ბეჭდვა',
  buyerHubTitle: 'მყიდველის პირადი ჰაბი',
  buyerHubSubtitle: 'აკონტროლეთ აქტიური ესქროუ შეკვეთები, შენახული ნივთები, პერსონალიზაციები და სერტიფიკატები.',
  kpiTotalSpend: 'საერთო დანახარჯი',
  kpiActiveEscrow: 'აქტიური ესქროუ',
  kpiCompletedDeals: 'დასრულებული გარიგება',
  kpiTrustScore: 'ნდობის რეიტინგი',
  baselineDemoHint: 'მოიცავს დემო საბაზისო მაჩვენებელს ($1,630 მყიდველი / $18,450 გამყიდველი)',
  buyerOrdersSection: 'ჩემი შეკვეთები (სტამი და იუდაიკა)',
  buyerWatchlistSection: 'რჩეული ნივთები',
  buyerCustomSpecsSection: 'პერსონალიზაციის სპეციფიკაციები',
  buyerCertificatesSection: 'ჩემი სერტიფიკატების საცავი',
  storeDashTitle: 'მაღაზიის მართვის დაშბორდი',
  storeDashSubtitle: 'ორ-დეპარტამენტიანი კატალოგი, მედია საცავი, ესქროუ შეკვეთები, ფინანსური ჟურნალი და კუპონები.',
  storeTabOverview: 'მიმოხილვა',
  storeTabProfile: 'პროფილი და ბრენდინგი',
  storeTabCatalog: 'კატალოგი და მარაგი',
  storeTabOrders: 'შეკვეთები და დამზადება',
  storeTabLedger: 'ფინანსური ჟურნალი',
  storeTabCoupons: 'კუპონები',
  storeTabSettings: 'პარამეტრები და საცავი',
  storeGrossSales: 'მთლიანი გაყიდვები',
  storeHeldEscrow: 'ესქროუში დაკავებული',
  storeNetPayout: 'წმინდა გასაცემი თანხა',
  storeActiveListings: 'აქტიური ნივთები',
  storePendingProofs: 'ესკიზები მოლოდინში',
  storeMediaUsage: 'მედია საცავი',
  storeDeptBreakdown: 'დეპარტამენტების წილი',
  storeRevenueChartTitle: 'შემოსავლების დინამიკა (სტამი vs იუდაიკა)',
  storeQuickNewStam: '+ ახალი სტამი',
  storeQuickNewJudaica: '+ ახალი იუდაიკა',
  storeQuickNewCoupon: '+ ახალი კუპონი',
  storeQuickPreviewShop: 'მაღაზიის პრევიუ',
  storeNameLabel: 'მაღაზიის დასახელება',
  storeSlugLabel: 'საჯარო მისამართი (slug)',
  storeTaglineLabel: 'სლოგანი',
  storeBioLabel: 'აღწერა',
  storeLocationLabel: 'მდებარეობა',
  storeCredentialsLabel: 'სერტიფიკაცია / ლიცენზია',
  storeThemeLabel: 'ბრენდის ფერთა თემა',
  storeLogoUploaderLabel: 'მაღაზიის ლოგოს ატვირთვა',
  storeBannerUploaderLabel: 'მაღაზიის ჰერო ბანერის ატვირთვა',
  storeNewListingBtn: 'ახალი პროდუქტის დამატება',
  storeEditListingTitle: 'ნივთის რედაქტირება',
  storeCreateListingTitle: 'ახალი ნივთის შექმნა',
  storeDepartmentLabel: 'დეპარტამენტი',
  storeDeptStam: 'სტამის გრაგნილი',
  storeDeptJudaica: 'იუდაიკას ნაკეთობა',
  storeItemTitleLabel: 'დასახელება',
  storeItemPriceLabel: 'ფასი (USD)',
  storeItemStockLabel: 'მარაგი (რაოდენობა)',
  storeItemCategoryLabel: 'კატეგორია',
  storeItemDimensionsLabel: 'ზომები / ფორმატი',
  storeItemDescriptionLabel: 'აღწერა',
  storeItemCertifierLabel: 'სერტიფიცირების ორგანო / ოსტატი',
  storeItemMaterialLabel: 'მასალა',
  storeItemTraditionLabel: 'ტრადიცია',
  storeItemCustomizationLabel: 'პერსონალიზაციის რეჟიმი',
  storeItemMadeToOrderLabel: 'მზადდება შეკვეთით',
  storeItemLeadTimeLabel: 'დამზადების დრო',
  storeItemPhotosLabel: 'პროდუქტის ფოტო გალერეა (მაქს. 6)',
  storePromoteBotBtn: 'AI ბოტით რეკლამა',
  storeSendProofBtn: 'ესკიზის სტატუსი',
  storeStartProdBtn: 'წარმოების დაწყება',
  storeMarkReadyBtn: 'გასაგზავნად მზადაა',
  storePrintPackingSlipBtn: 'შეფუთვის ფურცელი',
  storePackingSlipTitle: 'სახელოსნოსა და მიწოდების ფურცელი',
  storeExportCsvBtn: 'CSV ექსპორტი',
  storeLedgerDept: 'დეპარტამენტი',
  storeLedgerGross: 'მთლიანი',
  storeLedgerDiscount: 'ფასდაკლება',
  storeLedgerFee: 'საკომისიო',
  storeLedgerNet: 'წმინდა',
  storeLedgerStatus: 'სტატუსი',
  storeCouponCodeLabel: 'კუპონის კოდი',
  storeCouponTypeLabel: 'ტიპი',
  storeCouponValueLabel: 'მნიშვნელობა',
  storeCouponMinOrderLabel: 'მინ. შეკვეთა (USD)',
  storeCouponCreateBtn: 'კუპონის შექმნა',
  storePlatformFeeLabel: 'პლატფორმის საკომისიო (%)',
  storeInspectionWindowLabel: 'ინსპექტირების ფანჯარა (დღე)',
  storeStorageBackendTitle: 'მედია საცავის არქიტექტურა',
  storeViewSqlRulesBtn: 'SQL და Firebase წესების ნახვა',
  botTitle: 'AI მარკეტინგის ბოტი',
  botSubtitle: 'ქმნის მრავალენოვან პოსტებსა და Telegram Bot API პაკეტებს სტამისა და იუდაიკას კატალოგისთვის.',
  botSourceModeLabel: 'წყაროს ტიპი',
  botSourceStam: 'სტამის ნივთი',
  botSourceJudaica: 'იუდაიკას ნივთი',
  botSourceCustom: 'საკუთარი ტექსტი',
  botSelectItemLabel: 'აირჩიეთ პროდუქტი',
  botChannelLabel: 'არხი',
  botOutputLangLabel: 'გენერაციის ენა',
  botToneLabel: 'ტონი',
  botToneTrust: 'ნდობა და სერტიფიკაცია',
  botToneProfessional: 'დეტალური აღწერა',
  botToneConcise: 'მოკლე შეტყობინება',
  botIncludeCouponLabel: 'პრომო კუპონის დამატება (VAULT10)',
  botCustomPromptLabel: 'თემა / აქცენტი',
  botCustomPromptPlaceholder: 'მაგ: პურიმის წინა ფასდაკლება ვერცხლის მეგილის ჩასადებებზე...',
  botGenerateBtn: 'ტექსტის გენერირება',
  botCopyBtn: 'ტექსტის კოპირება',
  botToggleJsonBtn: 'Telegram Bot JSON',
  botHistoryTitle: 'შექმნილი კამპანიების ისტორია',
  botApiNotice: 'ლოკალური შაბლონის რეჟიმი აქტიურია (სურვილისამებრ ჩაირთვება VITE_MARKETING_API_URL სერვერის პროქსით).',
  mediaPublicBadge: 'საჯარო კატალოგის ბაკეტი',
  mediaPrivateBadge: 'დაცული პირადი საცავი',
  mediaDropzoneTitle: 'გადმოათრიეთ სურათები ან აირჩიეთ ფაილი',
  mediaDropzoneHint: 'WebP/JPEG/PNG ავტომატურად იკუმშება (მაქს. 10 MB, EXIF იშლება, SHA-256 ითვლება)',
  mediaPickFilesBtn: 'ფოტოების არჩევა',
  mediaSetPrimaryBtn: 'მთავარ ფოტოდ',
  mediaPrimaryLabel: 'მთავარი',
  mediaMoveEarlier: 'წინ',
  mediaMoveLater: 'უკან',
  mediaCaptionPlaceholder: 'ალტ ტექსტი / აღწერა...',
  mediaSavedBytesLabel: 'დაზოგილი ზომა',
  mediaLocalStorageNotice: 'ინახება ლოკალურად ამ ბრაუზერში (IndexedDB დემო რეჟიმი)',
  mediaErrorMime: 'დაშვებულია მხოლოდ JPEG, PNG ან WebP (სერტიფიკატებზე ასევე PDF).',
  mediaErrorSize: 'ფაილი აღემატება 10 MB ლიმიტს.',
  mediaErrorMaxCount: 'მაქსიმალური გალერეის რაოდენობა მიღწეულია.',
  demoModalTitle: 'KedushaVault — დემო რეჟიმი და არქიტექტურა',
  demoModalIntro: 'ფაზა 1 სრულად მუშაობს ოფლაინ ბრაუზერში გარე API გასაღებების გარეშე, რეალური SHA-256 კრიპტოგრაფიით და IndexedDB მედია საცავით.',
  demoModalLocalItems: 'ლოკალურად მუშაობს: ესქროუ სტატუსები, კუპონები, პერსონალიზაციის სტუდია, კატალოგის CRUD, CSV ექსპორტი, AI შაბლონები და IndexedDB ფოტო ატვირთვა.',
  demoModalProdItems: 'პროდაქშენ ადაპტერები: Supabase/Firebase Auth+Storage, Stripe Connect, Polygon რეესტრი და სერვერის Gemini პროქსი.',
  demoModalFxTitle: 'ვალუტის კონფიგურაცია (სარეზერვო დემო კურსები)',
  demoModalStorageTitle: 'მედია საცავის სტატუსი',
  toastEscrowCreated: 'ესქროუ გარიგება შეიქმნა',
  toastAddedToBag: 'ნივთი დაემატა ჩანთაში',
  toastCopied: 'დაკოპირდა',
  toastSaved: 'ცვლილებები შენახულია',
  toastMediaUploaded: 'მედია წარმატებით შეიკუმშა და შეინახა',
  toastMediaRemoved: 'მედია წაიშალა',
  toastListingPublished: 'პროდუქტი გამოქვეყნდა და ჰეში დაიბეჭდა',
  toastResetDone: 'დემო მონაცემები განულდა საწყის მდგომარეობაზე',
  toastFundsReleased: 'ესქროუ თანხა გაშვებულია გამყიდველთან',
  toastDisputeOpened: 'დავა გაიხსნა — ესქროუ გაყინულია',
  stamCategories: {
    Mezuzah: 'მეზუზა',
    Tefillin: 'თფილინი',
    Megillah: 'მეგილა',
    SeferTorah: 'სეფერ თორა',
    Inspection: 'შემოწმება',
  },
  judaicaGroups: {
    torah_synagogue: 'თორა და სინაგოგა',
    cases_covers: 'ჩასადებები და შალითები',
    shabbat_havdalah: 'შაბათი და ჰავდალა',
    holidays: 'დღესასწაულები',
    everyday_gifts: 'საჩუქრები და ყოველდღიური',
  },
  judaicaCategories: {
    TorahMantle: 'სეფერ თორის სამოსი (მეილი)',
    TorahHardCase: 'მყარი თორის კოლოფი (თიკი)',
    TorahCrown: 'თორის გვირგვინი (კეტერი)',
    TorahFinials: 'რიმონები',
    TorahBreastplate: 'ტასი (სამკერდე)',
    TorahYad: 'იადი (საჩვენებელი)',
    TorahGartel: 'თორის სარტყელი',
    Parochet: 'ფაროხეტი',
    BimahCover: 'ბიმას გადასაფარებელი',
    MegillahCase: 'მეგილის ჩასადები',
    MezuzahCase: 'მეზუზის ჩასადები',
    TallitTefillinBag: 'ტალითისა და თფილინის ჩანთა',
    KiddushCup: 'კიდუშის სასმისი',
    Candlesticks: 'შაბათის შანდლები',
    HavdalahSet: 'ჰავდალის ნაკრები',
    ChallahSet: 'ხალას დაფა და გადასაფარებელი',
    NetilatCup: 'ხელის დასაბანი სასმისი',
    Hanukkiah: 'ხანუქია',
    SederPlate: 'სედერის თეფში',
    EtrogBox: 'ეთროგის ყუთი',
    Shofar: 'შოფარი',
    TallitTzitzit: 'ტალითი და ციცითი',
    Kippah: 'კიპა',
    SiddurCover: 'სიდურის ყდა',
    TzedakahBox: 'ცედაკას ყუთი',
    WallArtGift: 'კედლის არტი და საჩუქარი',
  },
  judaicaMaterials: {
    velvet_silk: 'ხავერდი და აბრეშუმი',
    sterling_925: '925 სტერლინგის ვერცხლი',
    silver_plated: 'მოვერცხლილი',
    olive_wood: 'ზეთისხილის ხე',
    jerusalem_stone: 'იერუსალიმის ქვა',
    brass_pewter: 'თითბერი და კალა',
    genuine_leather: 'ნატურალური ტყავი',
    anodized_aluminum: 'ანოდირებული ალუმინი',
    crystal_glass: 'ბროლი და მინა',
    ceramic: 'კერამიკა',
    natural_horn: 'ნატურალური რქა',
  },
  judaicaTraditions: {
    ashkenazi: 'აშქენაზური',
    sephardi_mizrahi: 'სეფარდული / მიზრახი',
    chassidic: 'ხასიდური',
    modern_universal: 'თანამედროვე / უნივერსალური',
  },
  seasonalTags: {
    purim: 'პურიმი',
    pesach: 'ფესახი',
    hanukkah: 'ხანუქა',
    rosh_hashanah: 'როშ ჰაშანა',
    shabbat: 'შაბათი',
    wedding: 'ქორწილი / ხუფა',
    synagogue: 'სინაგოგა',
    shavuot: 'შავუოთი',
    sukkot: 'სუქოთი',
  },
  inventoryStatuses: {
    available: 'მარაგშია',
    lowStock: 'მცირე მარაგი',
    reserved: 'დაჯავშნილია',
    sold: 'გაყიდულია',
    draft: 'მონახაზი',
  },
  escrowStatuses: {
    inEscrow: 'ესქროუში დაბლოკილი',
    shipped: 'გაგზავნილია',
    inspection: 'ინსპექტირება',
    completed: 'დასრულებული',
    disputed: 'დავა გახსნილია',
    refunded: 'თანხა დაბრუნდა',
  },
  proofStatuses: {
    not_required: 'ესკიზი არ სჭირდება',
    pending_proof: 'ესკიზის დადასტურება მოლოდინში',
    proof_approved: 'ესკიზი დადასტურებულია',
    in_production: 'წარმოებაშია',
    ready_to_ship: 'გასაგზავნად მზადაა',
  },
  ocrModalTitle: 'სერტიფიკატის OCR და AI ვერიფიკაცია',
  ocrModalSubtitle: 'კერძო დაცულ საცავში სკანირება, ველების ამოღება და რეესტრის ჰეშთან შედარება.',
  ocrUploadLabel: 'ატვირთეთ სერტიფიკატის ფოტო ან PDF (დაცული საცავი)',
  ocrPresetAuthenticBtn: 'ავთენტური KV-101 ტესტი',
  ocrPresetMismatchBtn: 'შეუსაბამო სერტიფიკატის ტესტი',
  ocrRunScanBtn: 'სკანირების გაშვება',
  ocrStageCapture: 'დოკუმენტის მიღება',
  ocrStageVault: 'დაცულ საცავში შენახვა',
  ocrStageExtract: 'OCR ველების ამოღება',
  ocrStageCrossCheck: 'რეესტრის ჰეშის შედარება',
  ocrStageAnomaly: 'ანომალიების ანალიზი',
  ocrFieldCertId: 'სერტიფიკატის ID',
  ocrFieldSofer: 'სოფერი / მაგიაჰი',
  ocrFieldScript: 'დამწერლობა',
  ocrFieldDate: 'თარიღი',
  ocrFieldHash: 'ამოღებული ჰეში',
  ocrConfidenceLabel: 'სიმულირებული სიზუსტე',
  ocrMatchMatched: 'ემთხვევა რეესტრს',
  ocrMatchMismatch: 'ჰეშის შეუსაბამობა',
  ocrMatchUnregistered: 'არარეგისტრირებული',
  ocrAttachRegistryBtn: 'რეესტრში მიმაგრება',
  ocrPrefillListingBtn: 'ახალ განცხადებაში შევსება',
  ocrSaveDossierBtn: 'დოსიეში შენახვა',
  ocrLocalModeNotice: 'მუშაობს ლოკალური სიმულირებული OCR რეჟიმით (სერვერის Gemini Vision-ზე გადართვა VITE_OCR_API_URL-ით).',
  ocrHistoryTitle: 'OCR შემოწმებების ისტორია',
  insTitle: 'ტვირთის ღირებულებაზე დაფუძნებული დაზღვევა',
  insIllustrativeBadge: 'საცდელი დემო შეფასება (არ არის ცოცხალი სადაზღვევო კვოტა)',
  insCorridorLabel: 'მიწოდების კორიდორი',
  insTierLabel: 'დაფარვის დონე',
  insTierStandard: 'სტანდარტული დაზღვეული',
  insTierEnhanced: 'გაძლიერებული (სტამი/ვერცხლი)',
  insTierVault: 'Vault კარიდან კარამდე',
  insCorridorDomestic: 'ისრაელის შიდა',
  insCorridorIlGeo: 'ისრაელი ↔ საქართველო',
  insCorridorIlUsEu: 'ისრაელი ↔ აშშ / ევროპა',
  insCorridorIntl: 'საერთაშორისო ექსპრესი',
  insDeclaredValue: 'დეკლარირებული ღირებულება',
  insPremium: 'სავარაუდო პრემია',
  insDeductible: 'ფრანშიზა',
  insMaxCoverage: 'მაქსიმალური დაფარვა',
  insEstimatedDays: 'მიწოდების ვადა',
  insPolicyRef: 'დემო პოლისის კოდი',
  inspectBtn: 'AR/VR ინსპექტირება',
  inspectModalTitle: 'AR / VR და მაღალი სიზუსტის ოპტიკური ინსპექტორი',
  inspectModeLoupe: '2D ლუპა',
  inspectMode3D: '3D საცავი',
  inspectModeAR: 'AR კამერა',
  inspectModeVR: 'VR სტერეო',
  inspectFilterDaylight: 'დღის შუქი',
  inspectFilterInk: 'მელნის კონტრასტი',
  inspectFilterBacklight: 'კლაფის განათება',
  inspectZoomLabel: 'გადიდება',
  inspectSpecimenCaption: 'საცდელი ვიზუალური ნიმუში (რეალური ფოტოების ატვირთვის შემთხვევაში გამოჩნდება გამყიდველის ფოტოები).',
  inspectArActiveMsg: 'კამერის AR პრევიუ აქტიურია — მასშტაბური განლაგების სახელმძღვანელო.',
  inspectArFallbackMsg: 'კამერა მიუწვდომელია — ნაჩვენებია სტუდიური AR ოთახის სიმულაცია.',
  inspectVrReadyMsg: 'WebXR immersive-vr მხარდაჭერილია ამ მოწყობილობაზე.',
  inspectVrFallbackMsg: 'VR სტერეო პრევიუ (სრული WebXR რეჟიმისთვის საჭიროა თავსებადი ჰედსეტი).',
  disputeProtocolBtn: 'ჰალახური დავის პროტოკოლი',
  disputeModalTitle: '5-ეტაპიანი ჰალახური დავის გადაწყვეტის პროტოკოლი',
  disputeDisclaimer: 'გაფრთხილება: ეს არის მტკიცებულებების დოკუმენტირების და მედიაციის (ფეშარა) ციფრული სტანდარტული პროცესი და არ წარმოადგენს სავალდებულო ჰალახურ პსაკს და არ ცვლის უფლებამოსილ ბეით დინს.',
  disputeStageFiling: '1. განაცხადი',
  disputeStageEvidence: '2. მტკიცებულებები',
  disputeStagePeshara: '3. ფეშარა მედიაცია',
  disputeStagePanel: '4. ბეით დინ პანელი',
  disputeStageResolved: '5. გადაწყვეტილი',
  disputeCategoryLabel: 'დავის კატეგორია',
  disputeCatAuthenticity: 'ავთენტურობა / კაშრუთი',
  disputeCatDamage: 'დაზიანება ტრანზიტში',
  disputeCatDelay: 'მიწოდების დაგვიანება',
  disputeCatMismatch: 'აღწერის შეუსაბამობა',
  disputeCatCustomSpec: 'ქარგვის / გრავირების შეუსაბამობა',
  disputeTrackLabel: 'სასურველი ტრეკი',
  disputeTrackPeshara: 'ფეშარა (მედიაცია)',
  disputeTrackPanel: 'ბეით დინის პანელი',
  disputeClaimSummaryLabel: 'პრეტენზიის აღწერა',
  disputeEvidenceUploadLabel: 'ფოტო მტკიცებულებების ატვირთვა (დაცული საცავი)',
  disputeAttachedAuditLabel: 'ავტომატურად მიმაგრებული ესქროუსა და რეესტრის მონაცემები',
  disputePesharaProposalLabel: 'კომპრომისის შეთავაზება (ფეშარა)',
  disputePesharaAcceptBtn: 'მხარეთა შეთანხმების დაფიქსირება',
  disputePanelRefLabel: 'გარე პანელის / ბეით დინის რეფერენსი',
  disputePanelNotesLabel: 'პანელის განხილვის ჩანაწერები',
  disputePartialSplitBtn: 'არბიტრი: ნაწილობრივი გაყოფა',
  disputeResolutionNotesLabel: 'გადაწყვეტილების დასაბუთება',
  disputePrintDossierBtn: 'სრული დოსიეს ბეჭდვა',
  calendarTitle: 'ებრაული დღესასწაულების კალენდარი (5787–5788)',
  calendarSubtitle: 'ვერიფიცირებული თარიღები, დამზადებისა და მიწოდების ვადები და რეკომენდებული სტამი/იუდაიკა.',
  calendarZmanimNotice: 'ყველა დღესასწაული იწყება წინა საღამოს მზის ჩასვლიდან; ზუსტი სანთლის ანთებისა და მარხვის დრო მოითხოვს ქალაქის ზმანიმის სერვისს.',
  observanceIsrael: 'ისრაელი (ერეც ისრაელი)',
  observanceDiaspora: 'დიასპორა (საქართველო / აშშ / ევროპა)',
  daysUntilLabel: 'დღე დარჩა',
  holidayInProgressLabel: 'მიმდინარეობს ახლა',
  holidayOrderByLabel: 'შეუკვეთეთ ადრე: პერსონალიზაციისა და საერთაშორისო მიწოდებისთვის (+14–21 დღე)',
  holidayMatchingProducts: 'შესაბამისი კატალოგი',
  holidayGeneratePromoBtn: 'AI ბოტში პრომოს შექმნა',
  holidaySunsetBoundaryLabel: 'მზის ჩასვლა → დაბნელება',
  storeTabBanners: 'სეზონური ბანერები',
  bannerEnabledLabel: 'აქტიური ბანერი',
  bannerHeadlineLabel: 'სათაური',
  bannerSubtitleLabel: 'ქვესათაური',
  bannerCtaLabel: 'ღილაკის ტექსტი',
  bannerLeadDaysLabel: 'ჩვენება რამდენი დღით ადრე',
  bannerCouponLabel: 'მიბმული კუპონი',
  bannerCustomImageLabel: 'საკუთარი ბანერის სურათი',
  bannerPreviewNotice: 'ბანერის ლაივ პრევიუ',
  botSourceHoliday: 'დღესასწაულის პრომო',
  botSelectHolidayLabel: 'აირჩიეთ დღესასწაული',
  holidayNames: {
    tu_bishvat: 'ტუ ბიშვატი',
    purim: 'პურიმი',
    pesach: 'ფესახი',
    shavuot: 'შავუოთი',
    rosh_hashanah: 'როშ ჰაშანა',
    yom_kippur: 'იომ ქიფური',
    sukkot: 'სუქოთი',
    shemini_atzeret_simchat_torah: 'შმინი აცერეთი და სიმხათ თორა',
    hanukkah: 'ხანუქა',
  },
  holidayFocusDescriptions: {
    tu_bishvat: 'ნაყოფის ახალი წელი · სადღესასწაულო საჩუქრები და კედლის არტი',
    purim: 'მეგილათ ესთერის კითხვა · კოშერული მეგილა და ვერცხლის ჩასადებები',
    pesach: 'თავისუფლების დღესასწაული · სედერის თეფშები, აბრეშუმის მაცის საფარები',
    shavuot: 'თორის ბოძება · სეფერ თორის შემოწმება, მეილი და კამპანიები',
    rosh_hashanah: 'სამსჯავროს დღე · შოფარები, მეზუზასა და თფილინის ელულის შემოწმება',
    yom_kippur: 'გამოსყიდვის დღე · ტალითი, სიდურის ყდა და ცედაკას ყუთები',
    sukkot: 'კარვების დღესასწაული · ზეთისხილის ხის ეთროგის ყუთები',
    shemini_atzeret_simchat_torah: 'თორასთან სიხარული · მეილი, თორის გვირგვინები და იადები',
    hanukkah: 'სინათლის დღესასწაული · 925 ვერცხლის ხანუქიები და სასმისები',
  },
  holidayNotes: {
    holidayNoteShushanPurim: 'იერუსალიმში შუშან პურიმი აღინიშნება 15 ადარ II-ს (2027-03-24); თაანით ესთერი: 2027-03-22.',
    holidayNotePesachDiaspora: 'დიასპორაში 8 დღე (29 აპრილამდე), ისრაელში 7 დღე (28 აპრილამდე).',
    holidayNoteShavuotDiaspora: 'დიასპორაში 2 დღე (12 ივნისამდე), ისრაელში 1 დღე (11 ივნისამდე).',
    holidayNoteSukkotDiaspora: 'სუქოთი გრძელდება ჰოშანა რაბამდე (22 ოქტომბერი).',
    holidayNoteSimchatTorahDiaspora: 'ისრაელში შმინი აცერეთი და სიმხათ თორა ერთ დღეს აღინიშნება (22 თიშრეი); დიასპორაში — 2 დღე.',
  },
  navTorahCampaigns: 'სეფერ თორის დაფინანსება',
  navBusinessErp: 'ბიზნეს ERP',
  navMaaser: 'მაასერი',
  navAppeals: 'ცედაკა და დახმარება',
  navEvents: 'ჰახნასათ სეფერ თორა',
  hubBusinessTab: 'ბიზნეს ERP',
  hubMaaserTab: 'მაასერი',
  torahTitle: 'სეფერ თორის დაფინანსება და მიძღვნები',
  torahSubtitle: 'შემოუერთდით თემის სეფერ თორის წერას ასოების, სიტყვების, პასუკების, სვეტების ან პარშების მიძღვნით.',
  torahDisclaimer: 'დემო შემოწირულობა (რეალური თანხა არ იჭრება). ონლაინ ასოს/სიტყვის/პასუკის არჩევა არის ჯავშნის მოთხოვნა, რომელსაც საბოლოოდ ადასტურებს კამპანიის სოფერი.',
  torahEscrowShield: 'ეტაპობრივი ესქროუ დაცვა',
  torahTargetLabel: 'სამიზნე თანხა',
  torahRaisedLabel: 'შეგროვებული',
  torahSponsorsLabel: 'შემომწირველი',
  torahLettersStat: 'ასოები',
  torahParshiyotStat: 'პარშები',
  torahColumnsStat: 'სვეტები (ამუდიმ)',
  torahStructureMapTitle: 'თორის 5 წიგნისა და 54 პარშის ინტერაქტიული რუკა',
  torahStages: {
    parchment_prep: '1. კლაფის მომზადება',
    writing_bereshit_shemot: '2. ბერეშით და შემუთ',
    writing_vayikra_bamidbar: '3. ვაიკრა და ბამიდბარ',
    writing_devarim: '4. დევარიმი',
    proofreading: '5. ჰაგაჰა / შემოწმება',
    final_letters_ceremony: '6. ბოლო ასოების ცერემონია',
  },
  torahTierLabels: {
    letter: 'ასო (Ot)',
    word: 'სიტყვა (Milah)',
    verse: 'მუხლი / პასუკი',
    column: 'სვეტი (Amud)',
    parasha: 'პარშა (კვირის თავი)',
    book: 'სრული წიგნი (Chumash)',
    custom: 'თავისუფალი თანხა',
  },
  torahCartTitle: 'მიძღვნის კალათა',
  torahAddLineBtn: '+ დამატება კალათაში',
  torahDedicationTypeLabel: 'მიძღვნის ტიპი',
  torahDedicationKinds: {
    lilui_nishmat: "ლ'ილუი ნიშმათ (ხსოვნად)",
    refuah_shlema: 'რეფუა შლემა (გამოჯანმრთელება)',
    hatzlacha: "ლ'ჰაცლახა (წარმატება და დაცვა)",
    kavod: "ლ'კავოდ (პატივსაცემად)",
    anonymous: 'ანონიმური მიძღვნა',
  },
  torahHonoreeLabel: 'მიძღვნილი სახელი',
  torahDonorNameLabel: 'შემომწირველის სახელი',
  torahContactLabel: 'საკონტაქტო (ელფოსტა / ტელეფონი)',
  torahPublicWallCheckbox: 'გამოჩნდეს საჯარო შემომწირველთა კედელზე',
  torahFinalCeremonyCheckbox: 'შემატყობინეთ დასკვნითი ასოების ცერემონიაზე დასასწრებად',
  torahSubmitDemoBtn: 'მიძღვნის დასრულება (დემო)',
  torahDonorWallTitle: 'საჯარო შემომწირველთა კედელი',
  torahCertModalTitle: 'სეფერ თორის მიძღვნის ოფიციალური სერტიფიკატი',
  torahCertSoferPending: 'სოფრის საბოლოო დადასტურების მოლოდინში',
  torahCertSoferConfirmed: 'დადასტურებულია კამპანიის სოფრის მიერ',
  torahCrossSellTitle: 'დაასრულეთ სეფერ თორა (იუდაიკა და ცერემონია)',
  torahCrossSellHint: 'შეარჩიეთ მეილი, თიკი, კეტერი ან დაჯავშნეთ ჰახნასათ სეფერ თორის ზეიმი.',
  torahBookCeremonyCta: 'ცერემონიის სერვისების დაჯავშნა',
  storeTabTorahCampaigns: 'თორის კამპანიები',
  torahConfirmAllocationBtn: 'სოფრის დადასტურება',
  torahAdvanceStageBtn: 'შემდეგ ეტაპზე გადაყვანა',
  torahCreateCampaignBtn: '+ ახალი სეფერ თორის კამპანია',
  erpTitle: 'პერსონალური ბიზნეს მართვა (ERP)',
  erpSubtitle: 'როლზე მორგებული მოგება-ზარალი, თვითღირებულება, არხების ანალიტიკა და CSV ექსპორტი სოფრის, მაღაზიისა და რესელერისთვის.',
  erpRoleSofer: 'სოფერი / მწერალი',
  erpRoleStore: 'მაღაზია / გალერეა',
  erpRoleReseller: 'რესელერი / დილერი',
  erpGrossRevenue: 'მთლიანი შემოსავალი',
  erpDirectCosts: 'პირდაპირი ხარჯი / თვითღირებულება',
  erpFeesDiscounts: 'საკომისიო და ფასდაკლება',
  erpNetProfit: 'რეალიზებული წმინდა მოგება',
  erpChannelAttribution: 'გაყიდვების არხების წილი',
  erpLogOfflineBtn: '+ ოფლაინ გაყიდვის / ხარჯის დამატება',
  erpExportPnlCsvBtn: 'P&L CSV ექსპორტი',
  erpSoferOutputLabel: 'თვიური შედეგი (სვეტები / გრაგნილები)',
  erpResellerSpreadLabel: 'საშუალო სპრედი და მარჟა %',
  erpResellerCapitalTiedLabel: 'აქტიურ მარაგში გაჩერებული კაპიტალი',
  erpResellerVelocityLabel: 'გაყიდვის სიჩქარე (დღეები)',
  erpStoreLowStockAlert: 'მცირე მარაგის შეტყობინება',
  erpCouponRoiTitle: 'კუპონების ROI ეფექტიანობა',
  erpAddLotBtn: '+ რესელერის ლოტის დამატება',
  schemaBuilderBtn: 'ველების და ტიპების კონსტრუქტორი',
  schemaBuilderTitle: 'No-Code კონსტრუქტორი (პროდუქტის ტიპები და ველები)',
  schemaTypesTab: 'პროდუქტის / სერვისის ტიპები',
  schemaFieldsTab: 'დამატებითი ველები',
  schemaLockedTab: 'დაბლოკილი სისტემური ველები',
  schemaAddTypeBtn: '+ ტიპის დამატება',
  schemaAddFieldBtn: '+ ველის დამატება',
  schemaVisibilityPublic: 'საჯარო (ჩანს მყიდველისთვის)',
  schemaVisibilityPrivate: 'პირადი (მხოლოდ შიდა მართვა)',
  schemaArchiveBtn: 'არქივირება',
  schemaArchivedBadge: 'დაარქივებული',
  schemaTypeFallbackHint: 'ქართული (KA) აუცილებელია; EN/HE ცარიელზე ავტომატურად აჩვენებს KA ტექსტს.',
  schemaLockedNotice: 'ესქროუს, გადახდებისა და SHA-256 რეესტრისთვის აუცილებელი სისტემური ველები დაბლოკილია წაშლისგან.',
  schemaCustomFieldsSection: 'დამატებითი სპეციფიკაციები',
  maaserTitle: 'მაასერ ქესაფიმ და ცედაკას განაწილება',
  maaserSubtitle: 'ავტომატური გამოთვლა ბიზნესის წმინდა მოგებიდან (10% / 20%), შენახული მიმღებები და დამოწმებული გადარიცხვების ჟურნალი.',
  maaserHalachicDisclaimer: 'ჰალახური შენიშვნა: გამოქვითვადი ხარჯები და მაასერის დროითი წესები ინდივიდუალურია — გაიარეთ კონსულტაცია კომპეტენტურ რაბინთან; ეს არის საბუღალტრო დამხმარე.',
  maaserRateLabel: 'ვალდებულების განაკვეთი',
  maaserRate10: '10% მაასერი',
  maaserRate20: '20% ხომეში',
  maaserRateCustom: 'საკუთარი %',
  maaserNetBasisLabel: 'წმინდა მოგების ბაზა',
  maaserObligationLabel: 'გამოთვლილი ვალდებულება',
  maaserAllocatedLabel: 'უკვე განაწილებული',
  maaserOwedLabel: 'დარჩენილი ბალანსი',
  maaserSettledBadge: 'სრულად გასწორებულია',
  maaserRecipientsTitle: 'შენახული მიმღებების დირექტორია',
  maaserAddRecipientBtn: '+ მიმღების დამატება',
  maaserTransferBtn: 'გადარიცხვის ჩაწერა',
  maaserLedgerTitle: 'უცვლელი მაასერის ჟურნალი',
  maaserAnonymousLabel: 'ანონიმური გადარიცხვა',
  maaserBlessingLabel: 'კურთხევა / შენიშვნა',
  maaserRecordTransferBtn: 'გადარიცხვის დაფიქსირება (დემო)',
  maaserSimulatedNotice: 'სიმულირებული შეტყობინება — რეალური თანხა არ ირიცხება.',
  maaserRecipientCategories: {
    platform_user: 'პლატფორმის მომხმარებელი',
    individual_family: 'ოჯახი / კერძო პირი',
    verified_charity_kollel: 'ქველმოქმედება / კოლელი',
    torah_campaign: 'სეფერ თორის კამპანია',
    charity_appeal: 'ცედაკას მოწოდება',
  },
  maaserMethods: {
    bit: 'Bit',
    paybox: 'PayBox',
    bank_iban: 'საბანკო გადარიცხვა / IBAN',
    internal_vault: 'პლატფორმის შიდა კრედიტი',
    cash_self_reported: 'ნაღდი ანგარიშსწორება',
  },
  appealsTitle: 'თემის ცედაკა და გადაუდებელი დახმარების ჰაბი',
  appealsSubtitle: 'ღირსეული და კონფიდენციალურობაზე ორიენტირებული სივრცე გაჭირვებული ოჯახების, ჰახნასათ ქალასა და სამედიცინო საჭიროებებისთვის.',
  appealsSubmitBtn: '+ დახმარების მოთხოვნის დამატება',
  appealsDonateBtn: 'შემოწირულობა',
  appealsPayFromMaaser: 'გადახდა ჩემი მაასერის ბალანსიდან (მოდული Q)',
  appealsPrivacyBadge: 'კონფიდენციალურობა დაცულია',
  appealsVerifiedBadge: 'რაბინის / გაბაის ვერიფიცირებული (დემო)',
  appealsCommunityBadge: 'თემის მიერ დამატებული (განხილვაში)',
  appealsUrgentBadge: 'სასწრაფო საჭიროება',
  appealsReceiptTitle: 'ცედაკას ციფრული ქვითარი',
  appealsPrivacyWarning: 'გაფრთხილება: თანხმობის გარეშე ნუ ატვირთავთ პაციენტის ან ოჯახის მაიდენტიფიცირებელ დოკუმენტებს.',
  appealCategories: {
    hachnasat_kallah: 'ჰახნასათ ქალა (პატარძლის დახმარება)',
    refuah_shlema: 'რეფუა შლემა (სამედიცინო დახმარება)',
    families_in_need: 'გაჭირვებული ოჯახები',
    widows_orphans: 'ქვრივები და ობლები',
    shabbat_food: 'შაბათის და დღესასწაულის პროდუქტები',
    torah_education: 'თორის განათლება / იეშივა',
    emergency_relief: 'გადაუდებელი დახმარება',
    general: 'ზოგადი ცედაკა',
  },
  eventsTitle: 'ჰახნასათ სეფერ თორის ცერემონიების მარკეტი',
  eventsSubtitle: 'დაჯავშნეთ ორკესტრები, განათებული თორის მანქანა, ხუფა, შოფარები და კოშერული კეიტერინგი ესქროუ დაცვით.',
  eventsSearchPlaceholder: 'ძებნა პროვაიდერით ან ქალაქით...',
  eventsCityFilterLabel: 'ქალაქი / რეგიონი',
  eventsListServiceBtn: '+ სერვისის დამატება',
  eventsBookEscrowBtn: 'დაჯავშნა ესქროუ დაცვით (დემო)',
  eventsEscrowNote: 'დეპოზიტი იბლოკება ესქროუში ცერემონიის წარმატებით დასრულებამდე.',
  eventsPackagesTitle: 'ცერემონიის პაკეტები',
  eventsSelectDateLabel: 'ცერემონიის თარიღი',
  eventsVenuePlaceholder: 'სინაგოგა / ქალაქი / ლოკაცია...',
  eventsGuestsLabel: 'სტუმრების სავარაუდო რაოდენობა',
  eventsCategories: {
    full_production: 'სრული ცერემონიის პროდიუსინგი',
    music_orchestra: 'ორკესტრი, კლეზმერი და ხმა',
    torah_car_chuppah: 'თორის მანქანა, ხუფა და წითელი ხალიჩა',
    shofar_chazan: 'შოფარები, ხაზანი და პიუტი',
    catering_seuda: 'კოშერული სეუდათ მიცვა კეიტერინგი',
    photo_video_drone: 'ფოტო, 4K ვიდეო და დრონი',
    kids_flags: 'ბავშვების დროშები და ანიმაცია',
  },
  botSourceTorahCampaign: 'სეფერ თორის კამპანია',
  botSourceCharityAppeal: 'ცედაკას მოწოდება',
  botSourceEventService: 'ცერემონიის სერვისი',
  navLifecycle: 'ციკლი და QR',
  navCommission: 'თორის შეკვეთა',
  navTrust: 'ნდობის ცენტრი',
  navCompliance: 'გადასახადი და საბაჟო',
  navAuctions: 'VIP აუქციონი',
  navGabbai: 'გაბაის პორტალი',
  navSpecialists: 'სპეციალისტები',
  navHeirloom: 'მემკვიდრეობა',
  pwaInstallBtn: 'აპის დაყენება',
  pwaIosGuide: 'iOS Safari-ში დააჭირეთ „გაზიარება“ → „მთავარ ეკრანზე დამატება“ (Add to Home Screen).',
  pwaOfflineBanner: 'ოფლაინ რეჟიმი: ნაჩვენებია ქეშირებული სერტიფიკატები და რეესტრის მონაცემები.',
  notifBellLabel: 'შეტყობინებები',
  notifDrawerTitle: 'შეტყობინებების ცენტრი',
  notifEmptyLabel: 'ახალი შეტყობინებები არ არის',
  voiceSearchTitle: 'ხმოვანი ძებნა',
  transliteratedSearchHint: 'მხარს უჭერს სამენოვან ტრანსლიტერაციას (მაგ: მეგილა / Megillah / מגילה)',
  msCheckBtn: 'კლაფის AI შემოწმება',
  msTitle: 'სტამის კლაფის AI / CV წინასწარი სკანერი',
  msSubtitle: 'ხაზების სეგმენტაცია, დვეიკუსის და მელნის ანომალიების წინასწარი ოპტიკური ანალიზი.',
  msDisclaimer: 'მნიშვნელოვანი ჰალახური გაფრთხილება: ეს ინსტრუმენტი ასრულებს მხოლოდ წინასწარ ოპტიკურ პრე-შემოწმებას და არასოდეს ანაცვლებს სერტიფიცირებული მაგიაჰის ფიზიკურ ექსპერტიზას.',
  msPresetClean: 'ნიმუში: სუფთა მეზუზა',
  msPresetTouch: 'ნიმუში: შეხების რისკი (დვეიკუსი)',
  msRunBtn: 'სკანირების გაშვება',
  msToggleLines: 'ხაზების სეგმენტაციის ფენა',
  msScoreLabel: 'სიმულირებული წაკითხვადობა',
  msLinesCountLabel: 'სეგმენტირებული ხაზები',
  msAttachRegistryBtn: 'რეესტრის ქრონოლოგიაზე მიბმა',
  msExportJsonBtn: 'JSON ექსპორტი',
  msStatusClean: 'წინასწარი სკანი სუფთაა',
  msStatusFlagged: 'საჭიროებს მაგიაჰის შემოწმებას',
  lifeTitle: 'ქდუშას სასიცოცხლო ციკლი, QR და გემახი',
  lifeSubtitle: 'აკონტროლეთ კარის მეზუზები, თფილინი, ჰალახური ვადები და დროებითი გემახის სესხი.',
  lifeHalachicCitation: 'შულხან არუხი იორე დეა 291:1 და რამბამი (ჰილხოთ სთამ 5:9): პირადი მეზუზა მოწმდება 7 წელიწადში ორჯერ; ო.ხ. 39:10: იშვიათად ხმარებული თფილინი 7 წელიწადში ორჯერ (ყოველდღიური — ელულში ან დავარდნისას).',
  lifeAddArtifactBtn: '+ ნივთის / კარის დამატება',
  lifeMarkCheckedBtn: 'დღეს შემოწმებულად მონიშვნა',
  lifeStatusUpToDate: 'აქტუალურია',
  lifeStatusDueSoon: 'მალე შესამოწმებელია',
  lifeStatusOverdue: 'ვადაგადაცილებულია',
  lifeQrCardBtn: 'QR / NFC ბარათი',
  lifeGemachTitle: 'გემახი — დროებითი შემცვლელი ნაკრები',
  lifeGemachRequestBtn: '+ გემახის მოთხოვნა',
  lifeGemachReturnBtn: 'დაბრუნების დადასტურება',
  commTitle: 'სეფერ თორის შეკვეთის კონტრაქტი (შთარ ჰაზმანა)',
  commSubtitle: 'ტექნიკური და ჰალახური სპეციფიკაცია, 245 სვეტის ფოტო ჟურნალი და 5 წიგნის ესქროუ ტრანშები.',
  commContractDisclaimer: 'შაბლონური დემო კონტრაქტი — ხელმოწერამდე შეამოწმებინეთ კომპეტენტურ რაბინსა და იურისტს.',
  commSpecTitle: 'შთარ ჰაზმანას სპეციფიკაცია',
  commJournalTitle: '245 სვეტის ყოველკვირეული ფოტო ჟურნალი',
  commTranchesTitle: 'წიგნობრივი ესქროუ და 30-დღიანი შემოწმების კონტროლი',
  commPrintContractBtn: 'კონტრაქტის ბეჭდვა',
  commHandCarryBadge: 'რეკომენდებულია ხელბარგით კურიერი (ბაგაჟში არა)',
  commSyncLifecycleBtn: '1-წლიანი შეხსენების სინქი (მოდული U)',
  commThirtyDayWarning: 'გაფრთხილება: 23+ დღე შემოწმების გარეშე',
  commThirtyDayAction: 'საჭიროებს მოქმედებას: 30+ დღე!',
  commComputerCheckBtn: 'კომპიუტერული შემოწმება',
  commMagiahSignBtn: 'მაგიაჰის ხელმოწერა და გაშვება',
  trustTitle: 'ნდობის ინფრასტრუქტურა და უსაფრთხოება',
  trustSubtitle: 'სოფერის კაბალას პასპორტი, ინტერესთა კონფლიქტის ბლოკირება, დაკარგული გრაგნილების რეესტრი და ლაივ ვიდეო ინსპექტირება.',
  trustPassportsTab: 'სოფერის / მაგიაჰის პასპორტი',
  trustStolenTab: 'დაკარგული / დუბლიკატის რეესტრი',
  trustChatTab: 'დაცული ჩატი',
  trustVideoTab: 'ლაივ ვიდეო შემოწმება',
  trustConflictLockNotice: 'პროგრამული დაცვა: გამყიდველს ეკრძალება საკუთარი თავის დანიშვნა ესქროუ მაგიაჰად.',
  trustReportStolenBtn: '+ დაკარგულის რეპორტი',
  trustChatMaskedNotice: 'ესქროუს სრულ დაფინანსებამდე ტელეფონის ნომრები, WhatsApp და ელფოსტა ავტომატურად იფარება.',
  trustScheduleVideoBtn: '+ ვიდეო სლოტის დაჯავშნა',
  compTitle: 'საერთაშორისო საგადასახადო ქვითრები და საბაჟო',
  compSubtitle: 'ისრაელის სეიფ 46 (2026 ციფრული რეფორმა), აშშ 501(c)(3) და საზღვრისპირა საბაჟო/VAT ჩეკლისტი.',
  compTaxTab: 'საგადასახადო ქვითრის ადაპტერი',
  compCustomsTab: 'საბაჟო და ინვოისი',
  compTaxDisclaimer: 'საცდელი პრევიუ — არ წარმოადგენს ოფიციალურ საგადასახადო ქვითარს (Demo Preview — NOT an Official Tax Receipt).',
  compSec46CreditLabel: 'სავარაუდო 35% საგადასახადო კრედიტი (სეიფ 46)',
  compIssuePreviewBtn: 'პრევიუ ქვითრის გენერაცია',
  compCustomsDisclaimer: 'საბაჟო ტარიფები და HS კოდები გადაამოწმეთ ლიცენზირებულ საბაჟო ბროკერთან.',
  compPrintInvoiceBtn: 'კომერციული ინვოისის ბეჭდვა',
  aucTitle: 'VIP აუქციონები, შეთავაზებები და გაყოფილი გადახდები',
  aucSubtitle: 'ფასზე მოლაპარაკება, დახურული ბიდინგი, გაყიდვების ისტორიული ინდექსი და მრავალმხრივი გაყოფა (Auto-Maaser 10%).',
  aucPlaceBidBtn: 'ბიდის განთავსება',
  aucMakeOfferBtn: 'შეთავაზების გაგზავნა',
  aucCompsDisclaimer: 'საცდელი ინდექსი (Illustrative Demo Comps) — ასახავს სავარაუდო საბაზრო დიაპაზონს.',
  aucSplitTitle: 'მრავალმხრივი გადახდებისა და კონსიგნაციის სიმულატორი',
  aucAutoMaaserLabel: 'ავტომატური მაასერის (10%) დამატება',
  aucSyncMaaserBtn: 'მაასერში (მოდული Q) გადატანა',
  gabTitle: 'გაბაის და სინაგოგის მართვის პორტალი',
  gabSubtitle: 'არონ ჰაკოდეშის ინვენტარი, ორმაგი ხელმოწერით ესქროუ და იარცაიტის/ალიას დაფები.',
  gabMultiSigTitle: 'სინაგოგის ორმაგი ხელმოწერის (Multi-Sig) დაცვა',
  gabMultiSigLockNotice: '≥ $1,000 გარიგებაზე თანხის გასაშვებად საჭიროა როგორც გაბაის, ისე ხაზინადარის დადასტურება.',
  gabSignGabbaiBtn: 'გაბაის ხელმოწერა',
  gabSignTreasurerBtn: 'ხაზინადარის ხელმოწერა',
  specTitle: 'დამოუკიდებელი სპეციალისტების კატალოგი',
  specSubtitle: 'დამოუკიდებელი მაგიაჰები, თორის რესტავრატორები, ოქრომჭედლები, ციცითის შემმოწმებლები და შემფასებლები.',
  specRequestBookingBtn: 'ჯავშნის მოთხოვნა',
  heirTitle: 'ოჯახური მემკვიდრეობისა და გადაბარების საცავი',
  heirSubtitle: 'შეინახეთ ოჯახური ისტორია, ფოტო/აუდიო მოგონებები და დააფიქსირეთ SHA-256 მემკვიდრეობით გადაცემა.',
  heirTransferBtn: 'მემკვიდრეზე გადაცემის ჩაწერა',
  heirPrintTransferBtn: 'გადაბარების სერტიფიკატი',
  loadingModule: 'მოდული იტვირთება...',
  gabInsuredAssetsLabel: 'დაზღვეული სალოცავი აქტივები:',
  gabOpenEscrowVault: 'ესქროუ საცავის გახსნა',
  gabActiveGabbaiLabel: 'აქტიური გაბაის ხელმომწერი',
  gabActiveTreasurerLabel: 'აქტიური ხაზინადარის ხელმომწერი',
  gabNoMultiSigPending: 'ამჟამად ორმაგ ხელმოწერაზე მომლოდინე გარიგებები არ არის.',
  gabMultiSigCleared: '2/2 ხელმოწერა დადასტურებულია',
  gabCoSignBtn: 'ხელმოწერა გაბაის პორტალში',
  specSellerContextLabel: 'გამყიდველის კონტექსტის ID:',
  specBaseFeeLabel: 'საბაზისო საფასური',
  specBookingRequested: 'ჯავშანი გაგზავნილია',
  specLinkedPassport: 'მიბმული პასპორტი:',
  compDonorTypeLabel: 'გადამხდელის ტიპი (სეიფ 46)',
  compDonorIndividualLabel: 'ფიზიკური პირი (35%)',
  compDonorCorporateLabel: 'იურიდიული პირი ח"פ (23%)',
  compDraftReceiptNum: 'საცდელი ქვითარი #',
  compJurisdictionLabel: 'იურისდიქციის ფორმატი',
  compDonorTaxIdLabel: 'შემომწირველი და საგადასახადო ID',
  compContributionAmountLabel: 'შემოწირულობის თანხა',
  compItaRefLabel: 'ITA რეგისტრაციის / დადასტურების რეფ.',
  heirArchiveNewBtn: 'ახალი რელიკვიის დამატება',
  heirSaveBtn: 'ოჯახურ საცავში შენახვა',
  heirCustodianLabel: 'მცველი:',
  heirRecipientNameLabel: 'შემდეგი თაობის მიმღების სახელი',
  heirRelationshipLabel: 'ოჯახური კავშირი',
  heirBlessingLabel: 'L’Dor V’Dor კურთხევის ჩანაწერი',
  aucCurrentTopLabel: 'მიმდინარე მაქსიმუმი',
  aucMinIncLabel: 'მინ. ბიჯი',
  aucBuyNowLabel: 'მყისიერი ყიდვა',
  aucOpenEscrowBtn: 'ესქროუს გახსნა',
  escInspectorSectionTitle: 'დამოუკიდებელი ესქროუ მაგიაჰი / ინსპექტორი (COI დაცული)',
  escAssignInspectorBtn: 'ინსპექტორის დანიშვნა',
  escAssignedLabel: 'დანიშნულია:',
  escSellerSelfLabel: 'გამყიდველი / თვითონ',
};

const en: TranslationDict = {
  brandName: 'KedushaVault',
  brandTagline: 'STaM, Judaica & Escrow Vault',
  demoModeBadge: 'Demo Mode',
  bagButton: 'Bag',
  navMarketplace: 'STaM Market',
  navJudaica: 'Judaica Boutique',
  navCalendar: 'Holiday Calendar',
  navEscrow: 'Escrow',
  navRegistry: 'Registry',
  navBuyerHub: 'Buyer Hub',
  navStoreDashboard: 'Store Dashboard',
  navMarketingBot: 'AI Bot',
  mobileNavMarket: 'STaM',
  mobileNavBoutique: 'Judaica',
  mobileNavEscrow: 'Escrow',
  mobileNavRegistry: 'Registry',
  mobileNavHub: 'Hub',
  hubBuyerTab: 'Buyer Hub',
  hubStoreTab: 'Store Dashboard',
  hubBotTab: 'AI Bot',
  simulatedBannerNotice: 'Local Simulated Demo Environment · Real Browser SHA-256 Hashing & IndexedDB Media',
  all: 'All',
  searchPlaceholder: 'Search by title, scribe, ID, or hash...',
  judaicaSearchPlaceholder: 'Search Judaica (mantles, Megillah cases, Hanukkiot, materials...)',
  registrySearchPlaceholder: 'Enter Item ID (KV-101, JD-203) or SHA-256 hash...',
  close: 'Close',
  cancel: 'Cancel',
  save: 'Save',
  delete: 'Delete',
  edit: 'Edit',
  duplicate: 'Duplicate',
  create: 'Create',
  apply: 'Apply',
  resetDemoData: 'Reset Demo Data',
  resetConfirmText: 'Are you sure? This will clear local escrow orders and uploaded browser media.',
  noResultsTitle: 'No matching items found',
  noResultsHint: 'Try adjusting your search query or clearing active filters.',
  clearFilters: 'Clear Filters',
  demoLabel: 'Demo',
  simulatedDataNotice: 'Demo Mode / Simulated Data',
  stamHeroKicker: 'Private Sacred Scroll Vault',
  stamHeroTitle: 'Certified Sefer Torah, Tefillin & Mezuzah Scrolls with Escrow Protection',
  stamHeroSubtitle: 'Every scroll carries verifiable SHA-256 provenance, Magiah inspection records, and structured escrow release.',
  stamHeroPrimaryCta: 'Browse Torah Mantles, Cases & Judaica',
  stamHeroSecondaryCta: 'Verify in Registry',
  verifiedCatalogCount: 'Verified STaM',
  escrowProtectedLabel: 'Escrow Protected',
  categoryAll: 'All',
  catMezuzah: 'Mezuzah',
  catTefillin: 'Tefillin',
  catMegillah: 'Megillah',
  catSeferTorah: 'Sefer Torah',
  catInspection: 'Inspection',
  detailsBtn: 'Details',
  buyViaEscrowBtn: 'Buy via Escrow',
  verifyInRegistryBtn: 'Verify in Registry',
  pairMezuzahCaseHint: 'Pair with a matching Mezuzah Case',
  pairMegillahCaseHint: 'Pair with a Megillah Case',
  certifiedStamBadge: 'STaM Kashrut',
  certifiedJudaicaBadge: 'Artisan Provenance',
  scriptStyleLabel: 'Script Style',
  dimensionsLabel: 'Dimensions / Spec',
  inspectionDateLabel: 'Inspection Date',
  certifierLabel: 'Certifying Authority / Artisan',
  promoCodeLabel: 'Promo Coupon Code',
  promoCodePlaceholder: 'e.g. VAULT10, SHALOM25',
  applyCouponBtn: 'Apply',
  couponAppliedMsg: 'Coupon applied',
  couponInvalidMsg: 'Coupon code is invalid or inactive',
  couponMinOrderMsg: 'Minimum order amount not met for this coupon',
  watchlistAdd: 'Watchlist',
  watchlistSaved: 'Saved',
  buyerNameLabel: 'Buyer Name',
  buyerNamePlaceholder: 'Enter buyer name',
  statusAvailable: 'In Stock',
  statusLowStock: 'Low Stock',
  statusReserved: 'Reserved',
  statusSold: 'Sold',
  statusDraft: 'Draft',
  judaicaHeroKicker: 'Luxury Ceremonial Boutique',
  judaicaHeroTitle: 'Torah Vestments, 925 Silver Klei Kodesh & Heirloom Judaica',
  judaicaHeroSubtitle: 'Live embroidery and engraving studio with custom sanctuary sizing and transparent lead times.',
  openBagBtn: 'Open Bag',
  groupAll: 'All Groups',
  groupTorahSynagogue: 'Torah & Synagogue',
  groupCasesCovers: 'Cases & Covers',
  groupShabbatHavdalah: 'Shabbat & Havdalah',
  groupHolidays: 'Holidays (Chagim)',
  groupEverydayGifts: 'Everyday & Gifts',
  filterMaterial: 'Material',
  filterTradition: 'Tradition / Style',
  filterAvailability: 'Availability',
  filterCustomizableOnly: 'Customizable Only',
  filterSeason: 'Seasonal Tag',
  sortLabel: 'Sort',
  sortFeatured: 'Featured',
  sortPriceAsc: 'Price: Low to High',
  sortPriceDesc: 'Price: High to Low',
  availAll: 'All',
  availInStock: 'In Stock',
  availMadeToOrder: 'Made-to-Order',
  madeToOrderBadge: 'Made-to-Order',
  inStockBadge: 'In Stock',
  leadTimeLabel: 'Lead Time',
  embroideryAvailable: 'Embroidery Available',
  engravingAvailable: 'Engraving Available',
  customizeDetailsBtn: 'Customize / Details',
  addToBagBtn: 'Add to Bag',
  compatibleScrollLabel: 'Compatible Scroll',
  studioTitle: 'Personalization Studio',
  studioEmbroideryMode: 'Embroidery',
  studioEngravingMode: 'Engraving',
  studioFabricColor: 'Fabric Color',
  studioThreadColor: 'Thread Color',
  studioDedicationText: 'Dedication Text (Hebrew / Georgian / English)',
  studioDedicationPlaceholder: 'e.g. לע״נ ... / Family Dedication',
  studioFontStyle: 'Font Style',
  fontClassicHebrew: 'Classic Hebrew',
  fontTraditionalScript: 'Traditional Script',
  fontModernSans: 'Modern Sans',
  studioCustomDimensions: 'Custom Dimensions (cm)',
  heightCmLabel: 'Height (cm)',
  diameterCmLabel: 'Diameter (cm)',
  widthCmLabel: 'Width (cm)',
  giftWrapLabel: 'Include Gift Wrap & Dedication Card',
  giftCardPlaceholder: 'Optional gift card message...',
  basePriceLabel: 'Base Price',
  customizationFeeLabel: 'Customization Fee',
  giftWrapFeeLabel: 'Gift Wrap Fee',
  lineTotalLabel: 'Line Total',
  addCustomizedToBagBtn: 'Add Customized Item to Bag',
  buyCustomizedEscrowBtn: 'Buy Now via Escrow',
  livePreviewLabel: 'Live Spec Preview',
  fabricNavy: 'Midnight Navy',
  fabricBurgundy: 'Royal Burgundy',
  fabricIvory: 'Ivory Cream',
  fabricEmerald: 'Deep Emerald',
  fabricObsidian: 'Obsidian Black',
  threadGold: 'Antique Gold',
  threadSilver: 'Sterling Silver',
  threadWhite: 'Pure White',
  threadRoyalBlue: 'Royal Blue',
  cartTitle: 'Judaica Shopping Bag',
  cartEmptyTitle: 'Your shopping bag is empty',
  cartEmptyHint: 'Add ceremonial pieces from the Judaica Boutique or personalize an item in the studio.',
  cartSubtotal: 'Subtotal',
  cartDiscount: 'Coupon Discount',
  cartShippingEstimate: 'Insured Shipping Preview',
  cartShippingEstimateValue: 'Calculated in Escrow (Demo)',
  cartTotal: 'Total Due',
  cartCheckoutEscrowBtn: 'Checkout via Escrow (Demo)',
  cartRemoveItem: 'Remove',
  cartCustomSpecSummary: 'Personalization Spec',
  storefrontVerifiedBadge: 'Verified Storefront',
  storefrontTabStam: 'STaM Scrolls',
  storefrontTabJudaica: 'Judaica Boutique',
  storefrontWhatsapp: 'WhatsApp Contact',
  storefrontTelegram: 'Telegram Contact',
  storefrontHours: 'Operating Hours',
  escrowTitle: 'Escrow Protection Vault',
  escrowSubtitle: 'Funds remain locked in simulated escrow until delivery and buyer inspection confirmation.',
  escrowFilterAll: 'All',
  escrowFilterActive: 'Active',
  escrowFilterCompleted: 'Completed',
  escrowFilterDisputed: 'Disputed',
  escrowDeptAll: 'All Departments',
  escrowStatusInEscrow: 'Funds Locked',
  escrowStatusShipped: 'In Transit',
  escrowStatusInspection: 'Inspection Window',
  escrowStatusCompleted: 'Funds Released',
  escrowStatusDisputed: 'Dispute Open',
  escrowStatusRefunded: 'Refunded',
  proofNotRequired: 'No Proof Required',
  proofPending: 'Pending Design Proof',
  proofApproved: 'Proof Approved',
  proofInProduction: 'In Production',
  proofReadyToShip: 'Ready to Ship',
  approveCustomProofBtn: 'Approve Custom Proof',
  markShippedBtn: 'Mark Shipped',
  trackingPlaceholder: 'Tracking code (e.g. IL-994120)',
  confirmDeliveryBtn: 'Confirm Delivery (Start Inspection)',
  releaseFundsBtn: 'Release Funds to Seller',
  confirmReleasePrompt: 'Confirm final release of escrow funds to seller?',
  confirmReleaseYes: 'Yes, Release Funds',
  openDisputeBtn: 'Open Dispute',
  disputeReasonPlaceholder: 'Describe reason for dispute...',
  submitDisputeBtn: 'Submit Dispute',
  resolveReleaseSellerBtn: 'Arbitrator: Release to Seller',
  resolveRefundBuyerBtn: 'Arbitrator: Refund Buyer',
  auditLogToggle: 'Audit Log Timeline',
  bundleItemsLabel: 'Order Bundle Items',
  insurancePreviewLabel: 'Insurance Preview',
  registryTitle: 'Cryptographic Authenticity Registry',
  registrySubtitle: 'Verify SHA-256 records with strict separation between Halachic STaM scribe certificates and Judaica material provenance.',
  registryFilterAll: 'All Records',
  registryFilterStam: 'STaM Kashrut',
  registryFilterJudaica: 'Judaica Artisan / Hallmark',
  registryOcrButton: 'Scan Certificate (OCR + AI in Phase 2)',
  registryVerifiedFound: 'Verified Record Found',
  registryNotFound: 'Record Not Found',
  registryKindStam: 'Halachic STaM Scribe Certificate',
  registryKindJudaica: 'Judaica Material / Artisan Provenance',
  registryProvenanceTitle: 'Provenance Timeline',
  registryViewCertBtn: 'View Digital Certificate',
  registrySimulatedLedgerNote: 'Demo hashes are computed locally via Web Crypto SHA-256 (Simulated Ledger), ready for on-chain anchoring.',
  certModalTitle: 'Digital Certificate of Provenance',
  certCopyHash: 'Copy Hash',
  certPrintBtn: 'Print Certificate',
  buyerHubTitle: 'Buyer Hub',
  buyerHubSubtitle: 'Track active escrow orders, saved watchlist items, custom personalizations, and authenticity certificates.',
  kpiTotalSpend: 'Total Spend',
  kpiActiveEscrow: 'Active Escrow',
  kpiCompletedDeals: 'Completed Deals',
  kpiTrustScore: 'Trust Score',
  baselineDemoHint: 'Includes demo baseline ($1,630 buyer / $18,450 seller)',
  buyerOrdersSection: 'My STaM & Judaica Orders',
  buyerWatchlistSection: 'Saved Watchlist',
  buyerCustomSpecsSection: 'Saved Custom Personalizations',
  buyerCertificatesSection: 'My Certificates Vault',
  storeDashTitle: 'Store Management Dashboard',
  storeDashSubtitle: 'Dual-department catalog, real media uploads, fulfillment queue, financial ledger, and promotional coupons.',
  storeTabOverview: 'Overview',
  storeTabProfile: 'Profile & Branding',
  storeTabCatalog: 'Catalog & Inventory',
  storeTabOrders: 'Orders & Fulfillment',
  storeTabLedger: 'Financial Ledger',
  storeTabCoupons: 'Coupons',
  storeTabSettings: 'Settings & Storage',
  storeGrossSales: 'Gross Volume',
  storeHeldEscrow: 'Held in Escrow',
  storeNetPayout: 'Available Net Payout',
  storeActiveListings: 'Active Listings',
  storePendingProofs: 'Pending Custom Proofs',
  storeMediaUsage: 'Media Storage Used',
  storeDeptBreakdown: 'Department Breakdown',
  storeRevenueChartTitle: '7-Period Sales Trend (STaM vs Judaica)',
  storeQuickNewStam: '+ New STaM Item',
  storeQuickNewJudaica: '+ New Judaica Item',
  storeQuickNewCoupon: '+ Create Coupon',
  storeQuickPreviewShop: 'Preview Public Storefront',
  storeNameLabel: 'Store Name',
  storeSlugLabel: 'Storefront URL Slug',
  storeTaglineLabel: 'Tagline',
  storeBioLabel: 'Store Bio',
  storeLocationLabel: 'Location',
  storeCredentialsLabel: 'Credentials / Supervision',
  storeThemeLabel: 'Accent Theme',
  storeLogoUploaderLabel: 'Store Logo Upload',
  storeBannerUploaderLabel: 'Store Hero Banner Upload',
  storeNewListingBtn: 'New Listing',
  storeEditListingTitle: 'Edit Listing',
  storeCreateListingTitle: 'Create New Listing',
  storeDepartmentLabel: 'Department',
  storeDeptStam: 'STaM Scroll',
  storeDeptJudaica: 'Judaica Ceremonial Item',
  storeItemTitleLabel: 'Product Title',
  storeItemPriceLabel: 'Price (USD)',
  storeItemStockLabel: 'Stock Quantity',
  storeItemCategoryLabel: 'Category',
  storeItemDimensionsLabel: 'Dimensions',
  storeItemDescriptionLabel: 'Description',
  storeItemCertifierLabel: 'Certifier / Artisan Guild',
  storeItemMaterialLabel: 'Material',
  storeItemTraditionLabel: 'Tradition',
  storeItemCustomizationLabel: 'Customization Allowed',
  storeItemMadeToOrderLabel: 'Made-to-Order',
  storeItemLeadTimeLabel: 'Lead Time Label',
  storeItemPhotosLabel: 'Product Gallery Photos (Max 6)',
  storePromoteBotBtn: 'Promote via AI Bot',
  storeSendProofBtn: 'Advance Proof Status',
  storeStartProdBtn: 'Start Production',
  storeMarkReadyBtn: 'Ready to Ship',
  storePrintPackingSlipBtn: 'Packing Slip',
  storePackingSlipTitle: 'Workshop & Fulfillment Packing Slip',
  storeExportCsvBtn: 'Export CSV',
  storeLedgerDept: 'Department',
  storeLedgerGross: 'Gross',
  storeLedgerDiscount: 'Discount',
  storeLedgerFee: 'Fee',
  storeLedgerNet: 'Net',
  storeLedgerStatus: 'Status',
  storeCouponCodeLabel: 'Coupon Code',
  storeCouponTypeLabel: 'Discount Type',
  storeCouponValueLabel: 'Value',
  storeCouponMinOrderLabel: 'Min Order (USD)',
  storeCouponCreateBtn: 'Create Coupon',
  storePlatformFeeLabel: 'Platform Fee Simulator (%)',
  storeInspectionWindowLabel: 'Buyer Inspection Window (days)',
  storeStorageBackendTitle: 'Media Storage Adapter Status',
  storeViewSqlRulesBtn: 'View Supabase SQL & Firebase Rules',
  botTitle: 'AI Marketing Bot',
  botSubtitle: 'Generates tri-lingual marketing copy and Telegram Bot API JSON payloads for STaM and Judaica listings.',
  botSourceModeLabel: 'Source Mode',
  botSourceStam: 'STaM Listing',
  botSourceJudaica: 'Judaica Product',
  botSourceCustom: 'Custom Message',
  botSelectItemLabel: 'Select Product',
  botChannelLabel: 'Target Channel',
  botOutputLangLabel: 'Output Language',
  botToneLabel: 'Tone',
  botToneTrust: 'Trust & Certification',
  botToneProfessional: 'Detailed Listing',
  botToneConcise: 'Concise Alert',
  botIncludeCouponLabel: 'Attach Active Coupon (VAULT10)',
  botCustomPromptLabel: 'Campaign Topic / Notes',
  botCustomPromptPlaceholder: 'e.g. Pre-Purim sterling silver Megillah case collection...',
  botGenerateBtn: 'Generate Campaign',
  botCopyBtn: 'Copy Text',
  botToggleJsonBtn: 'Telegram Bot JSON',
  botHistoryTitle: 'Campaign History',
  botApiNotice: 'Running deterministic multi-lingual templates locally (connect VITE_MARKETING_API_URL for live server-side Gemini proxy).',
  mediaPublicBadge: 'Public Catalog Bucket',
  mediaPrivateBadge: 'Private Protected Vault',
  mediaDropzoneTitle: 'Drag & drop photos or click to pick',
  mediaDropzoneHint: 'Auto-compressed to WebP/JPEG (max 10 MB, EXIF stripped, SHA-256 hashed)',
  mediaPickFilesBtn: 'Choose Files',
  mediaSetPrimaryBtn: 'Set Primary',
  mediaPrimaryLabel: 'Primary',
  mediaMoveEarlier: 'Earlier',
  mediaMoveLater: 'Later',
  mediaCaptionPlaceholder: 'Alt caption...',
  mediaSavedBytesLabel: 'Saved',
  mediaLocalStorageNotice: 'Stored locally in this browser (IndexedDB Demo Mode)',
  mediaErrorMime: 'Only JPEG, PNG, or WebP images are allowed (PDF allowed on certificate/dispute vaults).',
  mediaErrorSize: 'File exceeds the 10 MB limit.',
  mediaErrorMaxCount: 'Maximum gallery photo limit reached.',
  demoModalTitle: 'KedushaVault — Demo Mode & Architecture',
  demoModalIntro: 'Phase 1 runs 100% locally in your browser with zero API keys required, using real Web Crypto SHA-256 hashing and IndexedDB media storage.',
  demoModalLocalItems: 'Runs Locally: Escrow state transitions, promo coupons, Personalization Studio, Store catalog CRUD, CSV export, AI templates, and IndexedDB media uploads.',
  demoModalProdItems: 'Production Plug-ins: Supabase/Firebase Auth+Storage, Stripe Connect escrow, Polygon registry anchoring, and server-side Gemini proxy.',
  demoModalFxTitle: 'Currency Configuration (Fallback Prototype Rates)',
  demoModalStorageTitle: 'Active Media Storage Provider',
  toastEscrowCreated: 'Escrow deal created',
  toastAddedToBag: 'Added to Judaica shopping bag',
  toastCopied: 'Copied to clipboard',
  toastSaved: 'Changes saved',
  toastMediaUploaded: 'Media compressed and saved',
  toastMediaRemoved: 'Media removed',
  toastListingPublished: 'Listing published and SHA-256 hashed',
  toastResetDone: 'Demo data reset to defaults',
  toastFundsReleased: 'Escrow funds released to seller',
  toastDisputeOpened: 'Dispute opened — escrow frozen',
  stamCategories: {
    Mezuzah: 'Mezuzah',
    Tefillin: 'Tefillin',
    Megillah: 'Megillah',
    SeferTorah: 'Sefer Torah',
    Inspection: 'Inspection',
  },
  judaicaGroups: {
    torah_synagogue: 'Torah & Synagogue (Klei Kodesh)',
    cases_covers: 'Cases & Covers',
    shabbat_havdalah: 'Shabbat & Havdalah',
    holidays: 'Holidays (Chagim)',
    everyday_gifts: 'Everyday & Gifts',
  },
  judaicaCategories: {
    TorahMantle: "Sefer Torah Mantle (Me'il)",
    TorahHardCase: 'Sephardic Torah Case (Tik)',
    TorahCrown: 'Torah Crown (Keter)',
    TorahFinials: 'Torah Finials (Rimonim)',
    TorahBreastplate: 'Torah Breastplate (Tas)',
    TorahYad: 'Torah Pointer (Yad)',
    TorahGartel: 'Torah Binder (Gartel)',
    Parochet: 'Ark Curtain (Parochet)',
    BimahCover: 'Bimah & Amud Cover',
    MegillahCase: 'Megillah Case',
    MezuzahCase: 'Mezuzah Case',
    TallitTefillinBag: 'Tallit & Tefillin Bag Set',
    KiddushCup: 'Kiddush Cup',
    Candlesticks: 'Shabbat Candlesticks',
    HavdalahSet: 'Havdalah Set',
    ChallahSet: 'Challah Board & Cover',
    NetilatCup: 'Netilat Yadayim Cup',
    Hanukkiah: 'Hanukkiah (Menorah)',
    SederPlate: 'Pesach Seder Plate',
    EtrogBox: 'Etrog Box',
    Shofar: 'Shofar',
    TallitTzitzit: 'Tallit & Tzitzit',
    Kippah: 'Kippah',
    SiddurCover: 'Siddur & Chumash Cover',
    TzedakahBox: 'Tzedakah Box',
    WallArtGift: 'Wall Plaque & Gift',
  },
  judaicaMaterials: {
    velvet_silk: 'Velvet & Silk',
    sterling_925: '925 Sterling Silver',
    silver_plated: 'Silver-Plated',
    olive_wood: 'Olive Wood',
    jerusalem_stone: 'Jerusalem Stone',
    brass_pewter: 'Brass & Pewter',
    genuine_leather: 'Genuine Leather',
    anodized_aluminum: 'Anodized Aluminum',
    crystal_glass: 'Crystal & Glass',
    ceramic: 'Ceramic',
    natural_horn: 'Natural Horn',
  },
  judaicaTraditions: {
    ashkenazi: 'Ashkenazi',
    sephardi_mizrahi: 'Sephardi / Mizrahi',
    chassidic: 'Chassidic',
    modern_universal: 'Modern Universal',
  },
  seasonalTags: {
    purim: 'Purim',
    pesach: 'Pesach',
    hanukkah: 'Hanukkah',
    rosh_hashanah: 'Rosh Hashanah',
    shabbat: 'Shabbat',
    wedding: 'Wedding / Chuppah',
    synagogue: 'Synagogue',
    shavuot: 'Shavuot',
    sukkot: 'Sukkot',
  },
  inventoryStatuses: {
    available: 'In Stock',
    lowStock: 'Low Stock',
    reserved: 'Reserved',
    sold: 'Sold',
    draft: 'Draft',
  },
  escrowStatuses: {
    inEscrow: 'Funds Locked',
    shipped: 'In Transit',
    inspection: 'Inspection',
    completed: 'Completed',
    disputed: 'Disputed',
    refunded: 'Refunded',
  },
  proofStatuses: {
    not_required: 'No Proof Required',
    pending_proof: 'Pending Proof',
    proof_approved: 'Proof Approved',
    in_production: 'In Production',
    ready_to_ship: 'Ready to Ship',
  },
  ocrModalTitle: 'Automated Certificate OCR & AI Verification',
  ocrModalSubtitle: 'Private vault scan capture, structured field extraction, and SHA-256 registry cross-check.',
  ocrUploadLabel: 'Upload Certificate Scan or PDF (Private Vault)',
  ocrPresetAuthenticBtn: 'Test Authentic KV-101 Certificate',
  ocrPresetMismatchBtn: 'Test Suspicious/Mismatch Certificate',
  ocrRunScanBtn: 'Run OCR & Anomaly Check',
  ocrStageCapture: 'Document Capture',
  ocrStageVault: 'Private Vault Save',
  ocrStageExtract: 'Field OCR Extraction',
  ocrStageCrossCheck: 'Registry Hash Cross-Check',
  ocrStageAnomaly: 'Anomaly Analysis',
  ocrFieldCertId: 'Certificate ID',
  ocrFieldSofer: 'Sofer / Certifier',
  ocrFieldScript: 'Script Style',
  ocrFieldDate: 'Inspection Date',
  ocrFieldHash: 'Embedded Hash',
  ocrConfidenceLabel: 'Simulated Confidence',
  ocrMatchMatched: 'Matched in Registry',
  ocrMatchMismatch: 'Hash Mismatch',
  ocrMatchUnregistered: 'Unregistered',
  ocrAttachRegistryBtn: 'Attach Verification Event to Registry',
  ocrPrefillListingBtn: 'Pre-fill New Store Listing',
  ocrSaveDossierBtn: 'Save Report to Evidence Dossier',
  ocrLocalModeNotice: 'Running Simulated Local OCR/AI Check (wire VITE_OCR_API_URL for server-side Gemini Vision).',
  ocrHistoryTitle: 'OCR Verification History',
  insTitle: 'Value-Based Shipping Insurance Calculator',
  insIllustrativeBadge: 'Illustrative Demo Estimate (Not a Live Insurer Quote)',
  insCorridorLabel: 'Shipping Corridor',
  insTierLabel: 'Coverage Tier',
  insTierStandard: 'Standard Insured',
  insTierEnhanced: 'Enhanced Fine-Artifact',
  insTierVault: 'Vault Door-to-Door',
  insCorridorDomestic: 'Domestic Israel',
  insCorridorIlGeo: 'Israel ↔ Georgia',
  insCorridorIlUsEu: 'Israel ↔ US / EU',
  insCorridorIntl: 'International Express',
  insDeclaredValue: 'Declared Value',
  insPremium: 'Estimated Premium',
  insDeductible: 'Deductible',
  insMaxCoverage: 'Max Coverage Limit',
  insEstimatedDays: 'Transit Window',
  insPolicyRef: 'Demo Policy Reference',
  inspectBtn: 'AR/VR Inspect',
  inspectModalTitle: 'AR / VR & High-Precision Optical Inspection Studio',
  inspectModeLoupe: 'Optical 2D Loupe',
  inspectMode3D: '3D Vault Tilt',
  inspectModeAR: 'AR Camera Preview',
  inspectModeVR: 'VR Stereo Check',
  inspectFilterDaylight: 'Daylight',
  inspectFilterInk: 'High Contrast Ink',
  inspectFilterBacklight: 'Parchment Backlight',
  inspectZoomLabel: 'Magnification',
  inspectSpecimenCaption: 'Representational demo specimen artwork unless seller-uploaded photography is attached.',
  inspectArActiveMsg: 'Live camera AR overlay active — scaled placement guide enabled.',
  inspectArFallbackMsg: 'Camera unavailable or denied — displaying simulated studio AR room preview.',
  inspectVrReadyMsg: 'WebXR immersive-vr session supported on this browser.',
  inspectVrFallbackMsg: 'Stereoscopic inspection frame (headset/WebXR required for full VR mode).',
  disputeProtocolBtn: 'Halachic Dispute Protocol',
  disputeModalTitle: '5-Stage Halachic-Standard Digital Dispute Protocol',
  disputeDisclaimer: 'Important: This is a digital workflow & mediation documentation tool modeled on Halachic principles (peshara). It does NOT issue binding Halachic rulings or replace an authorized human Beis Din.',
  disputeStageFiling: '1. Filing',
  disputeStageEvidence: '2. Evidence Review',
  disputeStagePeshara: '3. Peshara Mediation',
  disputeStagePanel: '4. Beis Din Panel',
  disputeStageResolved: '5. Resolved',
  disputeCategoryLabel: 'Dispute Category',
  disputeCatAuthenticity: 'Authenticity / Kashrut',
  disputeCatDamage: 'Condition / Transit Damage',
  disputeCatDelay: 'Delayed Transit',
  disputeCatMismatch: 'Description Mismatch',
  disputeCatCustomSpec: 'Custom Embroidery / Engraving Spec Mismatch',
  disputeTrackLabel: 'Preferred Track',
  disputeTrackPeshara: 'Peshara Mediation',
  disputeTrackPanel: 'Beis Din Review Panel',
  disputeClaimSummaryLabel: 'Claim Summary',
  disputeEvidenceUploadLabel: 'Upload Photo Evidence (Private Protected Vault)',
  disputeAttachedAuditLabel: 'Auto-Attached Escrow, Registry, Spec & OCR Dossier',
  disputePesharaProposalLabel: 'Compromise Proposal (Peshara)',
  disputePesharaAcceptBtn: 'Record Mutual Peshara Acceptance',
  disputePanelRefLabel: 'External Panel / Beis Din Reference',
  disputePanelNotesLabel: 'Panel Review Notes',
  disputePartialSplitBtn: 'Arbitrator: Partial Split',
  disputeResolutionNotesLabel: 'Written Resolution Rationale',
  disputePrintDossierBtn: 'Print Full Dossier',
  calendarTitle: 'Jewish Holiday Calendar (5787–5788)',
  calendarSubtitle: 'Verified sunset-to-nightfall schedule, craftsmanship lead-time alerts, and curated STaM & Judaica.',
  calendarZmanimNotice: 'All holidays begin at sunset the evening prior; local candle-lighting and fast times require a city-specific zmanim service.',
  observanceIsrael: 'Israel',
  observanceDiaspora: 'Diaspora',
  daysUntilLabel: 'days until',
  holidayInProgressLabel: 'Observance Active',
  holidayOrderByLabel: 'Order early for made-to-order embroidery/engraving & international shipping (+14–21 days).',
  holidayMatchingProducts: 'Matching In-App Collection',
  holidayGeneratePromoBtn: 'Generate Promo in AI Bot',
  holidaySunsetBoundaryLabel: 'Sunset → Nightfall',
  storeTabBanners: 'Seasonal Banners & Holidays',
  bannerEnabledLabel: 'Banner Enabled',
  bannerHeadlineLabel: 'Headline',
  bannerSubtitleLabel: 'Subtitle',
  bannerCtaLabel: 'CTA Label',
  bannerLeadDaysLabel: 'Lead Days Before Holiday',
  bannerCouponLabel: 'Linked Coupon Code',
  bannerCustomImageLabel: 'Custom Banner Image',
  bannerPreviewNotice: 'Live Storefront Banner Preview',
  botSourceHoliday: 'Holiday Campaign',
  botSelectHolidayLabel: 'Select Holiday',
  holidayNames: {
    tu_bishvat: 'Tu BiShvat',
    purim: 'Purim',
    pesach: 'Pesach (Passover)',
    shavuot: 'Shavuot',
    rosh_hashanah: 'Rosh Hashanah',
    yom_kippur: 'Yom Kippur',
    sukkot: 'Sukkot',
    shemini_atzeret_simchat_torah: 'Shemini Atzeret & Simchat Torah',
    hanukkah: 'Hanukkah',
  },
  holidayFocusDescriptions: {
    tu_bishvat: 'New Year of the Trees · Heritage wall art, Kiddush vessels, and synagogue gifts',
    purim: 'Megillat Esther Reading · 21-Line HaMelech scrolls & 925 sterling Megillah cases',
    pesach: 'Festival of Freedom · Hand-painted Seder plates, silk Matzah covers & Kiddush sets',
    shavuot: 'Giving of the Torah · Sefer Torah diagnostics, velvet Me’il mantles & Torah campaigns',
    rosh_hashanah: 'Days of Awe · Elul Mezuzah/Tefillin checks, Shofarot & Tallit bags',
    yom_kippur: 'Day of Atonement · Tallitot, fine leather Siddur covers, Tzedakah boxes & Parochet',
    sukkot: 'Festival of Booths · Cushioned olive wood Etrog boxes & home Judaica',
    shemini_atzeret_simchat_torah: 'Rejoicing with the Torah · Torah crowns, Rimonim, Tik cases & mantles',
    hanukkah: 'Festival of Lights · 925 sterling heirloom Hanukkiot & engraved family gifts',
  },
  holidayNotes: {
    holidayNoteShushanPurim: 'Shushan Purim (Jerusalem): Wed 2027-03-24 · Ta’anit Esther: Mon 2027-03-22 (5787 leap year Adar II).',
    holidayNotePesachDiaspora: 'Diaspora observes 8 days (ends Thu 2027-04-29); Israel observes 7 days (ends Wed 2027-04-28).',
    holidayNoteShavuotDiaspora: 'Diaspora observes 2 days (ends Sat 2027-06-12); Israel observes 1 day (ends Fri 2027-06-11).',
    holidayNoteSukkotDiaspora: 'Sukkot runs through Hoshanah Rabbah (Fri 2027-10-22).',
    holidayNoteSimchatTorahDiaspora: 'Combined on 22 Tishrei in Israel; Diaspora observes Shemini Atzeret & Simchat Torah over 2 days.',
  },
  navTorahCampaigns: 'Sefer Torah Fund',
  navBusinessErp: 'Business ERP',
  navMaaser: 'Maaser',
  navAppeals: 'Tzedakah Appeals',
  navEvents: 'Ceremony Services',
  hubBusinessTab: 'Business ERP',
  hubMaaserTab: 'Maaser',
  torahTitle: 'Sefer Torah Crowdfunding & Dedications',
  torahSubtitle: 'Sponsor letters, words, verses, columns, parshiyot, or a complete Chumash with milestone escrow protection.',
  torahDisclaimer: 'Demo sponsorship only (no real charge). Online letter/word/verse selections are reservation requests pending final confirmation by the campaign’s authorized Sofer.',
  torahEscrowShield: 'Escrow-Protected Milestones',
  torahTargetLabel: 'Target Goal',
  torahRaisedLabel: 'Raised So Far',
  torahSponsorsLabel: 'Sponsors',
  torahLettersStat: 'Letters',
  torahParshiyotStat: 'Parshiyot',
  torahColumnsStat: 'Columns (Amudim)',
  torahStructureMapTitle: 'Interactive 5-Book & 54-Parasha Torah Structure Map',
  torahStages: {
    parchment_prep: '1. Parchment Prep',
    writing_bereshit_shemot: '2. Bereshit & Shemot',
    writing_vayikra_bamidbar: '3. Vayikra & Bamidbar',
    writing_devarim: '4. Devarim',
    proofreading: '5. Proofreading (Hagaha)',
    final_letters_ceremony: '6. Final Letters Ceremony',
  },
  torahTierLabels: {
    letter: 'Letter (Ot)',
    word: 'Word (Milah)',
    verse: 'Verse (Pasuk)',
    column: 'Column (Amud)',
    parasha: 'Weekly Portion (Parasha)',
    book: 'Complete Book (Chumash)',
    custom: 'Custom Amount',
  },
  torahCartTitle: 'Dedication Cart',
  torahAddLineBtn: '+ Add to Dedication Cart',
  torahDedicationTypeLabel: 'Dedication Type',
  torahDedicationKinds: {
    lilui_nishmat: "L'ilui Nishmat (In Memory Of)",
    refuah_shlema: 'Refuah Shlema (Speedy Recovery)',
    hatzlacha: "L'Hatzlacha (Success & Protection)",
    kavod: "L'Kavod (In Honor Of)",
    anonymous: 'Anonymous Dedication',
  },
  torahHonoreeLabel: 'Honoree Name',
  torahDonorNameLabel: 'Donor Name',
  torahContactLabel: 'Contact (Email / Phone)',
  torahPublicWallCheckbox: 'Display on Public Donor Wall',
  torahFinalCeremonyCheckbox: 'Notify me to participate in writing a final letter at the completion ceremony',
  torahSubmitDemoBtn: 'Complete Sponsorship (Demo)',
  torahDonorWallTitle: 'Public Donor Wall',
  torahCertModalTitle: 'Official Sefer Torah Dedication Certificate',
  torahCertSoferPending: 'Pending Sofer Confirmation',
  torahCertSoferConfirmed: 'Confirmed by Authorized Sofer',
  torahCrossSellTitle: 'Complete Your Sefer Torah',
  torahCrossSellHint: 'Pair with embroidered velvet Mantles, Sephardic Tik cases, 925 Crowns, or book a Hachnasat Sefer Torah ceremony.',
  torahBookCeremonyCta: 'Book Hachnasat Sefer Torah Services',
  storeTabTorahCampaigns: 'Torah Campaigns',
  torahConfirmAllocationBtn: 'Confirm Sofer Allocation',
  torahAdvanceStageBtn: 'Advance Writing Stage',
  torahCreateCampaignBtn: '+ New Sefer Torah Campaign',
  erpTitle: 'Role-Based Business Management ERP',
  erpSubtitle: 'Private P&L, COGS & acquisition cost tracking, channel attribution, and UTF-8 CSV export for Sofer, Store, and Reseller roles.',
  erpRoleSofer: 'Sofer / Scribe',
  erpRoleStore: 'Store / Gallery',
  erpRoleReseller: 'Reseller / Dealer',
  erpGrossRevenue: 'Gross Revenue',
  erpDirectCosts: 'Direct COGS / Material / Acquisition',
  erpFeesDiscounts: 'Shipping / Fees / Discounts',
  erpNetProfit: 'Realized Net Profit',
  erpChannelAttribution: 'Channel Attribution',
  erpLogOfflineBtn: '+ Log Offline Sale / Expense',
  erpExportPnlCsvBtn: 'Export P&L CSV',
  erpSoferOutputLabel: 'Writing Output (Columns / Scrolls)',
  erpResellerSpreadLabel: 'Net Spread & Margin %',
  erpResellerCapitalTiedLabel: 'Capital Tied Up in Active Stock',
  erpResellerVelocityLabel: 'Days-to-Sell Velocity',
  erpStoreLowStockAlert: 'Low-Stock Reorder Alert',
  erpCouponRoiTitle: 'Coupon ROI Breakdown',
  erpAddLotBtn: '+ Add Reseller Lot',
  schemaBuilderBtn: 'Custom Fields & Types Builder',
  schemaBuilderTitle: 'No-Code Custom Fields & Product Type Builder',
  schemaTypesTab: 'Product / Service Types',
  schemaFieldsTab: 'Custom Fields',
  schemaLockedTab: 'Locked Core System Fields',
  schemaAddTypeBtn: '+ Add Product Type',
  schemaAddFieldBtn: '+ Add Custom Field',
  schemaVisibilityPublic: 'Public (Visible to Buyers)',
  schemaVisibilityPrivate: 'Private (Internal Management Only)',
  schemaArchiveBtn: 'Archive',
  schemaArchivedBadge: 'Archived',
  schemaTypeFallbackHint: 'Georgian (KA) is required; blank EN/HE labels fall back automatically to KA.',
  schemaLockedNotice: 'Core fields required by Escrow, Payments, and SHA-256 Registry are locked and cannot be deleted.',
  schemaCustomFieldsSection: 'Custom Specifications',
  maaserTitle: 'Maaser Kesafim Allocation & Transfer Vault',
  maaserSubtitle: 'Synced with Module O realized net profit across Sofer, Store, and Reseller roles with saved recipients and immutable receipts.',
  maaserHalachicDisclaimer: 'Halachic Accounting Note: Deductible business expenses, timing (cash vs accrual), and personal obligations vary — consult a competent rabbi; this is an accounting helper.',
  maaserRateLabel: 'Obligation Rate',
  maaserRate10: '10% Maaser',
  maaserRate20: '20% Chomesh',
  maaserRateCustom: 'Custom %',
  maaserNetBasisLabel: 'Realized Net Profit Basis',
  maaserObligationLabel: 'Calculated Obligation',
  maaserAllocatedLabel: 'Already Allocated / Transferred',
  maaserOwedLabel: 'Remaining Balance Owed',
  maaserSettledBadge: 'Settled in Full',
  maaserRecipientsTitle: 'Saved Recipients Directory',
  maaserAddRecipientBtn: '+ Add Recipient',
  maaserTransferBtn: 'Record Transfer',
  maaserLedgerTitle: 'Immutable Maaser Ledger',
  maaserAnonymousLabel: 'Anonymous Transfer',
  maaserBlessingLabel: 'Blessing / Dedication Note',
  maaserRecordTransferBtn: 'Record Transfer (Demo)',
  maaserSimulatedNotice: 'Simulated notification preview — no real money moves.',
  maaserRecipientCategories: {
    platform_user: 'Registered Platform User',
    individual_family: 'Individual / Family',
    verified_charity_kollel: 'Verified Charity / Kollel',
    torah_campaign: 'Sefer Torah Campaign',
    charity_appeal: 'Community Tzedakah Appeal',
  },
  maaserMethods: {
    bit: 'Bit',
    paybox: 'PayBox',
    bank_iban: 'Bank Transfer / IBAN',
    internal_vault: 'Internal Platform Credit',
    cash_self_reported: 'Cash — Self Reported',
  },
  appealsTitle: 'Community Tzedakah & Emergency Aid Hub',
  appealsSubtitle: 'A dignified, privacy-preserving fundraising space for families in need, Hachnasat Kallah, medical support, and emergency relief.',
  appealsSubmitBtn: '+ Submit New Appeal',
  appealsDonateBtn: 'Donate (Demo)',
  appealsPayFromMaaser: 'Pay from My Maaser Balance (Module Q)',
  appealsPrivacyBadge: 'Privacy Masked',
  appealsVerifiedBadge: 'Rabbi / Gabbai Verified (Demo)',
  appealsCommunityBadge: 'Community Submitted (Pending Review)',
  appealsUrgentBadge: 'Urgent Aid',
  appealsReceiptTitle: 'Tzedakah Donation Receipt',
  appealsPrivacyWarning: 'Privacy Notice: Do not upload identifiable sensitive medical or legal documents without explicit consent.',
  appealCategories: {
    hachnasat_kallah: 'Hachnasat Kallah (Bridal Aid)',
    refuah_shlema: 'Refuah Shlema (Medical Aid)',
    families_in_need: 'Families in Need',
    widows_orphans: 'Widows & Orphans Support',
    shabbat_food: 'Shabbat & Holiday Food Baskets',
    torah_education: 'Torah Education / Yeshiva',
    emergency_relief: 'Urgent Emergency Aid',
    general: 'General Community Tzedakah',
  },
  eventsTitle: 'Hachnasat Sefer Torah Ceremony Services Marketplace',
  eventsSubtitle: 'Search and book ceremony producers, Klezmer/Mizrahi bands, illuminated Torah cars, Chuppah bearers, Shofarot, and Kosher catering with Escrow Protection.',
  eventsSearchPlaceholder: 'Search by provider name, city, or service...',
  eventsCityFilterLabel: 'City / Region',
  eventsListServiceBtn: '+ List Ceremony Service',
  eventsBookEscrowBtn: 'Book with Escrow Protection (Demo)',
  eventsEscrowNote: 'Deposit locked in Escrow until ceremony completion.',
  eventsPackagesTitle: 'Service Packages',
  eventsSelectDateLabel: 'Ceremony Date',
  eventsVenuePlaceholder: 'Synagogue / City / Venue note...',
  eventsGuestsLabel: 'Estimated Guest Count',
  eventsCategories: {
    full_production: 'Full Ceremony Planning & Logistics',
    music_orchestra: 'Live Music, Klezmer & Brass Band',
    torah_car_chuppah: 'Illuminated Torah Car & Chuppah',
    shofar_chazan: 'Shofar Players, Chazan & Piyut',
    catering_seuda: 'Kosher Seudat Mitzvah Catering',
    photo_video_drone: 'Photo, 4K Video & Drone',
    kids_flags: "Children's Flags, Torches & Fun",
  },
  botSourceTorahCampaign: 'Torah Campaign',
  botSourceCharityAppeal: 'Tzedakah Appeal',
  botSourceEventService: 'Ceremony Service',
  navLifecycle: 'Lifecycle & QR',
  navCommission: 'Torah Commission',
  navTrust: 'Trust Center',
  navCompliance: 'Tax & Customs',
  navAuctions: 'VIP Auctions',
  navGabbai: 'Gabbai Portal',
  navSpecialists: 'Specialists',
  navHeirloom: 'Heirloom Vault',
  pwaInstallBtn: 'Install App',
  pwaIosGuide: 'In Safari on iOS/iPadOS, tap the Share button and select "Add to Home Screen".',
  pwaOfflineBanner: 'Offline Mode: Displaying cached Registry certificates and verified records.',
  notifBellLabel: 'Notifications',
  notifDrawerTitle: 'Notification Center',
  notifEmptyLabel: 'All caught up — no pending alerts',
  voiceSearchTitle: 'Voice Search',
  transliteratedSearchHint: 'Supports tri-lingual transliteration (e.g., Megillah / מגילה / მეგილა)',
  msCheckBtn: 'Klaf AI Pre-Check',
  msTitle: 'STaM Manuscript AI / CV Pre-Check',
  msSubtitle: 'Interactive line segmentation, Dveikus touch risk pins, and FASTAPI OpenCV microservice seam.',
  msDisclaimer: 'Halachic Disclaimer: This tool performs assistive preliminary optical pre-checking only and NEVER replaces final physical examination and sign-off by a certified human Magiah.',
  msPresetClean: 'Sample: Clean Mezuzah Scan',
  msPresetTouch: 'Sample: Possible Touch Flag',
  msRunBtn: 'Run Optical Pre-Check',
  msToggleLines: 'Line Segmentation Overlay',
  msScoreLabel: 'Simulated Readability Score',
  msLinesCountLabel: 'Lines Segmented',
  msAttachRegistryBtn: 'Attach Digest to Registry Timeline',
  msExportJsonBtn: 'Export JSON',
  msStatusClean: 'Pre-Check Clean (Needs Magiah)',
  msStatusFlagged: 'Flags Raised for Magiah Review',
  lifeTitle: 'Kedusha Lifecycle, QR/NFC Tags & Gemach',
  lifeSubtitle: 'Track doorway Mezuzot, Tefillin check intervals, printable QR tags, and temporary Gemach replacement loans.',
  lifeHalachicCitation: 'Shulchan Aruch YD 291:1 & Rambam Hilchot STaM 5:9: private Mezuzot checked twice every 7 years; OC 39:10: infrequently worn Tefillin twice every 7 years (periodic checks e.g. Elul advised for daily Tefillin).',
  lifeAddArtifactBtn: '+ Add Doorway / Artifact',
  lifeMarkCheckedBtn: 'Log Checked Today',
  lifeStatusUpToDate: 'Up to Date',
  lifeStatusDueSoon: 'Due Soon',
  lifeStatusOverdue: 'Overdue',
  lifeQrCardBtn: 'QR / NFC Tag Card',
  lifeGemachTitle: 'Gemach Temporary Replacement Loans',
  lifeGemachRequestBtn: '+ Request Loaner',
  lifeGemachReturnBtn: 'Log Return',
  commTitle: 'Full Sefer Torah Commissioning (Shtar Hazmana)',
  commSubtitle: 'Technical & halachic specification sheet, 245-column weekly photo journal, book-by-book escrow tranches & 30-day check tracker.',
  commContractDisclaimer: 'Template / Demo Contract — have a competent Rabbi & legal counsel review before signing.',
  commSpecTitle: 'Shtar Hazmana Technical Spec',
  commJournalTitle: '245-Column Weekly Photo Journal',
  commTranchesTitle: 'Book-by-Book Escrow & 30-Day Rule Tracker',
  commPrintContractBtn: 'Print Contract Summary',
  commHandCarryBadge: 'Hand-Carry Courier Recommended (Never Checked Cargo)',
  commSyncLifecycleBtn: 'Sync 1-Year Follow-Up to Module U',
  commThirtyDayWarning: 'Warning: Approaching 30-Day Unchecked Rule (23+ days)',
  commThirtyDayAction: 'Action Required: 30+ Days Unchecked!',
  commComputerCheckBtn: 'Pass Computer Check',
  commMagiahSignBtn: 'Magiah Sign-Off & Release',
  trustTitle: 'Trust Infrastructure & Fraud Safeguards',
  trustSubtitle: 'Sofer & Magiah Passports, Conflict-of-Interest Lock, Stolen Registry, Masked Chat & Live Video Inspection.',
  trustPassportsTab: 'Sofer / Magiah Passports',
  trustStolenTab: 'Stolen / Duplicate Registry',
  trustChatTab: 'Protected Vault Chat',
  trustVideoTab: 'Live Video Inspection',
  trustConflictLockNotice: 'Programmatic COI Rule Active: A seller/Sofer cannot be assigned as Escrow Magiah for their own listing.',
  trustReportStolenBtn: '+ Report Missing / Stolen',
  trustChatMaskedNotice: 'Phone numbers, WhatsApp links, and emails are automatically masked until Escrow funds are locked.',
  trustScheduleVideoBtn: '+ Schedule Live Video Slot',
  compTitle: 'International Tax Receipts & Customs Compliance',
  compSubtitle: 'Israel 2026 Section 46 (Terumot Yisrael) digital reform preview, US 501(c)(3), and cross-border Customs/VAT packets.',
  compTaxTab: 'Tax Receipt Adapter',
  compCustomsTab: 'Customs & Commercial Invoice',
  compTaxDisclaimer: 'Demo Preview — NOT an Official Tax Receipt until wired to a certified nonprofit/ITA-connected billing API.',
  compSec46CreditLabel: 'Illustrative 35% Tax Credit (Sec 46)',
  compIssuePreviewBtn: 'Generate Preview Receipt',
  compCustomsDisclaimer: 'Exact HS tariffs, VAT exemptions, and duties require licensed customs broker verification.',
  compPrintInvoiceBtn: 'Print Commercial Invoice',
  aucTitle: 'VIP Auctions, Offers, Comps & Split Payouts',
  aucSubtitle: 'Make an Offer negotiations, Open & Sealed-Bid auctions, Illustrative Sold Comps index, and Multi-Party Split Payouts.',
  aucPlaceBidBtn: 'Place Bid',
  aucMakeOfferBtn: 'Send Counter / Offer',
  aucCompsDisclaimer: 'Illustrative Demo Comps — simulated market ranges until backed by live platform settlement volume.',
  aucSplitTitle: 'Multi-Party Split Payout & Consignment Simulator',
  aucAutoMaaserLabel: 'Include Auto-Maaser 10% Split',
  aucSyncMaaserBtn: 'Route 10% to Maaser Ledger',
  gabTitle: 'Gabbai & Synagogue Management Portal',
  gabSubtitle: 'Aron HaKodesh inventory linked to Halachic Lifecycle reminders, dual-officer Multi-Sig Escrow, and honor plaques.',
  gabMultiSigTitle: 'Synagogue Multi-Signature Approval Queue',
  gabMultiSigLockNotice: 'High-value deals (≥ $1,000 USD) require both Gabbai AND Treasurer sign-offs before escrow release.',
  gabSignGabbaiBtn: 'Sign as Gabbai',
  gabSignTreasurerBtn: 'Sign as Treasurer',
  specTitle: 'Independent Specialists Directory',
  specSubtitle: 'Book independent Magiah checkers, Sefer Torah restorers, 925 silversmiths, Tzitzit inspectors, and appraisers.',
  specRequestBookingBtn: 'Request Specialist Booking',
  heirTitle: 'Digital Heirloom & Family Transfer Vault',
  heirSubtitle: 'Preserve multi-generational family provenance, media memories, and cryptographic Next-Generation Handover Certificates.',
  heirTransferBtn: 'Record Heir Transfer',
  heirPrintTransferBtn: 'Print Transfer Certificate',
  loadingModule: 'Loading module...',
  gabInsuredAssetsLabel: 'Insured Sanctuary Assets:',
  gabOpenEscrowVault: 'Open Full Escrow Vault',
  gabActiveGabbaiLabel: 'Active Synagogue Gabbai Signer',
  gabActiveTreasurerLabel: 'Active Synagogue Treasurer Signer',
  gabNoMultiSigPending: 'No high-value communal escrow deals awaiting co-signature right now.',
  gabMultiSigCleared: '2/2 Signatures Cleared',
  gabCoSignBtn: 'Co-Sign in Gabbai Portal',
  specSellerContextLabel: 'Active Seller Context ID:',
  specBaseFeeLabel: 'Base Fee',
  specBookingRequested: 'Booking Requested',
  specLinkedPassport: 'Linked Passport:',
  compDonorTypeLabel: 'Taxpayer Type (Sec. 46)',
  compDonorIndividualLabel: 'Individual (35%)',
  compDonorCorporateLabel: 'Corporate ח"פ (23%)',
  compDraftReceiptNum: 'Draft Receipt #',
  compJurisdictionLabel: 'Jurisdiction Format',
  compDonorTaxIdLabel: 'Donor & Tax Identifier',
  compContributionAmountLabel: 'Contribution Amount',
  compItaRefLabel: 'ITA Allocation / Substantiation Ref',
  heirArchiveNewBtn: 'Archive New Heirloom',
  heirSaveBtn: 'Save to Family Heirloom Vault',
  heirCustodianLabel: 'Custodian:',
  heirRecipientNameLabel: 'Next-Generation Recipient Name',
  heirRelationshipLabel: 'Family Relationship',
  heirBlessingLabel: 'L’Dor V’Dor Blessing Note',
  aucCurrentTopLabel: 'Current Top',
  aucMinIncLabel: 'Min Increment',
  aucBuyNowLabel: 'Buy Now',
  aucOpenEscrowBtn: 'Open Escrow',
  escInspectorSectionTitle: 'Independent Escrow Magiah / Inspector (COI Protected)',
  escAssignInspectorBtn: 'Assign Inspector',
  escAssignedLabel: 'Assigned:',
  escSellerSelfLabel: 'Seller / Self',
};

const he: TranslationDict = {
  brandName: 'KedushaVault',
  brandTagline: 'סת״ם, יודאיקה ונאמנות אסקרו',
  demoModeBadge: 'מצב הדגמה',
  bagButton: 'תיק קניות',
  navMarketplace: 'שוק הסת״ם',
  navJudaica: 'בוטיק יודאיקה',
  navCalendar: 'לוח חגים',
  navEscrow: 'אסקרו',
  navRegistry: 'מרשם אמינות',
  navBuyerHub: 'אזור קונה',
  navStoreDashboard: 'ניהול חנות',
  navMarketingBot: 'בוט שיווק AI',
  mobileNavMarket: 'סת״ם',
  mobileNavBoutique: 'יודאיקה',
  mobileNavEscrow: 'אסקרו',
  mobileNavRegistry: 'מרשם',
  mobileNavHub: 'מרכז',
  hubBuyerTab: 'אזור קונה',
  hubStoreTab: 'ניהול חנות',
  hubBotTab: 'בוט AI',
  simulatedBannerNotice: 'סביבת הדגמה מקומית · גיבוב SHA-256 אמיתי בדפדפן ואחסון מדיה IndexedDB',
  all: 'הכל',
  searchPlaceholder: 'חיפוש לפי שם, סופר, מזהה או גיבוב...',
  judaicaSearchPlaceholder: 'חיפוש ביודאיקה (מעיל, בית מגילה, חנוכייה, חומר...)',
  registrySearchPlaceholder: 'הזן מזהה פריט (KV-101, JD-203) או גיבוב SHA-256...',
  close: 'סגירה',
  cancel: 'ביטול',
  save: 'שמירה',
  delete: 'מחיקה',
  edit: 'עריכה',
  duplicate: 'שכפול',
  create: 'יצירה',
  apply: 'החלה',
  resetDemoData: 'איפוס נתוני הדגמה',
  resetConfirmText: 'האם לאפס את ההזמנות המקומיות והתמונות שהועלו בדפדפן?',
  noResultsTitle: 'לא נמצאו פריטים תואמים',
  noResultsHint: 'נסו לשנות את מילות החיפוש או לנקות את המסננים.',
  clearFilters: 'ניקוי מסננים',
  demoLabel: 'הדגמה',
  simulatedDataNotice: 'מצב הדגמה / נתונים מדומים',
  stamHeroKicker: 'כספת סת״ם פרטית',
  stamHeroTitle: 'ספרי תורה, תפילין ומזוזות מוסמכים בהגנת נאמנות אסקרו',
  stamHeroSubtitle: 'כל קלף מלווה בתיעוד הגהה, חתימת SHA-256 קריפטוגרפית ושחרור תשלום מבוקר.',
  stamHeroPrimaryCta: 'לבוטיק יודאיקה (מעילים, תיקים וכלי קודש)',
  stamHeroSecondaryCta: 'אימות במרשם',
  verifiedCatalogCount: 'סת״ם מאומת',
  escrowProtectedLabel: 'מוגן אסקרו',
  categoryAll: 'הכל',
  catMezuzah: 'מזוזה',
  catTefillin: 'תפילין',
  catMegillah: 'מגילה',
  catSeferTorah: 'ספר תורה',
  catInspection: 'הגהה ובדיקה',
  detailsBtn: 'פרטים',
  buyViaEscrowBtn: 'רכישה באסקרו',
  verifyInRegistryBtn: 'אימות במרשם',
  pairMezuzahCaseHint: 'התאם בית מזוזה תואם',
  pairMegillahCaseHint: 'התאם בית מגילה תואם',
  certifiedStamBadge: 'כשרות סת״ם',
  certifiedJudaicaBadge: 'מקוריות אומן',
  scriptStyleLabel: 'סוג כתב',
  dimensionsLabel: 'מידות / מפרט',
  inspectionDateLabel: 'תאריך הגהה',
  certifierLabel: 'גורם מוסמך / אומן',
  promoCodeLabel: 'קוד קופון',
  promoCodePlaceholder: 'לדוגמה: VAULT10, SHALOM25',
  applyCouponBtn: 'החל',
  couponAppliedMsg: 'הקופון הופעל',
  couponInvalidMsg: 'קוד קופון אינו תקין או אינו פעיל',
  couponMinOrderMsg: 'סכום ההזמנה נמוך מהמינימום לקופון זה',
  watchlistAdd: 'שמירה',
  watchlistSaved: 'נשמר',
  buyerNameLabel: 'שם הקונה',
  buyerNamePlaceholder: 'הזן שם קונה',
  statusAvailable: 'במלאי',
  statusLowStock: 'מלאי נמוך',
  statusReserved: 'שמור',
  statusSold: 'נמכר',
  statusDraft: 'טיוטה',
  judaicaHeroKicker: 'בוטיק יודאיקה יוקרתי',
  judaicaHeroTitle: 'מעילים לספר תורה, כלי כסף 925 ומורשת יודאיקה',
  judaicaHeroSubtitle: 'סטודיו לרקמה וחריטה בהתאמה אישית עם תצוגה חיה, מידות מדויקות ולוחות זמנים שקופים.',
  openBagBtn: 'פתח תיק קניות',
  groupAll: 'כל הקבוצות',
  groupTorahSynagogue: 'ספר תורה ובית כנסת',
  groupCasesCovers: 'בתים וכיסויים',
  groupShabbatHavdalah: 'שבת והבדלה',
  groupHolidays: 'חגים ומועדים',
  groupEverydayGifts: 'מתנות ויומיום',
  filterMaterial: 'חומר גלם',
  filterTradition: 'נוסח / מסורת',
  filterAvailability: 'זמינות',
  filterCustomizableOnly: 'התאמה אישית בלבד',
  filterSeason: 'עונה / חג',
  sortLabel: 'מיון',
  sortFeatured: 'מומלצים',
  sortPriceAsc: 'מחיר: מהנמוך לגבוה',
  sortPriceDesc: 'מחיר: מהגבוה לנמוך',
  availAll: 'הכל',
  availInStock: 'במלאי',
  availMadeToOrder: 'בהזמנה אישית',
  madeToOrderBadge: 'ייצור לפי הזמנה',
  inStockBadge: 'במלאי',
  leadTimeLabel: 'זמן אספקה',
  embroideryAvailable: 'אפשרות רקמה',
  engravingAvailable: 'אפשרות חריטה',
  customizeDetailsBtn: 'התאמה אישית / פרטים',
  addToBagBtn: 'הוספה לתיק',
  compatibleScrollLabel: 'תואם לקלף',
  studioTitle: 'סטודיו התאמה אישית',
  studioEmbroideryMode: 'רקמה',
  studioEngravingMode: 'חריטה',
  studioFabricColor: 'צבע בד',
  studioThreadColor: 'צבע חוט',
  studioDedicationText: 'טקסט הקדשה (עברית / גאורגית / אנגלית)',
  studioDedicationPlaceholder: 'לדוגמה: לע״נ ... / תרומת משפחת...',
  studioFontStyle: 'סגנון גופן',
  fontClassicHebrew: 'עברי קלאסי',
  fontTraditionalScript: 'כתב סופרים מסורתי',
  fontModernSans: 'מודרני נקי',
  studioCustomDimensions: 'מידות מותאמות (ס״מ)',
  heightCmLabel: 'גובה (ס״מ)',
  diameterCmLabel: 'קוטר (ס״מ)',
  widthCmLabel: 'רוחב (ס״מ)',
  giftWrapLabel: 'אריזת מתנה וכרטיס ברכה',
  giftCardPlaceholder: 'הודעה לכרטיס הברכה (אופציונלי)...',
  basePriceLabel: 'מחיר בסיס',
  customizationFeeLabel: 'תוספת התאמה אישית',
  giftWrapFeeLabel: 'תוספת אריזת מתנה',
  lineTotalLabel: 'סה״כ לפריט',
  addCustomizedToBagBtn: 'הוסף פריט מותאם לתיק',
  buyCustomizedEscrowBtn: 'רכישה מיידית באסקרו',
  livePreviewLabel: 'תצוגה מקדימה חיה',
  fabricNavy: 'כחול חצות',
  fabricBurgundy: 'בורדו מלכותי',
  fabricIvory: 'שנהב שמנת',
  fabricEmerald: 'אזמרגד עמוק',
  fabricObsidian: 'שחור אובסידיאן',
  threadGold: 'זהב עתיק',
  threadSilver: 'כסף סטרלינג',
  threadWhite: 'לבן טהור',
  threadRoyalBlue: 'כחול רויאל',
  cartTitle: 'תיק קניות יודאיקה',
  cartEmptyTitle: 'תיק הקניות ריק',
  cartEmptyHint: 'הוסיפו פריטים מבוטיק היודאיקה או עצבו הקדשה אישית בסטודיו.',
  cartSubtotal: 'סכום ביניים',
  cartDiscount: 'הנחת קופון',
  cartShippingEstimate: 'הערכת משלוח מבוטח',
  cartShippingEstimateValue: 'מחושב באסקרו (הדגמה)',
  cartTotal: 'סה״כ לתשלום',
  cartCheckoutEscrowBtn: 'מעבר לתשלום באסקרו (הדגמה)',
  cartRemoveItem: 'הסרה',
  cartCustomSpecSummary: 'מפרט התאמה אישית',
  storefrontVerifiedBadge: 'חנות מאומתת',
  storefrontTabStam: 'מגילות וסת״ם',
  storefrontTabJudaica: 'בוטיק יודאיקה',
  storefrontWhatsapp: 'קשר WhatsApp',
  storefrontTelegram: 'קשר Telegram',
  storefrontHours: 'שעות פעילות',
  escrowTitle: 'כספת הגנת האסקרו',
  escrowSubtitle: 'הכספים נעולים בחשבון נאמנות מדומה עד לאספקה ואישור בדיקת הקונה.',
  escrowFilterAll: 'הכל',
  escrowFilterActive: 'פעיל',
  escrowFilterCompleted: 'הושלם',
  escrowFilterDisputed: 'במחלוקת',
  escrowDeptAll: 'כל המחלקות',
  escrowStatusInEscrow: 'כספים נעולים',
  escrowStatusShipped: 'במשלוח',
  escrowStatusInspection: 'חלון בדיקה',
  escrowStatusCompleted: 'כספים שוחררו',
  escrowStatusDisputed: 'מחלוקת פתוחה',
  escrowStatusRefunded: 'זוכה לקונה',
  proofNotRequired: 'ללא צורך בהגהה גרפית',
  proofPending: 'ממתין לאישור הגהה',
  proofApproved: 'הגהה אושרה',
  proofInProduction: 'בייצור',
  proofReadyToShip: 'מוכן למשלוח',
  approveCustomProofBtn: 'אשר הגהה מותאמת',
  markShippedBtn: 'סמן כנשלח',
  trackingPlaceholder: 'מספר מעקב (לדוגמה: IL-994120)',
  confirmDeliveryBtn: 'אשר קבלה (תחילת בדיקה)',
  releaseFundsBtn: 'שחרר כספים למוכר',
  confirmReleasePrompt: 'לאשר שחרור סופי של כספי האסקרו למוכר?',
  confirmReleaseYes: 'כן, שחרר תשלום',
  openDisputeBtn: 'פתיחת מחלוקת',
  disputeReasonPlaceholder: 'פרטו את סיבת המחלוקת...',
  submitDisputeBtn: 'שלח מחלוקת',
  resolveReleaseSellerBtn: 'בורר: שחרור למוכר',
  resolveRefundBuyerBtn: 'בורר: החזר לקונה',
  auditLogToggle: 'יומן ביקורת מלא',
  bundleItemsLabel: 'פריטי החבילה בהזמנה',
  insurancePreviewLabel: 'תצוגת ביטוח משלוח',
  registryTitle: 'מרשם אמינות קריפטוגרפי',
  registrySubtitle: 'אימות רשומות SHA-256 תוך הפרדה מוחלטת בין תעודות סופר סת״ם לבין תיעוד חומרי ואומנותי ליודאיקה.',
  registryFilterAll: 'כל הרשומות',
  registryFilterStam: 'כשרות סת״ם',
  registryFilterJudaica: 'אומנות וחותמת יודאיקה',
  registryOcrButton: 'סריקת תעודה (OCR + AI בשלב 2)',
  registryVerifiedFound: 'נמצאה רשומה מאומתת',
  registryNotFound: 'רשומה לא נמצאה',
  registryKindStam: 'תעודת כשרות הלכתית לסת״ם',
  registryKindJudaica: 'תיעוד חומר וחותמת אומן ליודאיקה',
  registryProvenanceTitle: 'ציר זמן ומקוריות',
  registryViewCertBtn: 'הצג תעודה דיגיטלית',
  registrySimulatedLedgerNote: 'חתימות ההדגמה מחושבות מקומית באמצעות Web Crypto SHA-256 (מרשם מדומה).',
  certModalTitle: 'תעודת מקוריות דיגיטלית',
  certCopyHash: 'העתק גיבוב',
  certPrintBtn: 'הדפסת תעודה',
  buyerHubTitle: 'אזור הקונה האישי',
  buyerHubSubtitle: 'מעקב אחר הזמנות אסקרו פעילות, פריטים שמורים, הקדשות מותאמות ותעודות מקוריות.',
  kpiTotalSpend: 'סה״כ רכישות',
  kpiActiveEscrow: 'אסקרו פעיל',
  kpiCompletedDeals: 'עסקאות שהושלמו',
  kpiTrustScore: 'מדד אמינות',
  baselineDemoHint: 'כולל נתון בסיס להדגמה ($1,630 קונה / $18,450 מוכר)',
  buyerOrdersSection: 'ההזמנות שלי (סת״ם ויודאיקה)',
  buyerWatchlistSection: 'רשימת מעקב שמורה',
  buyerCustomSpecsSection: 'התאמות אישיות שמורות',
  buyerCertificatesSection: 'כספת התעודות שלי',
  storeDashTitle: 'לוח בקרה לניהול החנות',
  storeDashSubtitle: 'ניהול קטלוג דו-מחלקתי, העלאת מדיה אמיתית, תור ייצור והזמנות, יומן פיננסי וקופונים.',
  storeTabOverview: 'סקירה כללית',
  storeTabProfile: 'פרופיל ומיתוג',
  storeTabCatalog: 'קטלוג ומלאי',
  storeTabOrders: 'הזמנות וייצור',
  storeTabLedger: 'יומן פיננסי',
  storeTabCoupons: 'קופונים',
  storeTabSettings: 'הגדרות ואחסון',
  storeGrossSales: 'מחזור מכירות',
  storeHeldEscrow: 'מוחזק באסקרו',
  storeNetPayout: 'זמין למשיכה נטו',
  storeActiveListings: 'פריטים פעילים',
  storePendingProofs: 'הגהות ממתינות',
  storeMediaUsage: 'נפח מדיה מאוחסן',
  storeDeptBreakdown: 'פילוח מחלקות',
  storeRevenueChartTitle: 'מגמת מכירות (סת״ם מול יודאיקה)',
  storeQuickNewStam: '+ פריט סת״ם חדש',
  storeQuickNewJudaica: '+ פריט יודאיקה חדש',
  storeQuickNewCoupon: '+ צור קופון',
  storeQuickPreviewShop: 'תצוגה מקדימה לחנות',
  storeNameLabel: 'שם החנות',
  storeSlugLabel: 'כתובת ציבורית (slug)',
  storeTaglineLabel: 'שורת תיאור',
  storeBioLabel: 'אודות החנות',
  storeLocationLabel: 'מיקום',
  storeCredentialsLabel: 'הסמכה והשגחה',
  storeThemeLabel: 'ערכת צבעים',
  storeLogoUploaderLabel: 'העלאת לוגו חנות',
  storeBannerUploaderLabel: 'העלאת באנר ראשי לחנות',
  storeNewListingBtn: 'הוספת פריט חדש',
  storeEditListingTitle: 'עריכת פריט',
  storeCreateListingTitle: 'יצירת פריט חדש',
  storeDepartmentLabel: 'מחלקה',
  storeDeptStam: 'מגילת / פריט סת״ם',
  storeDeptJudaica: 'פריט יודאיקה טקסי',
  storeItemTitleLabel: 'שם הפריט',
  storeItemPriceLabel: 'מחיר (USD)',
  storeItemStockLabel: 'כמות במלאי',
  storeItemCategoryLabel: 'קטגוריה',
  storeItemDimensionsLabel: 'מידות',
  storeItemDescriptionLabel: 'תיאור',
  storeItemCertifierLabel: 'גורם מאמת / גילדת אומנים',
  storeItemMaterialLabel: 'חומר גלם',
  storeItemTraditionLabel: 'מסורת',
  storeItemCustomizationLabel: 'אפשרות התאמה אישית',
  storeItemMadeToOrderLabel: 'מיוצר לפי הזמנה',
  storeItemLeadTimeLabel: 'זמן אספקה משוער',
  storeItemPhotosLabel: 'גלריית תמונות פריט (עד 6)',
  storePromoteBotBtn: 'קידום בבוט AI',
  storeSendProofBtn: 'עדכון סטטוס הגהה',
  storeStartProdBtn: 'התחל ייצור',
  storeMarkReadyBtn: 'מוכן למשלוח',
  storePrintPackingSlipBtn: 'תעודת אריזה',
  storePackingSlipTitle: 'תעודת עבודה ואריזה לסדנה',
  storeExportCsvBtn: 'ייצוא CSV',
  storeLedgerDept: 'מחלקה',
  storeLedgerGross: 'ברוטו',
  storeLedgerDiscount: 'הנחה',
  storeLedgerFee: 'עמלה',
  storeLedgerNet: 'נטו',
  storeLedgerStatus: 'סטטוס',
  storeCouponCodeLabel: 'קוד קופון',
  storeCouponTypeLabel: 'סוג הנחה',
  storeCouponValueLabel: 'ערך',
  storeCouponMinOrderLabel: 'מינימום הזמנה (USD)',
  storeCouponCreateBtn: 'צור קופון',
  storePlatformFeeLabel: 'עמלת פלטפורמה (%)',
  storeInspectionWindowLabel: 'חלון בדיקת קונה (ימים)',
  storeStorageBackendTitle: 'מצב מתאם אחסון מדיה',
  storeViewSqlRulesBtn: 'צפה בכללי Supabase SQL ו-Firebase',
  botTitle: 'בוט שיווק AI',
  botSubtitle: 'מחולל פוסטים תלת-לשוניים ומבנה JSON מוכן ל-Telegram Bot API עבור סת״ם ויודאיקה.',
  botSourceModeLabel: 'סוג מקור',
  botSourceStam: 'פריט סת״ם',
  botSourceJudaica: 'פריט יודאיקה',
  botSourceCustom: 'הודעה מותאמת אישית',
  botSelectItemLabel: 'בחירת פריט',
  botChannelLabel: 'ערוץ יעד',
  botOutputLangLabel: 'שפת פלט',
  botToneLabel: 'טון כתיבה',
  botToneTrust: 'אמינות והסמכה',
  botToneProfessional: 'מפרט מלא',
  botToneConcise: 'התראה קצרה',
  botIncludeCouponLabel: 'צרף קוד קופון (VAULT10)',
  botCustomPromptLabel: 'נושא הקמפיין',
  botCustomPromptPlaceholder: 'לדוגמה: קולקציית בתי מגילה מכסף סטרלינג לקראת פורים...',
  botGenerateBtn: 'צור קמפיין',
  botCopyBtn: 'העתק טקסט',
  botToggleJsonBtn: 'Telegram Bot JSON',
  botHistoryTitle: 'היסטוריית קמפיינים',
  botApiNotice: 'פועל עם תבניות רב-לשוניות מקומיות (ניתן לחבר ל-VITE_MARKETING_API_URL בפרוקסי שרת).',
  mediaPublicBadge: 'דלי קטלוג ציבורי',
  mediaPrivateBadge: 'כספת פרטית מאובטחת',
  mediaDropzoneTitle: 'גררו תמונות לכאן או לחצו לבחירה',
  mediaDropzoneHint: 'דחיסה אוטומטית ל-WebP/JPEG (עד 10 MB, הסרת EXIF, גיבוב SHA-256)',
  mediaPickFilesBtn: 'בחירת קבצים',
  mediaSetPrimaryBtn: 'קבע כתמונה ראשית',
  mediaPrimaryLabel: 'ראשית',
  mediaMoveEarlier: 'קדימה',
  mediaMoveLater: 'אחורה',
  mediaCaptionPlaceholder: 'תיאור / טקסט חלופי...',
  mediaSavedBytesLabel: 'חיסכון בנפח',
  mediaLocalStorageNotice: 'נשמר מקומית בדפדפן זה (מצב הדגמה IndexedDB)',
  mediaErrorMime: 'מותרים קבצי JPEG, PNG או WebP בלבד (ו-PDF בכספת תעודות/מחלוקות).',
  mediaErrorSize: 'הקובץ חורג ממגבלת 10 MB.',
  mediaErrorMaxCount: 'הגעתם למספר התמונות המרבי בגלריה.',
  demoModalTitle: 'KedushaVault — מצב הדגמה וארכיטקטורה',
  demoModalIntro: 'שלב 1 פועל במלואו בדפדפן ללא מפתחות API חיצוניים, עם גיבוב SHA-256 אמיתי ואחסון תמונות ב-IndexedDB.',
  demoModalLocalItems: 'פועל מקומית: מעבר שלבי אסקרו, קופונים, סטודיו התאמה אישית, ניהול קטלוג, ייצוא CSV, בוט תבניות והעלאת תמונות ל-IndexedDB.',
  demoModalProdItems: 'חיבורי פרודקשן: אימות ואחסון Supabase/Firebase, סליקת Stripe Connect, עיגון Polygon ופרוקסי Gemini.',
  demoModalFxTitle: 'הגדרות מטבע (שערי גיבוי להדגמה)',
  demoModalStorageTitle: 'ספק אחסון מדיה פעיל',
  toastEscrowCreated: 'עסקת אסקרו נוצרה בהצלחה',
  toastAddedToBag: 'הפריט נוסף לתיק היודאיקה',
  toastCopied: 'הועתק ללוח',
  toastSaved: 'השינויים נשמרו',
  toastMediaUploaded: 'המדיה נדחסה ונשמרה',
  toastMediaRemoved: 'המדיה הוסרה',
  toastListingPublished: 'הפריט פורסם וגיבוב SHA-256 נוצר',
  toastResetDone: 'נתוני ההדגמה אופסו לברירת המחדל',
  toastFundsReleased: 'כספי האסקרו שוחררו למוכר',
  toastDisputeOpened: 'מחלוקת נפתחה — האסקרו הוקפא',
  stamCategories: {
    Mezuzah: 'מזוזה',
    Tefillin: 'תפילין',
    Megillah: 'מגילה',
    SeferTorah: 'ספר תורה',
    Inspection: 'הגהה ובדיקה',
  },
  judaicaGroups: {
    torah_synagogue: 'ספר תורה ובית כנסת',
    cases_covers: 'בתים וכיסויים',
    shabbat_havdalah: 'שבת והבדלה',
    holidays: 'חגים ומועדים',
    everyday_gifts: 'מתנות ויומיום',
  },
  judaicaCategories: {
    TorahMantle: 'מעיל לספר תורה',
    TorahHardCase: 'תיק לספר תורה',
    TorahCrown: 'כתר תורה',
    TorahFinials: 'רימונים',
    TorahBreastplate: 'טס',
    TorahYad: 'יד לספר תורה',
    TorahGartel: 'אבנט לספר תורה',
    Parochet: 'פרוכת',
    BimahCover: 'כיסוי בימה ועמוד',
    MegillahCase: 'בית מגילה',
    MezuzahCase: 'בית מזוזה',
    TallitTefillinBag: 'סט תיקי טלית ותפילין',
    KiddushCup: 'גביע קידוש',
    Candlesticks: 'פמוטי שבת',
    HavdalahSet: 'סט הבדלה',
    ChallahSet: 'מגש וכיסוי חלה',
    NetilatCup: 'נטלה לנטילת ידיים',
    Hanukkiah: 'חנוכייה',
    SederPlate: 'קערת פסח',
    EtrogBox: 'קופסת אתרוג',
    Shofar: 'שופר',
    TallitTzitzit: 'טלית וציצית',
    Kippah: 'כיפה',
    SiddurCover: 'כריכת סידור וחומש',
    TzedakahBox: 'קופת צדקה',
    WallArtGift: 'יצירת קיר ומתנה',
  },
  judaicaMaterials: {
    velvet_silk: 'קטיפה ומשי',
    sterling_925: 'כסף סטרלינג 925',
    silver_plated: 'ציפוי כסף',
    olive_wood: 'עץ זית',
    jerusalem_stone: 'אבן ירושלמית',
    brass_pewter: 'פליז ובדיל',
    genuine_leather: 'עור אמיתי',
    anodized_aluminum: 'אלומיניום אנודייז',
    crystal_glass: 'קריסטל וזכוכית',
    ceramic: 'קרמיקה',
    natural_horn: 'קרן טבעית',
  },
  judaicaTraditions: {
    ashkenazi: 'אשכנז',
    sephardi_mizrahi: 'ספרד / עדות המזרח',
    chassidic: 'חסידות',
    modern_universal: 'מודרני / אוניברסלי',
  },
  seasonalTags: {
    purim: 'פורים',
    pesach: 'פסח',
    hanukkah: 'חנוכה',
    rosh_hashanah: 'ראש השנה',
    shabbat: 'שבת',
    wedding: 'חתונה / חופה',
    synagogue: 'בית כנסת',
    shavuot: 'שבועות',
    sukkot: 'סוכות',
  },
  inventoryStatuses: {
    available: 'במלאי',
    lowStock: 'מלאי נמוך',
    reserved: 'שמור',
    sold: 'נמכר',
    draft: 'טיוטה',
  },
  escrowStatuses: {
    inEscrow: 'כספים נעולים',
    shipped: 'במשלוח',
    inspection: 'חלון בדיקה',
    completed: 'הושלם',
    disputed: 'במחלוקת',
    refunded: 'זוכה',
  },
  proofStatuses: {
    not_required: 'ללא צורך בהגהה',
    pending_proof: 'ממתין לאישור הגהה',
    proof_approved: 'הגהה אושרה',
    in_production: 'בייצור',
    ready_to_ship: 'מוכן למשלוח',
  },
  ocrModalTitle: 'סריקת תעודה אוטומטית ואימות AI (OCR)',
  ocrModalSubtitle: 'שמירה בכספת פרטית, חילוץ שדות אוטומטי והצלבה מול חתימת SHA-256 במרשם.',
  ocrUploadLabel: 'העלאת סריקת תעודה או PDF (כספת פרטית)',
  ocrPresetAuthenticBtn: 'בדיקת תעודת KV-101 מקורית',
  ocrPresetMismatchBtn: 'בדיקת תעודה חשודה / אי-התאמה',
  ocrRunScanBtn: 'הרץ סריקה וניתוח חריגות',
  ocrStageCapture: 'קליטת מסמך',
  ocrStageVault: 'שמירה בכספת פרטית',
  ocrStageExtract: 'חילוץ שדות OCR',
  ocrStageCrossCheck: 'הצלבת גיבוב במרשם',
  ocrStageAnomaly: 'ניתוח חריגות',
  ocrFieldCertId: 'מזהה תעודה',
  ocrFieldSofer: 'סופר / מאמת',
  ocrFieldScript: 'סוג כתב',
  ocrFieldDate: 'תאריך הגהה',
  ocrFieldHash: 'גיבוב מחולץ',
  ocrConfidenceLabel: 'רמת ודאות מדומה',
  ocrMatchMatched: 'תואם למרשם',
  ocrMatchMismatch: 'אי-התאמה בגיבוב',
  ocrMatchUnregistered: 'לא רשום במרשם',
  ocrAttachRegistryBtn: 'צרף אירוע אימות למרשם',
  ocrPrefillListingBtn: 'מלא פריט חדש בחנות',
  ocrSaveDossierBtn: 'שמור דוח לתיק ראיות',
  ocrLocalModeNotice: 'פועל במצב OCR מקומי מדומה (ניתן לחבר ל-VITE_OCR_API_URL בפרוקסי Gemini Vision).',
  ocrHistoryTitle: 'היסטוריית סריקות OCR',
  insTitle: 'מחשבון ביטוח משלוח לפי שווי',
  insIllustrativeBadge: 'הערכת הדגמה להמחשה בלבד (אינה הצעת מחיר מחייבת מחברת ביטוח)',
  insCorridorLabel: 'מסדרון משלוח',
  insTierLabel: 'רמת כיסוי',
  insTierStandard: 'ביטוח בסיסי',
  insTierEnhanced: 'מוגבר לפריטי קדושה וכסף',
  insTierVault: 'כספת מדלת לדלת',
  insCorridorDomestic: 'פנים ישראל',
  insCorridorIlGeo: 'ישראל ↔ גאורגיה',
  insCorridorIlUsEu: 'ישראל ↔ ארה״ב / אירופה',
  insCorridorIntl: 'אקספרס בינלאומי',
  insDeclaredValue: 'שווי מוצהר',
  insPremium: 'פרמיה משוערת',
  insDeductible: 'השתתפות עצמית',
  insMaxCoverage: 'תקרת כיסוי',
  insEstimatedDays: 'זמן אספקה משוער',
  insPolicyRef: 'אסמכתת פוליסה להדגמה',
  inspectBtn: 'בדיקת AR/VR',
  inspectModalTitle: 'סטודיו בדיקה אופטית AR / VR ברזולוציה גבוהה',
  inspectModeLoupe: 'זכוכית מגדלת 2D',
  inspectMode3D: 'הטיית 3D',
  inspectModeAR: 'תצוגת מצלמה AR',
  inspectModeVR: 'בדיקת VR סטריאו',
  inspectFilterDaylight: 'אור יום',
  inspectFilterInk: 'ניגודיות דיו',
  inspectFilterBacklight: 'תאורת קלף אחורית',
  inspectZoomLabel: 'הגדלה',
  inspectSpecimenCaption: 'איור דוגמה להמחשה אלא אם צורפו תמונות אמיתיות של המוכר.',
  inspectArActiveMsg: 'שכבת AR פעילה במצלמה — מדריך מיקום מדוד.',
  inspectArFallbackMsg: 'המצלמה אינה זמינה — מוצגת הדמיית חדר סטודיו ב-AR.',
  inspectVrReadyMsg: 'WebXR immersive-vr נתמך בדפדפן זה.',
  inspectVrFallbackMsg: 'תצוגת מסגרת סטריאו (נדרש משקפי VR/WebXR למצב מלא).',
  disputeProtocolBtn: 'פרוטוקול יישוב מחלוקות הלכתי',
  disputeModalTitle: 'פרוטוקול דיגיטלי ב-5 שלבים ברוח דיני ממונות',
  disputeDisclaimer: 'הבהרה חשובה: כלי זה מסדיר הגשת ראיות והליך פשרה דיגיטלי בלבד, ואינו מפיק פסק הלכה מחייב ואינו מחליף בית דין מוסמך או פוסק.',
  disputeStageFiling: '1. הגשה',
  disputeStageEvidence: '2. בחינת ראיות',
  disputeStagePeshara: '3. פשרה',
  disputeStagePanel: '4. הרכב בית דין',
  disputeStageResolved: '5. הוכרע',
  disputeCategoryLabel: 'קטגוריית מחלוקת',
  disputeCatAuthenticity: 'כשרות / מקוריות',
  disputeCatDamage: 'נזק במשלוח',
  disputeCatDelay: 'עיכוב חריג',
  disputeCatMismatch: 'אי-התאמה לתיאור',
  disputeCatCustomSpec: 'אי-התאמה ברקמה / חריטה אישית',
  disputeTrackLabel: 'מסלול מועדף',
  disputeTrackPeshara: 'גישור ופשרה',
  disputeTrackPanel: 'בחינת הרכב בית דין',
  disputeClaimSummaryLabel: 'פירוט הטענה',
  disputeEvidenceUploadLabel: 'העלאת תמונות ראיה (כספת פרטית)',
  disputeAttachedAuditLabel: 'תיעוד אסקרו, מרשם, מפרט ו-OCR שצורף אוטומטית',
  disputePesharaProposalLabel: 'הצעת פשרה',
  disputePesharaAcceptBtn: 'תיעוד הסכמת הצדדים לפשרה',
  disputePanelRefLabel: 'מזהה הרכב / בית דין חיצוני',
  disputePanelNotesLabel: 'הערות הרכב הבדיקה',
  disputePartialSplitBtn: 'בורר: חלוקה חלקית',
  disputeResolutionNotesLabel: 'נימוק ההחלטה בכתב',
  disputePrintDossierBtn: 'הדפסת תיק ראיות מלא',
  calendarTitle: 'לוח חגים ומועדים (תשפ״ז–תשפ״ח)',
  calendarSubtitle: 'מועדים מאומתים משקיעה עד צאת הכוכבים, התראות זמני ייצור וקטלוג סת״ם ויודאיקה מותאם.',
  calendarZmanimNotice: 'כל המועדים מתחילים בשקיעה בערב שלפני; זמני הדלקת נרות וצום מדויקים דורשים שירות זמנים לפי עיר.',
  observanceIsrael: 'ארץ ישראל',
  observanceDiaspora: 'חו״ל (גאורגיה / ארה״ב / אירופה)',
  daysUntilLabel: 'ימים נותרו',
  holidayInProgressLabel: 'החג בעיצומו',
  holidayOrderByLabel: 'הזמינו מראש עבור רקמה/חריטה אישית ומשלוחים בינלאומיים (+14–21 יום).',
  holidayMatchingProducts: 'פריטים תואמים בקטלוג',
  holidayGeneratePromoBtn: 'צור קמפיין בבוט AI',
  holidaySunsetBoundaryLabel: 'משקיעה → צאת הכוכבים',
  storeTabBanners: 'באנרים וחגים',
  bannerEnabledLabel: 'באנר פעיל',
  bannerHeadlineLabel: 'כותרת ראשית',
  bannerSubtitleLabel: 'כותרת משנה',
  bannerCtaLabel: 'טקסט כפתור',
  bannerLeadDaysLabel: 'ימים להצגה לפני החג',
  bannerCouponLabel: 'קוד קופון מצורף',
  bannerCustomImageLabel: 'תמונת באנר מותאמת',
  bannerPreviewNotice: 'תצוגה מקדימה של הבאנר בחנות',
  botSourceHoliday: 'קמפיין חג עונתי',
  botSelectHolidayLabel: 'בחירת חג',
  holidayNames: {
    tu_bishvat: 'ט״ו בשבט',
    purim: 'פורים',
    pesach: 'פסח',
    shavuot: 'שבועות',
    rosh_hashanah: 'ראש השנה',
    yom_kippur: 'יום כיפור',
    sukkot: 'סוכות',
    shemini_atzeret_simchat_torah: 'שמיני עצרת ושמחת תורה',
    hanukkah: 'חנוכה',
  },
  holidayFocusDescriptions: {
    tu_bishvat: 'ראש השנה לאילנות · יצירות יודאיקה, גביעי קידוש ומתנות לבית הכנסת',
    purim: 'קריאת המגילה · מגילות אסתר 21 שורות המלך ובתי מגילה מכסף 925',
    pesach: 'חג החירות · קערות סדר מצוירות ביד, כיסויי מצה ממשי וגביעי קידוש',
    shavuot: 'מתן תורה · הגהת ספרי תורה, מעילים מהודרים וקמפיינים לכתיבת ספר תורה',
    rosh_hashanah: 'ימים נוראים · בדיקת מזוזות ותפילין באלול, שופרות ותיקי טלית',
    yom_kippur: 'יום הכיפורים · טליתות, כריכות סידור מעור, קופות צדקה ופרוכת',
    sukkot: 'חג הסוכות · קופסאות אתרוג מרופדות מעץ זית ומורשת לבית',
    shemini_atzeret_simchat_torah: 'שמחת תורה · כתרי תורה, רימונים, תיקים ומעילים לספר תורה',
    hanukkah: 'חג האורים · חנוכיות מכסף 925 ומתנות משפחתיות בחריטה אישית',
  },
  holidayNotes: {
    holidayNoteShushanPurim: 'שושן פורים (ירושלים): יום ד׳ 24.03.2027 · תענית אסתר: יום ב׳ 22.03.2027 (שנת עיבור תשפ״ז אדר ב׳).',
    holidayNotePesachDiaspora: 'בחו״ל 8 ימים (עד 29.04.2027); בארץ ישראל 7 ימים (עד 28.04.2027).',
    holidayNoteShavuotDiaspora: 'בחו״ל יומיים (עד 12.06.2027); בארץ ישראל יום אחד (עד 11.06.2027).',
    holidayNoteSukkotDiaspora: 'סוכות נמשך עד הושענא רבה (22.10.2027).',
    holidayNoteSimchatTorahDiaspora: 'בארץ ישראל שמיני עצרת ושמחת תורה מאוחדים בכ״ב תשרי; בחו״ל נחגגים יומיים.',
  },
  navTorahCampaigns: 'כתיבת ספר תורה',
  navBusinessErp: 'ניהול עסקי ERP',
  navMaaser: 'מעשר כספים',
  navAppeals: 'גיוס צדקה וחסד',
  navEvents: 'הכנסת ספר תורה',
  hubBusinessTab: 'ניהול ERP',
  hubMaaserTab: 'מעשר',
  torahTitle: 'קמפיין כתיבת ספר תורה והקדשות',
  torahSubtitle: 'הקדישו אותיות, מילים, פסוקים, עמודים, פרשיות או חומש שלם בהגנת נאמנות אסקרו ותעודת הוקרה מאומתת.',
  torahDisclaimer: 'השתתפות בהדגמה בלבד (ללא חיוב כספי). בחירת אות/מילה/פסוק באתר מהווה בקשת שריון הכפופה לאישור סופי של הסופר המוסמך.',
  torahEscrowShield: 'שלבי כתיבה מוגני אסקרו',
  torahTargetLabel: 'יעד הקמפיין',
  torahRaisedLabel: 'גויס עד כה',
  torahSponsorsLabel: 'שותפים',
  torahLettersStat: 'אותיות',
  torahParshiyotStat: 'פרשיות',
  torahColumnsStat: 'עמודים',
  torahStructureMapTitle: 'מפת 5 חומשי התורה ו-54 הפרשיות',
  torahStages: {
    parchment_prep: '1. עיבוד הקלף',
    writing_bereshit_shemot: '2. בראשית ושמות',
    writing_vayikra_bamidbar: '3. ויקרא ובמדבר',
    writing_devarim: '4. דברים',
    proofreading: '5. הגהה ובדיקה',
    final_letters_ceremony: '6. כתיבת אותיות אחרונות',
  },
  torahTierLabels: {
    letter: 'אות בספר תורה',
    word: 'מילה בספר תורה',
    verse: 'פסוק שלם',
    column: 'עמוד (יריעה)',
    parasha: 'פרשת השבוע',
    book: 'חומש שלם',
    custom: 'סכום תרומה חופשי',
  },
  torahCartTitle: 'סל ההקדשות',
  torahAddLineBtn: '+ הוסף לסל ההקדשה',
  torahDedicationTypeLabel: 'סוג ההקדשה',
  torahDedicationKinds: {
    lilui_nishmat: 'לעילוי נשמת',
    refuah_shlema: 'לרפואה שלמה',
    hatzlacha: 'להצלחה, ברכה ושמירה',
    kavod: 'לכבוד',
    anonymous: 'הקדשה בעילום שם',
  },
  torahHonoreeLabel: 'שם המוקדש / הזכות',
  torahDonorNameLabel: 'שם התורם',
  torahContactLabel: 'פרטי קשר (מייל / טלפון)',
  torahPublicWallCheckbox: 'הצג בקיר התורמים הציבורי',
  torahFinalCeremonyCheckbox: 'הודיעו לי להשתתפות בכתיבת אותיות הסיום בטקס',
  torahSubmitDemoBtn: 'השלם שותפות (הדגמה)',
  torahDonorWallTitle: 'קיר התורמים והשותפים',
  torahCertModalTitle: 'תעודת הקדשה רשמית לכתיבת ספר תורה',
  torahCertSoferPending: 'ממתין לאישור הסופר',
  torahCertSoferConfirmed: 'אושר על ידי הסופר המוסמך',
  torahCrossSellTitle: 'השלימו את ספר התורה',
  torahCrossSellHint: 'הוסיפו מעיל קטיפה רקום, תיק ספרדי מעץ וכסף, כתר תורה או הזמינו שירותי תהלוכת הכנסת ספר תורה.',
  torahBookCeremonyCta: 'הזמנת הפקת הכנסת ספר תורה',
  storeTabTorahCampaigns: 'קמפיינים לספר תורה',
  torahConfirmAllocationBtn: 'אשר הקצאת סופר',
  torahAdvanceStageBtn: 'קדם שלב כתיבה',
  torahCreateCampaignBtn: '+ פתח קמפיין ספר תורה חדש',
  erpTitle: 'מערכת ניהול עסקית לפי תפקיד (ERP)',
  erpSubtitle: 'דוחות רווח והפסד, עלות חומרי גלם ורכישה, פילוח ערוצי מכירה וייצוא CSV לסופר, חנות וסוחר.',
  erpRoleSofer: 'סופר סת״ם',
  erpRoleStore: 'חנות / גלריה',
  erpRoleReseller: 'סוחר / משווק',
  erpGrossRevenue: 'הכנסות ברוטו',
  erpDirectCosts: 'עלות ישירה / חומרים / רכישה',
  erpFeesDiscounts: 'משלוח / עמלות / הנחות',
  erpNetProfit: 'רווח נקי ממומש',
  erpChannelAttribution: 'פילוח לפי ערוץ מכירה',
  erpLogOfflineBtn: '+ תיעוד מכירה או הוצאה ידנית',
  erpExportPnlCsvBtn: 'ייצוא דוח רווח והפסד CSV',
  erpSoferOutputLabel: 'תפוקת כתיבה (עמודים / מגילות)',
  erpResellerSpreadLabel: 'מרווח רווח ממוצע %',
  erpResellerCapitalTiedLabel: 'הון מושקע במלאי פעיל',
  erpResellerVelocityLabel: 'קצב מכירה ממוצע (ימים)',
  erpStoreLowStockAlert: 'התראת מלאי נמוך להזמנה חוזרת',
  erpCouponRoiTitle: 'יעילות והחזר השקעה של קופונים',
  erpAddLotBtn: '+ הוסף פריט סוחר חדש',
  schemaBuilderBtn: 'מחולל שדות וסוגי פריטים',
  schemaBuilderTitle: 'התאמה אישית של שדות וסוגי מוצרים (No-Code)',
  schemaTypesTab: 'סוגי מוצרים ושירותים',
  schemaFieldsTab: 'שדות מותאמים אישית',
  schemaLockedTab: 'שדות מערכת נעולים',
  schemaAddTypeBtn: '+ הוסף סוג מוצר',
  schemaAddFieldBtn: '+ הוסף שדה מותאם',
  schemaVisibilityPublic: 'ציבורי (גלוי לקונים)',
  schemaVisibilityPrivate: 'פרטי (לניהול פנימי בלבד)',
  schemaArchiveBtn: 'העבר לארכיון',
  schemaArchivedBadge: 'בארכיון',
  schemaTypeFallbackHint: 'תווית בגאורגית (KA) היא חובה; שדות ריקים באנגלית/עברית ישלימו אוטומטית מהטקסט הגאורגי.',
  schemaLockedNotice: 'שדות ליבה הנדרשים לאסקרו, תשלומים ורישום SHA-256 נעולים ואינם ניתנים למחיקה.',
  schemaCustomFieldsSection: 'מפרט מותאם אישית',
  maaserTitle: 'מערכת ניהול והעברת מעשר כספים',
  maaserSubtitle: 'מסונכרן בזמן אמת עם הרווח הנקי במודול O עבור סופר, חנות וסוחר, כולל ספר מוטבים וקבלות.',
  maaserHalachicDisclaimer: 'הערה הלכתית: ניכוי הוצאות עסקיות ומועדי הפרשה תלויים בנסיבות — יש להיוועץ ברב מוסמך; כלי זה הוא עזר חשבונאי בלבד.',
  maaserRateLabel: 'שיעור הפרשה',
  maaserRate10: '10% מעשר',
  maaserRate20: '20% חומש',
  maaserRateCustom: 'אחוז מותאם',
  maaserNetBasisLabel: 'בסיס רווח נקי ממומש',
  maaserObligationLabel: 'חובת הפרשה מחושבת',
  maaserAllocatedLabel: 'הופרש / הועבר עד כה',
  maaserOwedLabel: 'יתרה להפרשה',
  maaserSettledBadge: 'מופרש במלואו',
  maaserRecipientsTitle: 'ספר מוטבים שמורים',
  maaserAddRecipientBtn: '+ הוסף מוטב',
  maaserTransferBtn: 'תעד העברה',
  maaserLedgerTitle: 'יומן מעשרות מתועד',
  maaserAnonymousLabel: 'העברה בעילום שם',
  maaserBlessingLabel: 'ברכה / הקדשה',
  maaserRecordTransferBtn: 'תעד העברה (הדגמה)',
  maaserSimulatedNotice: 'תצוגת הודעה מדומה — לא מועבר כסף אמיתי.',
  maaserRecipientCategories: {
    platform_user: 'משתמש רשום בפלטפורמה',
    individual_family: 'משפחה / יחיד',
    verified_charity_kollel: 'עמותה / כולל מאומת',
    torah_campaign: 'קמפיין כתיבת ספר תורה',
    charity_appeal: 'מגבית צדקה קהילתית',
  },
  maaserMethods: {
    bit: 'Bit (ביט)',
    paybox: 'PayBox (פייבוקס)',
    bank_iban: 'העברה בנקאית / IBAN',
    internal_vault: 'יתרה פנימית בפלטפורמה',
    cash_self_reported: 'מזומן בדיווח עצמי',
  },
  appealsTitle: 'מוקד צדקה קהילתי וסיוע דחוף',
  appealsSubtitle: 'מרחב מכבד ודיסקרטי לגיוס תרומות עבור משפחות, הכנסת כלה, רפואה שלמה וצרכים קהילתיים דחופים.',
  appealsSubmitBtn: '+ פתיחת בקשת סיוע חדשה',
  appealsDonateBtn: 'תרומה (הדגמה)',
  appealsPayFromMaaser: 'שלם מיתרת המעשר שלי (מודול Q)',
  appealsPrivacyBadge: 'זהות מוסתרת לשמירת כבוד',
  appealsVerifiedBadge: 'מאומת ע״י רב / גבאי (הדגמה)',
  appealsCommunityBadge: 'הוגש ע״י הקהילה (ממתין לבדיקה)',
  appealsUrgentBadge: 'סיוע דחוף',
  appealsReceiptTitle: 'קבלת תרומת צדקה',
  appealsPrivacyWarning: 'אזהרת פרטיות: אין להעלות מסמכים רפואיים או מזהים ללא הסכמה מפורשת.',
  appealCategories: {
    hachnasat_kallah: 'הכנסת כלה',
    refuah_shlema: 'רפואה שלמה / סיוע רפואי',
    families_in_need: 'משפחות נזקקות',
    widows_orphans: 'אלמנות ויתומים',
    shabbat_food: 'סלי מזון לשבת וחג',
    torah_education: 'חינוך תורני וישיבות',
    emergency_relief: 'סיוע חירום מיידי',
    general: 'צדקה כללית',
  },
  eventsTitle: 'שוק שירותים והפקות להכנסת ספר תורה',
  eventsSubtitle: 'חפשו והזמינו מפיקי אירועים, תזמורות כליזמר ומזרח, רכב תורה מואר, חופה, שופרות וקייטרינג בהגנת אסקרו.',
  eventsSearchPlaceholder: 'חיפוש לפי שם ספק, עיר או שירות...',
  eventsCityFilterLabel: 'עיר / אזור',
  eventsListServiceBtn: '+ הוסף שירות אירועים',
  eventsBookEscrowBtn: 'הזמן בהגנת אסקרו (הדגמה)',
  eventsEscrowNote: 'המקדמה נעולה באסקרו עד השלמת תהלוכת הכנסת ספר התורה.',
  eventsPackagesTitle: 'חבילות שירות',
  eventsSelectDateLabel: 'תאריך הטקס',
  eventsVenuePlaceholder: 'בית כנסת / עיר / כתובת...',
  eventsGuestsLabel: 'כמות מוזמנים משוערת',
  eventsCategories: {
    full_production: 'הפקה מלאה וניהול תהלוכה',
    music_orchestra: 'מוזיקה חיה, כליזמר ותזמורת',
    torah_car_chuppah: 'רכב תורה מואר, חופה ושטיח אדום',
    shofar_chazan: 'תקיעת שופר, חזן ופייטן',
    catering_seuda: 'קייטרינג גלאט וסעודת מצווה',
    photo_video_drone: 'צילום, וידאו 4K ורחפן',
    kids_flags: 'דגלים, לפידים ואטרקציות לילדים',
  },
  botSourceTorahCampaign: 'קמפיין ספר תורה',
  botSourceCharityAppeal: 'מגבית צדקה',
  botSourceEventService: 'שירותי הכנסת ס״ת',
  navLifecycle: 'מחזור חיים ו-QR',
  navCommission: 'הזמנת ספר תורה',
  navTrust: 'מרכז אמון',
  navCompliance: 'מס ומכס',
  navAuctions: 'מכירות פומביות',
  navGabbai: 'פורטל גבאי',
  navSpecialists: 'מומחים',
  navHeirloom: 'כספת מורשת',
  pwaInstallBtn: 'התקן אפליקציה',
  pwaIosGuide: 'בדפדפן Safari ב-iOS, לחץ על כפתור השיתוף ובחר "הוסף למסך הבית".',
  pwaOfflineBanner: 'מצב לא מקוון: מוצגות תעודות מרשם שמורות מהזיכרון המקומי.',
  notifBellLabel: 'התראות',
  notifDrawerTitle: 'מרכז התראות',
  notifEmptyLabel: 'אין התראות ממתינות כרגע',
  voiceSearchTitle: 'חיפוש קולי',
  transliteratedSearchHint: 'תומך בתעתיק תלת-לשוני (למשל: מגילה / Megillah / მეგილა)',
  msCheckBtn: 'סריקת AI מקדימה לקלף',
  msTitle: 'בודק כתב יד סת״ם מבוסס AI / CV',
  msSubtitle: 'פילוח שורות אינטראקטיבי, סימון חשש דיבוק או נתק דיו וחיבור למיקרו-שירות OpenCV.',
  msDisclaimer: 'הבהרה הלכתית מחייבת: כלי זה מבצע בדיקה אופטית מקדימה בלבד ואינו מחליף בשום אופן הגהה פיזית וחתימה של מגיה מוסמך.',
  msPresetClean: 'דוגמה: סריקת מזוזה תקינה',
  msPresetTouch: 'דוגמה: חשש נגיעה (דיבוק)',
  msRunBtn: 'הפעל בדיקה מקדימה',
  msToggleLines: 'שכבת פילוח שורות',
  msScoreLabel: 'ציון קריאות מדומה',
  msLinesCountLabel: 'שורות שנותחו',
  msAttachRegistryBtn: 'צרף לציר הזמן במרשם',
  msExportJsonBtn: 'ייצוא JSON',
  msStatusClean: 'סריקה ראשונית תקינה (נדרש מגיה)',
  msStatusFlagged: 'אותרו נקודות לבדיקת מגיה',
  lifeTitle: 'מחזור חיי קדושה, תגי QR/NFC וגמ״ח',
  lifeSubtitle: 'ניהול מזוזות ותפילין, מעקב תאריכי בדיקה, הדפסת תגיות QR והשאלת גמ״ח זמנית.',
  lifeHalachicCitation: 'שולחן ערוך יו״ד רצ״א:א ורמב״ם הלכות סת״ם ה׳:ט — מזוזת יחיד נבדקת פעמיים ב-7 שנים; או״ח ל״ט:י — תפילין שאינן מונחות בקביעות פעמיים ב-7 שנים (ובתפילין יומיות נהוג לבדוק באלול או לאחר נפילה).',
  lifeAddArtifactBtn: '+ הוסף פתח / תשמיש קדושה',
  lifeMarkCheckedBtn: 'סמן נבדק היום',
  lifeStatusUpToDate: 'תקין ומעודכן',
  lifeStatusDueSoon: 'תאריך בדיקה קרב',
  lifeStatusOverdue: 'עבר מועד הבדיקה',
  lifeQrCardBtn: 'כרטיס תג QR / NFC',
  lifeGemachTitle: 'גמ״ח — השאלת מזוזה/תפילין זמנית',
  lifeGemachRequestBtn: '+ בקשת השאלה',
  lifeGemachReturnBtn: 'אישור החזרה',
  commTitle: 'הזמנת כתיבת ספר תורה (שטר הזמנה) ויומן כתיבה',
  commSubtitle: 'מפרט טכני והלכתי מלא, יומן צילום 245 עמודים, שלבי אסקרו לפי חומשים ומעקב 30 יום.',
  commContractDisclaimer: 'תבנית / חוזה הדגמה — יש להיוועץ ברב פוסק ובעורך דין לפני חתימה מחייבת.',
  commSpecTitle: 'מפרט שטר הזמנה',
  commJournalTitle: 'יומן צילומי עמודים (1–245)',
  commTranchesTitle: 'שחרור אסקרו לפי חומשים וכלל 30 הימים',
  commPrintContractBtn: 'הדפסת תמצית חוזה',
  commHandCarryBadge: 'מומלץ משלוח ידני מלווה (לעולם לא כבודת בטן)',
  commSyncLifecycleBtn: 'סנכרן תזכורת שנתית למודול U',
  commThirtyDayWarning: 'אזהרה: מתקרב לכלל 30 ימים ללא הגהה (23+ יום)',
  commThirtyDayAction: 'נדרשת פעולה: עברו 30+ ימים!',
  commComputerCheckBtn: 'אישור בדיקת מחשב',
  commMagiahSignBtn: 'חתימת מגיה ושחרור שלב',
  trustTitle: 'תשתית אמון ומניעת הונאות',
  trustSubtitle: 'דרכון סופר/מגיה, נעילת ניגוד עניינים, מרשם גניבות וצ׳אט מוגן עם בדיקת וידאו.',
  trustPassportsTab: 'דרכון סופר / מגיה',
  trustStolenTab: 'מרשם אבידות וגניבות',
  trustChatTab: 'צ׳אט מאובטח',
  trustVideoTab: 'בדיקת וידאו חיה',
  trustConflictLockNotice: 'כלל מערכת אוכף: מוכר/סופר חסום מלהתמנות כמגיה המפקח על העסקה של עצמו.',
  trustReportStolenBtn: '+ דווח על גניבה / אבידה',
  trustChatMaskedNotice: 'מספרי טלפון, קישורי WhatsApp ואימיילים מוסתרים אוטומטית עד למימון האסקרו.',
  trustScheduleVideoBtn: '+ תאם שיחת בדיקה בוידאו',
  compTitle: 'קבלות תרומה בינלאומיות (סעיף 46) ומכס',
  compSubtitle: 'תצוגה לרפורמת תרומות ישראל 2026 (סעיף 46), 501(c)(3) בארה״ב ורשימת מכס ומע״מ חוצת גבולות.',
  compTaxTab: 'אדפטר קבלת תרומה',
  compCustomsTab: 'מכס וחשבונית סחר',
  compTaxDisclaimer: 'תצוגה מקדימה להדגמה — אינה קבלה רשמית מוכרת לצורכי מס עד חיבור ל-API של רשות המיסים / עמותה מוסמכת.',
  compSec46CreditLabel: 'חישוב זיכוי ממחיש 35% (סעיף 46)',
  compIssuePreviewBtn: 'הפק תצוגה מקדימה',
  compCustomsDisclaimer: 'תעריפי מכס, מע״מ ופרטי מכס (HS) מחייבים אישור של עמיל מכס מוסמך.',
  compPrintInvoiceBtn: 'הדפס חשבונית סחר (Commercial Invoice)',
  aucTitle: 'מכירות VIP, הצעות מחיר, מדד עסקאות וחלוקת תשלומים',
  aucSubtitle: 'משא ומתן עם הצעה נגדית, מכרז פומבי/סגור, גרף עסקאות עבר וסימולטור חלוקה כולל מעשר אוטומטי.',
  aucPlaceBidBtn: 'הגש הצעה (Bid)',
  aucMakeOfferBtn: 'שלח הצעת מחיר',
  aucCompsDisclaimer: 'נתוני השוואה להמחשה בלבד (Illustrative Demo Comps) עד לחיבור נפח עסקאות אמיתי.',
  aucSplitTitle: 'סימולטור פיצול תשלומים וקונסיגנציה',
  aucAutoMaaserLabel: 'כלול הפרשת מעשר 10% אוטומטית',
  aucSyncMaaserBtn: 'העבר 10% ליומן המעשרות (מודול Q)',
  gabTitle: 'פורטל גבאי וניהול בית כנסת',
  gabSubtitle: 'מלאי ארון הקודש מקושר להתראות מחזור החיים, אישור כפול (Multi-Sig) ולוחות הנצחה.',
  gabMultiSigTitle: 'תור אישורים כפול (Multi-Sig) לקהילה',
  gabMultiSigLockNotice: 'עסקאות מעל $1,000 דורשות חתימת גבאי וגם חתימת גזבר לשחרור האסקרו.',
  gabSignGabbaiBtn: 'חתימת גבאי',
  gabSignTreasurerBtn: 'חתימת גזבר',
  specTitle: 'אינדקס מומחים עצמאיים',
  specSubtitle: 'איתור והזמנת מגיהים עצמאיים, רסטורטורים לספרי תורה, צורפי 925, בודקי ציצית ומעריכי עתיקות.',
  specRequestBookingBtn: 'הזמן שירות מומחה',
  heirTitle: 'כספת מורשת והעברה בין-דורית',
  heirSubtitle: 'שימור סיפור משפחתי, תיעוד מדיה והפקת תעודת העברת בעלות קריפטוגרפית (SHA-256) לדור הבא.',
  heirTransferBtn: 'תעד העברה ליורש',
  heirPrintTransferBtn: 'תעודת העברת מורשת',
  loadingModule: 'טוען מודול...',
  gabInsuredAssetsLabel: 'נכסי בית הכנסת המבוטחים:',
  gabOpenEscrowVault: 'פתח כספת אסקרו מלאה',
  gabActiveGabbaiLabel: 'גבאי חותם פעיל',
  gabActiveTreasurerLabel: 'גזבר חותם פעיל',
  gabNoMultiSigPending: 'אין עסקאות קהילתיות הממתינות כרגע לחתימה כפולה.',
  gabMultiSigCleared: '2/2 חתימות אושרו',
  gabCoSignBtn: 'חתום בפורטל הגבאי',
  specSellerContextLabel: 'מזהה מוכר לבדיקת ניגוד עניינים:',
  specBaseFeeLabel: 'עלות בסיס',
  specBookingRequested: 'הבקשה נשלחה',
  specLinkedPassport: 'דרכון מקושר:',
  compDonorTypeLabel: 'סוג תורם (סעיף 46)',
  compDonorIndividualLabel: 'יחיד (35%)',
  compDonorCorporateLabel: 'חברה ח"פ (23%)',
  compDraftReceiptNum: 'טיוטת קבלה #',
  compJurisdictionLabel: 'פורמט רגולטורי',
  compDonorTaxIdLabel: 'שם ומזהה תורם',
  compContributionAmountLabel: 'סכום התרומה',
  compItaRefLabel: 'מזהה הקצאה / אישור רשות המיסים',
  heirArchiveNewBtn: 'הוסף פריט מורשת',
  heirSaveBtn: 'שמור בכספת המורשת המשפחתית',
  heirCustodianLabel: 'אפוטרופוס נוכחי:',
  heirRecipientNameLabel: 'שם היורש / המקבל בדור הבא',
  heirRelationshipLabel: 'קרבה משפחתית',
  heirBlessingLabel: 'ברכת לדור ודור',
  aucCurrentTopLabel: 'הצעה מובילה',
  aucMinIncLabel: 'קפיצה מינימלית',
  aucBuyNowLabel: 'רכישה מיידית',
  aucOpenEscrowBtn: 'פתח אסקרו',
  escInspectorSectionTitle: 'מגיה / בודק עצמאי באסקרו (נעילת ניגוד עניינים)',
  escAssignInspectorBtn: 'שבץ בודק עצמאי',
  escAssignedLabel: 'משובץ:',
  escSellerSelfLabel: 'מוכר / עצמי',
};

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  ka,
  en,
  he,
};

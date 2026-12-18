# KedushaVault — Master Rules, Brand System, Tech Stack & 4-Phase Build Blueprint (Modules A–Z)

## Role & Objective
Act as a senior full-stack architect and luxury UI/UX engineer. Build a complete, production-structured, mobile-first, interactive web application called **KedushaVault** — a unique, world-class, VIP digital ecosystem for:
1. **STaM Sacred Scrolls** (Sefer Torah, Tefillin, Mezuzah scrolls, Megillot, Inspection services)
2. **Judaica Boutique** (everything related to Judaica: Sefer Torah mantles/*Me'il*, hard Torah cases/*Tik*, *Keter*/*Rimonim*/*Tas*/*Yad*, synagogue *Parochet* & *Bimah* covers, Megillah & Mezuzah cases, Tallit & Tefillin bags, Shabbat/Havdalah sets, Kiddush cups, Hanukkiot, Seder plates, Etrog boxes, Shofarot, Tallitot, gifts, custom embroidery & engraving)
3. **Cryptographic Authenticity & Provenance Registry** (strictly distinguishing Halachic STaM scribe certifications vs. Judaica material/artisan/hallmark provenance vs. Torah dedications)
4. **Multi-Vendor Storefront Suite & Merchant Store Dashboard** + public vendor storefront pages (`kedushavault.app/store/{slug}`)
5. **Sefer Torah Crowdfunding & Dedication Module** (letter, word, verse/sentence, column, parasha, book, or custom amount) + **Full Private Commissioning Contract (*Shtar Hazmana*)**
6. **Seasonal Jewish Holiday Calendar & Smart Promotional Banner Engine** (5787–5788 verified dates, Israel vs. Diaspora observance, AI marketing hooks)
7. **Real Store Product, Branding & Certificate Media Upload System** (offline compressed `IndexedDB` demo mode + pluggable Supabase Storage & Firebase Storage adapters + production SQL/Rules files)
8. **Automated Certificate OCR & AI Authenticity Verification** + **Manuscript AI/CV Pre-Check** (ready for external OpenCV + Gemini Vision microservice such as `mezuzah_checker`)
9. **Real-Time Value-Based Shipping Insurance Calculator**, **AR/VR Optical Inspection Viewer**, and **Halachic-Standard Digital Dispute Resolution Protocol**
10. **Role-Based Personal Business Management ERPs** (Sofer / Merchant Store / Reseller-Dealer), **No-Code Custom Fields & Product Type Builder**, **Maaser Kesafim Allocation & Transfers**, **Community Tzedakah & Emergency Aid Appeals**, and **Hachnasat Sefer Torah Ceremony Services Marketplace**
11. **Home/Synagogue Kedusha Lifecycle, QR/NFC Tags & Gemach**, **Trust & Anti-Fraud Infrastructure**, **Tax/Customs Compliance Adapters (Israel 2026 Section 46 / US 501(c)(3))**, **Auctions, Offers, Sold Comps & Split Payouts**, **Gabbai / Synagogue Portal**, **Independent Specialists Directory**, **Family Heirloom Vault**, **Tri-Lingual Transliterated Search & Voice Input**, and **Installable Offline PWA**
12. **Full Tri-Lingual Localization** (`KA` default, `EN`, `HE` with strict RTL) and **Multi-Currency Pricing** (`USD`, `ILS`, `GEL`)

---

## CRITICAL EXECUTION RULE — STRICT PHASED BUILD (READ FIRST)
Because this blueprint spans **26 complete modules (A–Z)**, do **NOT** attempt to generate every file across all phases in one truncated output. Execute **one phase at a time**, keeping `npm run build` strictly compiling with zero TypeScript errors, zero missing imports, and zero `// TODO` stubs at the end of **EVERY** phase.

- **Phase 1 — Core Foundation, Commerce & Escrow Vault:** Modules **A, B, C, D, E, J, L, N** + `index.html`, `package.json`, `vercel.json`, `.env.example`, `docs/storage/supabase-storage.sql`, `docs/storage/firebase-storage.rules`, `README.md`. Stop and ask: `"Phase 1 is complete and build-ready. Shall I generate Phase 2 (Modules F, G, H, I, M)?"`
- **Phase 2 — Intelligence, Logistics, Halachic Dispute & Calendar:** Modules **F, G, H, I, M**. Wait for confirmation before Phase 3.
- **Phase 3 — ERP, Customization, Giving & Community Ecosystem:** Modules **K, O, P, Q, R, S**. Wait for confirmation before Phase 4.
- **Phase 4 — World-Class Differentiators:** Modules **T, U, V, W, X, Y, Z**.

Rules across all phases:
- Do **NOT** output pseudo-code, truncated files, placeholders, or `// TODO` stubs.
- Do **NOT** dump hollow placeholder components for unbuilt phases.
- Keep shared TypeScript interfaces (`src/types/index.ts`), `localStorage` / `IndexedDB` state persistence, and `KA` / `EN` / `HE` (RTL) localization extensible across all phases so nothing needs to be rewritten when adding subsequent phases.

---

## 1. Core Brand & Super VIP Premium Aesthetic Direction
- **Platform Name:** `KedushaVault`
- **Core Purpose:** Ultra-trustworthy private-vault marketplace, luxury Judaica boutique, vendor storefront hub, seasonal holiday concierge, charitable ecosystem, and community Sefer Torah platform protecting high-value sacred artifacts and ceremonial goods through structured escrow workflows, verifiable provenance hashes, insured logistics, real merchant photography, and refined craftsmanship presentation.
- **Visual Style — Super VIP Premium ("Private Banking Vault Meets Sacred Heritage"):**
  - **Base Canvas:** Crisp gallery porcelain `#f8fafc` (`bg-slate-50`) with generous breathing room and sharp hierarchy.
  - **Elevated Surface Cards:** Pure white (`bg-white`) with hairline borders (`border-slate-200/80`), refined radius (`rounded-2xl` / `rounded-3xl` for hero & vault cards), subtle layered elevation (`shadow-sm`, `hover:shadow-md` on desktop), and restrained frosted-glass (`backdrop-blur-md bg-white/85`) strictly for sticky bars and modal headers.
  - **Signature Vault Surfaces:** Deep Obsidian / Midnight Navy (`bg-slate-950` / `from-slate-950 via-slate-900 to-indigo-950`) for featured hero banners, Digital Certificates of Authenticity, Sefer Torah Dedication Certificates, AR/VR inspection viewport chrome, Escrow Vault summary headers, Maaser Vault, Tzedakah Hero, Events Hero, and Heirloom Vault.
  - **Primary Accent:** Royal Indigo (`indigo-600` / `indigo-700`) for primary CTAs, active tabs, and shield emblem.
  - **VIP Accent Highlights:** Muted Champagne / Antique Gold (`amber-400` / `amber-500`, soft hairline dividers `border-amber-400/30`, embossed-style SVG certification seals) applied sparingly to VIP/Certified badges, heritage sterling-silver Judaica, Sefer Torah major sponsorship tiers, certificate borders, and high-value listing indicators — never garish or flashy.
  - **Seasonal Holiday Themes** (subtle, refined palette accents inside banners only — never loud/clashing):
    - **Purim:** Deep Plum & Antique Gold
    - **Pesach:** Ivory-Gold & Royal Navy
    - **Shavuot:** Sage Emerald & Cream
    - **Rosh Hashanah / High Holidays:** Midnight Navy & Honey Gold
    - **Sukkot / Simchat Torah:** Cedar Amber & Emerald
    - **Hanukkah:** Cobalt Sapphire & Warm Gold
  - **Semantic Trust Colors:** Emerald (`emerald-50` / `emerald-700`) for verified/completed/profit/maaser-fulfilled/insured/available statuses; Amber (`amber-50` / `amber-700`) for pending/in-escrow/maaser-owed/review/proof-pending/reserved states; Rose (`rose-50` / `rose-700`) for urgent-appeal/disputes/loss/alerts/out-of-stock/stolen-flag.
- **Typography:** Load Google Fonts so all three scripts render crisply on both Android smartphones and desktop browsers:
  - `Inter` (English/Latin)
  - `Noto Sans Georgian` (Georgian)
  - `Heebo` or `Noto Sans Hebrew` (Hebrew)
  - `JetBrains Mono` (cryptographic hashes, deal IDs, SKU codes, certificate IDs, policy numbers, coupon codes, tax receipts)
- **Micro-Interactions & Polish:**
  - Smooth, subtle CSS transitions (`transition-all duration-200`) on tab switches, drawer slides, modal entrances, status pills, stepper highlights, progress bars, upload progress bars, and interactive buttons.
  - Tabular numerals (`tabular-nums`) for all prices, countdown timers, donation counters, insurance premiums, margins, ROI %, KPI totals, customization fees, and trust metrics so numbers never jump when switching currency.

---

## 2. Mobile-First Layout & Navigation Architecture
- **Sticky Top Header:** Brand icon (`ShieldCheck`), title + tagline, **Judaica Shopping Bag button with live item count badge**, compact Language selector (`KA` / `EN` / `HE`), Currency selector (`USD` / `ILS` / `GEL`), and a subtle `Demo Mode` indicator badge that opens `DemoInfoModal` explaining which flows run locally vs. what plugs into production APIs (including storage provider status: `Local IndexedDB` vs `Supabase` / `Firebase`). In Phase 4, add the **Notification Center bell** and **Voice Search** trigger.
- **Desktop Navigation (`md:` / `lg:`):** Clean horizontal sub-nav displaying primary views with concise dropdown/overflow grouping as Phase 3–4 modules are activated:
  - Phase 1–2 views: `STaM Market`, `Judaica`, `Calendar`, `Escrow`, `Registry`, `Buyer Hub`, `Store Dashboard`, `AI Bot`
  - Phase 3 additions: `Torah Fund`, `Business ERP`, `Maaser`, `Tzedakah`, `Events`
  - Phase 4 additions: `Trust`, `Lifecycle`, `Commission`, `Compliance`, `Auctions`, `Gabbai`, `Specialists`, `Heirloom`
- **Mobile Bottom Navigation (`< md`):** Fixed bottom bar with **`5` ergonomic tabs** with safe-area bottom padding (`pb-24`):
  - **Tab 1 — `Market`:** Top segmented switcher (`STaM Sacred Scrolls` | `Judaica Boutique` | `Holiday Calendar` [+ `Auctions` in Phase 4])
  - **Tab 2 — `Community` (or `Torah Fund` in Phase 1–2):** Top segmented switcher (`Torah Fund` | `Tzedakah Appeals` | `Torah Events` [+ `Specialists` / `Commission` in Phase 4])
  - **Tab 3 — `Escrow`:** Escrow deals, Halachic Dispute trigger, Insurance badge [+ `Trust Center` link in Phase 4]
  - **Tab 4 — `Registry`:** SHA-256 verification, OCR Scanner, Manuscript AI Pre-Check (Phase 4), Heirloom Vault (Phase 4)
  - **Tab 5 — `Hub`:** Top segmented switcher (`Buyer Hub` | `Store Dashboard` | `Business ERP` | `Maaser` | `AI Bot` [+ `Lifecycle` / `Gabbai` / `Compliance` in Phase 4])
- Secondary high-value tools (Personalization Studio, Judaica Cart Drawer, Media Uploader, OCR Scanner, Manuscript Pre-Check, Insurance Calculator, AR/VR Viewer, Halachic Dispute Protocol, Storefront Preview, Dedication Certificate, Schema Builder, Maaser Transfer Modal) launch cleanly as focused full-sheet modals/drawers.
- **Strict RTL Logical Properties:** Strictly use Tailwind CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) rather than hardcoded `ml-`/`mr-`/`pl-`/`pr-` so **Hebrew RTL (`dir="rtl"`)** mirrors cleanly across every component, icon placement, drawer, modal, search bar, stepper, chart, gallery carousel, and table. Keep inline `dir="ltr"` on hashes (`0x9f8a...4b2e`), IDs (`ESC-8841`, `TORAH-KV-1001`, `INS-KV-1001`), coupon codes (`VAULT10`), SKU codes, dimensions (`82 × 42 cm`), countdown numbers, and formatted currency amounts.

---

## 3. Complete Technical Stack & Persistence Rules
- **Framework:** React 18+ with TypeScript and Vite
- **Styling:** Tailwind CSS + `lucide-react` icons
- **Charts:** Lightweight bespoke responsive inline SVG bar/area/stacked/range charts (zero heavy external chart library dependencies)
- **State & Local Persistence:** React state + versioned `localStorage` wrapper (`src/services/storageService.ts`) for structured metadata + lightweight **IndexedDB** wrapper (`src/utils/indexedDbMedia.ts`) for compressed user-uploaded demo images/PDFs so `localStorage` never hits its ~5 MB quota. Include a `"Reset Demo Data"` control clearing both cleanly.
- **Cryptography:** Real browser Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`) for authentic SHA-256 hashes on new items, uploaded media files, Judaica artisan provenance, OCR verification reports, manuscript pre-check reports, insurance snapshots, dispute rulings, registry inspection events, Torah dedication certificates, and heirloom transfers.
- **Deployment Target:** Vercel (`vercel.json` SPA fallback rewrites, `.env.example`, `README.md`).
- **Storage Backend Deliverables:** `docs/storage/supabase-storage.sql` and `docs/storage/firebase-storage.rules`.

---

## 4. Complete Multi-Phase Project File Tree
- **Root & Config `[P1]`:** `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`, `.env.example`, `README.md`
- **Storage Rules `[P1]`:** `docs/storage/supabase-storage.sql`, `docs/storage/firebase-storage.rules`
- **PWA `[P4]`:** `public/manifest.webmanifest`
- **Core Types & I18N `[P1, extended cleanly in P2–P4]`:**
  - `src/types/index.ts`
  - `src/i18n/translations.ts` (`ka`, `en`, `he` — zero missing keys)
  - `src/data/seedData.ts`
- **Utilities `[P1 unless tagged]`:**
  - `src/utils/crypto.ts`
  - `src/utils/currency.ts`
  - `src/utils/csvExport.ts`
  - `src/utils/imageProcessor.ts`
  - `src/utils/indexedDbMedia.ts`
  - `src/utils/searchUtils.ts` `[P4]`
- **Services (`src/services/`):**
  - `[P1]` `src/services/storageService.ts`, `src/services/mediaService.ts`, `src/services/judaicaService.ts`, `src/services/storeService.ts`, `src/services/escrowService.ts`, `src/services/registryService.ts`, `src/services/marketingService.ts`
  - `[P2]` `ocrService.ts`, `insuranceService.ts`, `disputeService.ts`, `holidayService.ts`
  - `[P3]` `torahCampaignService.ts`, `businessAnalyticsService.ts`, `schemaBuilderService.ts`, `maaserService.ts`, `charityAppealService.ts`, `torahEventService.ts`
  - `[P4]` `manuscriptCheckService.ts`, `lifecycleService.ts`, `torahCommissionService.ts`, `trustService.ts`, `complianceService.ts`, `auctionService.ts`
- **UI Components (`src/components/` + `src/App.tsx`):**
  - `[P1]` `src/components/Header.tsx`, `src/components/BottomNav.tsx`, `src/components/MarketplaceView.tsx`, `src/components/JudaicaBoutiqueView.tsx`, `src/components/PersonalizationStudio.tsx`, `src/components/JudaicaCartDrawer.tsx`, `src/components/PublicStorefrontModal.tsx`, `src/components/StoreDashboardView.tsx`, `src/components/EscrowView.tsx`, `src/components/RegistryView.tsx`, `src/components/DashboardView.tsx`, `src/components/MarketingBotView.tsx`, `src/components/MediaUploadManager.tsx`, `src/components/Toast.tsx`, `src/components/DemoInfoModal.tsx`, `src/App.tsx`
  - `[P2]` `src/components/CertificateOcrModal.tsx`, `src/components/InsuranceCalculator.tsx`, `src/components/InspectionViewerModal.tsx`, `src/components/DisputeProtocolModal.tsx`, `src/components/SeasonalBanner.tsx`, `src/components/HolidayCalendarView.tsx`
  - `[P3]` `src/components/SeferTorahCampaignView.tsx`, `src/components/DedicationCertificateModal.tsx`, `src/components/BusinessManagementView.tsx`, `src/components/SchemaBuilderModal.tsx`, `src/components/DynamicFieldRenderer.tsx`, `src/components/MaaserView.tsx`, `src/components/MaaserTransferModal.tsx`, `src/components/CharityAppealsView.tsx`, `src/components/CharityAppealModal.tsx`, `src/components/SubmitAppealModal.tsx`, `src/components/TorahEventsView.tsx`, `src/components/EventProviderModal.tsx`, `src/components/CreateServiceModal.tsx`
  - `[P4]` `src/components/ManuscriptCheckModal.tsx`, `src/components/KedushaLifecycleView.tsx`, `src/components/TorahCommissionView.tsx`, `src/components/TrustCenterView.tsx`, `src/components/ComplianceCenterView.tsx`, `src/components/AuctionsView.tsx`, `src/components/GabbaiPortalView.tsx`, `src/components/SpecialistsView.tsx`, `src/components/HeirloomVaultView.tsx`, `src/components/NotificationCenterDrawer.tsx`

---

## 5. Localization & Multi-Currency Rules
- **Languages:**
  - `ka` (**Georgian — default initial language**): clear modern Georgian terms including `იუდაიკა`, `სეფერ თორის სამოსი (მეილი)`, `მეგილის ჩასადები`, `მეზუზის ჩასადები`, `ფაროხეტი`, `თორის გვირგვინი`, `რიმონები`, `იადი`, `კიდუშის სასმისი`, `ჰავდალის ნაკრები`, `ხანუქია`, `სედერის თეფში`, `ეთროგის ყუთი`, `ქარგვა`, `გრავირება`, `სეფერ თორა`, `ესქროუ`, `ჰალახური`, `მაღაზიის დაშბორდი`, `შემოწირულობა`, `მიძღვნა`, `ასო`, `სიტყვა`, `ფსუკი / წინადადება`, `პარაშა`, `დღესასწაულების კალენდარი`, `პურიმი`, `ფესახი`, `შავუოთი`, `როშ ჰაშანა`, `იომ ქიფური`, `სუქოთი`, `სიმხათ თორა`, `ხანუქა`, `ტუ ბიშვატი`, `სურათების ატვირთვა`, `ბიზნეს მენეჯმენტი`, `გადამყიდველი`, `სოფერი`, `მაასერი`, `ცედაკა`, `ჰახნასათ კალა`, `რეფუა შლემა`, `გემახი`, `გაბაი`.
  - `en` (English)
  - `he` (Hebrew — automatically sets `<html dir="rtl" lang="he">` and root `dir="rtl"`; proper Hebrew terms e.g. `יודאיקה`, `מעיל לספר תורה`, `תיק לספר תורה`, `בית מגילה`, `בית מזוזה`, `פרוכת`, `כתר תורה`, `רימונים`, `טס`, `יד`, `סט הבדלה`, `גביע קידוש`, `חנוכייה`, `קערת פסח`, `קופסת אתרוג`, `לוח חגים`, `פורים`, `פסח`, `שבועות`, `ראש השנה`, `יום כיפור`, `סוכות`, `שמחת תורה`, `חנוכה`, `ט״ו בשבט`, `העלאת תמונות`, `מעשר כספים`, `צדקה`, `הכנסת ספר תורה`, `שטר הזמנה`, `גבאי`).
- **Strict Completeness Rule:** Every label, placeholder, button, tab name, status badge, holiday name/description, observance toggle, media upload state/error, Judaica taxonomy label, personalization studio control, cart line, store KPI, coupon label, Torah tier, dedication type, custom field builder UI, Maaser label, charity appeal status, ceremony package, modal heading, OCR label, insurance tier, AR/VR tooltip, dispute stage, validation error, and audit message MUST come from `src/i18n/translations.ts`. Zero hardcoded English UI strings outside proper product names or sample seller titles.
- **Currency Configuration (`src/utils/currency.ts`):**
  - `USD`: symbol `$`, fallback rate `1`
  - `ILS`: symbol `₪`, fallback rate `3.65` (explicitly marked in code and `DemoInfoModal` as a configurable fallback prototype rate, NOT a live market rate)
  - `GEL`: symbol `₾`, fallback rate `2.75` (explicitly marked as a configurable fallback prototype rate, NOT a live market rate)
  - Include a clean `fetchLiveRates()` adapter stub that safely falls back to the configured demo rates when no FX endpoint URL is configured.
  - Format amounts cleanly according to currency symbol, locale grouping, and `tabular-nums`.

---

## 6. Quality, Honesty & Production-Readiness Rules
- **Zero Fake Security, Fake Claims, or Misleading Labels:**
  - Never show fake live bank transfers, fake live donation charges, fake real-time insurer quotes, fake live OCR/CV accuracy guarantees, fake on-chain transaction hashes linked to real explorers pretending to exist, automated binding Halachic rulings, fake official tax receipts, or hardcoded API secrets.
  - Never pretend local browser `IndexedDB` uploads are live cloud CDN URLs — clearly display `Local Browser Storage (Demo)` vs. configured cloud provider.
  - Clearly distinguish **Halachic STaM scribe certifications** from **Judaica artisan/hallmark/material provenance** and **Sefer Torah dedication certificates**.
  - Clearly mark sample Judaica prices, 925 silver hallmark badges, embroidery/engraving fees, production lead times, FX fallback rates, tax-credit estimates, sold comps, and escrow payments as **Demo Mode / Simulated Data**.
  - Note clearly on the Holiday Calendar that dates follow sunset-to-nightfall boundaries and local candle-lighting/fast times require a city-specific zmanim service.
- **Accessible & Resilient:** Proper focus rings, semantic `<button>` / `<header>` / `<nav>` / `<main>` elements, keyboard `Escape` closing modals/drawers, clean empty states for search/filter with zero matches, object-URL memory leak prevention (`URL.revokeObjectURL`), and responsive overflow handling on narrow `360px` Android viewports.
- **Vercel Deployment Deliverables:**
  1. Complete `vercel.json` with SPA rewrite rule (`"source": "/(.*)", "destination": "/index.html"`).
  2. `.env.example` documenting all optional integration endpoints & storage provider vars.
  3. Complete `docs/storage/supabase-storage.sql` and `docs/storage/firebase-storage.rules`.
  4. Concise `README.md` with local run commands (`npm install`, `npm run dev`, `npm run build`), GitHub push steps, Vercel deployment steps, **step-by-step storage switching guide (`local` → `supabase` or `firebase`)**, and a roadmap checklist mapping each service module to real backend replacements (Supabase/Firebase Auth+DB+Storage, Stripe Connect/licensed escrow & donation partner, licensed specialty parcel insurance API, city-level zmanim/Hebcal API, server-side Gemini Vision OCR route, external OpenCV+Gemini manuscript checker such as `mezuzah_checker`, EVM/Polygon hash anchoring contract, human Beis Din / arbitrator workflow portal, Israel Tax Authority *Terumot Yisrael* Section 46 certified billing partner / US `501(c)(3)` provider, server-side Gemini marketing route, and Telegram Bot webhook).

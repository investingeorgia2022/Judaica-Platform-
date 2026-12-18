# KedushaVault — Phase 3 Specification: Torah Crowdfunding, Role-Based ERP, Custom Fields, Maaser, Tzedakah & Ceremony Services (Modules K, O, P, Q, R, S)

> **Design Note:** Expanded to full engineering depth matching Modules A–N so Google AI Studio implements clean TypeScript models, services, seed data, and UI without guesswork.

---

## Module K — Sefer Torah Crowdfunding & Dedication Module (`SeferTorahCampaignView.tsx` + `DedicationCertificateModal.tsx` + `src/services/torahCampaignService.ts`)

### Verified Traditional Seed Campaign (`TORAH-2026-01`)
- Title: *Community Sefer Torah Writing — Unity Scroll*
- Organizer: `Sofer Yerushalayim Gallery` (`store-1`) | Escrow-Protected: `true` | Status: `active`
- Sample Stage: `writing_bereshit_shemot`
- Sample Totals: Target `$54,000` USD | Raised `$14,820` USD (reconciled with 3 sample Donor Wall entries)
- Traditional Masoretic Reference Stats (**explicitly marked configurable per campaign tradition**):
  - **Total Letters:** `304,805`
  - **5 Books (`Chumashim`):**
    - `Bereshit` (Genesis): `78,064` letters, `12` parshiyot, `60` columns
    - `Shemot` (Exodus): `63,529` letters, `11` parshiyot, `50` columns
    - `Vayikra` (Leviticus): `44,790` letters, `10` parshiyot, `38` columns
    - `Bamidbar` (Numbers): `63,530` letters, `10` parshiyot, `52` columns
    - `Devarim` (Deuteronomy): `54,892` letters, `11` parshiyot, `45` columns
  - **Total Parshiyot:** `54` | **Standard Columns (`Amudim`):** `245`
- Suggested Demo Sponsorship Tiers (editable in **Store Dashboard → Torah Campaigns**):
  - `letter` (1 Letter / *Ot*): **`$18` USD** (`1`, `2`, `5`, `10`, `26`, or custom qty + optional preferred Hebrew letter/initials)
  - `word` (1 Word / *Milah*): **`$54` USD** (any qty + optional word/phrase note)
  - `verse` (1 Verse / Sentence / *Pasuk*): **`$180` USD** (any qty + chapter/verse reference)
  - `column` (1 Column / *Amud*): **`$720` USD** (`vipBadge: true`)
  - `parasha` (1 Weekly Portion / *Parasha*): **`$1,800` USD** (`vipBadge: true`)
  - `book` (1 Complete Book / *Chumash*): **`$7,200` USD** (`vipBadge: true`)
  - `custom` (Any Custom Donation Amount): user-entered amount in active currency (displays illustrative equivalent in letters/words)

### UI & Flow Requirements
- **Campaign Switcher & Obsidian/Gold Hero Vault:** Optional blended campaign cover photo, `Escrow-Protected Milestones` shield badge, Target vs. Raised (`tabular-nums`), gold/indigo progress bar, Sponsor count, Letters/Words/Verses counters, 6-stage Writing Milestone Stepper (`parchment_prep` → `writing_bereshit_shemot` → `writing_vayikra_bamidbar` → `writing_devarim` → `proofreading` → `final_letters_ceremony`).
- **Interactive Torah Structure Map:** Click any of the 5 Books to reveal its `Parshiyot` chips (`Available` / `Reserved` / `Dedicated`). Clicking a Parasha pre-fills the Dedication Cart Builder.
- **Multi-Line Dedication Cart:** Sponsor any combination and quantity in one checkout (e.g., `3 Letters + 1 Verse + Custom Amount`).
- **Dedication Details & Printable Certificate (`DedicationCertificateModal.tsx`):**
  - Dedication Type: *L'ilui Nishmat*, *Refuah Shlema*, *L'Hatzlacha*, *L'Kavod*, or *Anonymous*.
  - Honoree Name, Donor Name, Contact (Email/Phone), checkbox `Display on Public Donor Wall`, checkbox `Notify me to participate in writing a final letter at the completion ceremony`.
  - Submit (`Complete Sponsorship (Demo)`): computes real SHA-256 certificate hash (`TORAH-KV-XXXX`), updates live totals & section map, appends to Public Donor Wall (respecting anonymity), logs in Store Dashboard Ledger (`pending_sofer_confirmation`), registers verifiable entry in Registry, saves certificate in Buyer Hub → My Certificates Vault, and opens printable certificate with SVG seal, copy link, and Telegram/WhatsApp share.
- **Cross-Sell Bridges:** Obsidian-gold strip ***"Complete Your Sefer Torah"*** linking directly to Judaica Boutique (`TorahMantle`, `TorahHardCase`, `TorahCrown`, `TorahYad`) AND link to **Module S (`TorahEventsView`)** for booking a *Hachnasat Sefer Torah* ceremony.
- **Store Dashboard Addition:** Sub-tab **`Torah Campaigns Manager`** (create/edit campaigns with cover photo upload, confirm donor allocations `pending_sofer_confirmation` → `confirmed`, advance milestone stage, export Donor Wall CSV, promote via AI Bot).
- **Explicit Honesty & Halachic Note:** Demo sponsorship only (no real charge); online letter/word/verse selections are **reservation requests pending final confirmation by the campaign's authorized Sofer**.

---

## Module O — Role-Based Personal Business Management & Analytics (`BusinessManagementView.tsx` + `src/services/businessAnalyticsService.ts`)
Tailored private ERP workspaces for all **three commercial roles**, allowing each user to track what sold, how it sold, costs, net profit, ROI, and operational health:

1. **Role Switcher (`Sofer / Scribe` | `Store / Gallery` | `Reseller / Dealer`):**
   - Each role gets its own KPI deck (`tabular-nums`), P&L summary card (`Gross Revenue` − `Direct COGS / Material / Acquisition Cost` − `Shipping / Fees / Discounts` = `Realized Net Profit`), inline SVG revenue/margin trend chart, channel attribution breakdown (`Marketplace`, `Public Storefront`, `Direct/Offline`, `AI Bot Promo`), and **UTF-8 CSV P&L Export**.
2. **Sofer / Scribe Workspace:**
   - Track writing output (pages/columns/scrolls completed per month), active commissions queue, direct material costs (`klaf`, ink, quills, independent `Magiah` fee), net hourly/monthly profit estimate, turnaround time, and realized profit feeding **Module Q (Maaser)**.
3. **Store / Gallery Workspace:**
   - Retail P&L synced live with `StoreDashboardView`, **Department Split** (`STaM` vs `Judaica` vs `Torah Fund`), SKU margin leaderboard, coupon ROI breakdown (revenue generated vs discount given), slow-moving inventory alert, low-stock reorder banner, and realized profit feeding **Module Q**.
4. **Reseller / Dealer Workspace:**
   - Track every sourced item with **Acquisition/Buy Cost**, **Restoration/Check Cost**, **Listed/Sold Price**, **Net Spread Profit & Margin %**, **Capital Tied Up in Active Stock**, **Days-to-Sell Velocity**, Consignment vs. Owned stock indicator, and realized profit feeding **Module Q**.
5. **Manual Offline Sale / Expense Logger:** Allows any role to record off-platform sales or business expenses (e.g., `klaf` batch, display case, courier fee) so personal P&L and Maaser calculations stay accurate.
6. **Integration Seam:** Clean `exportMonthlyReport()` and `syncOrdersToLedger()` ready for Supabase Postgres/Views.

---

## Module P — No-Code Custom Fields & Product Type Builder (`SchemaBuilderModal.tsx` + `DynamicFieldRenderer.tsx` + `src/services/schemaBuilderService.ts`)
Empowers **Sofer**, **Store**, and **Reseller** users to add, rename, reorder, hide, or archive their own product/service types and management fields **without code changes**:

1. **Custom Product / Service Type Manager:**
   - Add new item types (e.g., *"Antique Silver Restoration"*, *"Custom Velvet Parochet Line"*, *"Klaf Bundle"*) with tri-lingual labels (`ka` required; `en`/`he` optional with fallback to `ka` text).
   - Enable/disable, reorder, edit, or **Archive** (never hard-delete types tied to historical sold records).
2. **Custom Field Builder (Per-Role or Per-Type):**
   - Supported field types: `text`, `textarea`, `number`, `currency` (USD/ILS/GEL converted), `select` (custom dropdown options), `date`, `checkbox`, `file` (wired to `MediaUploadManager` / `IndexedDB`).
   - Per-field settings: Label (`ka`/`en`/`he`), Helper Placeholder, `required` toggle, Display Order (`Move Up/Down`), **Visibility (`Private — Internal Management Only` vs `Public — Visible to Buyers on Listing`)**, and `showAsTableColumn` / `showAsFilter` toggles.
3. **Locked Core System Fields (Safety Guardrail):**
   - System fields required by Escrow, Payments, Registry, and SHA-256 hashing (`title`, `priceUSD`, `stockQty`, `status`, `hash`, `department`) are locked with a subtle lock icon and **cannot be deleted**.
4. **Archive-Not-Delete Preservation Rule:**
   - Removing a custom field or type with existing historical entries switches `archived: true`, hiding it from new forms while preserving historical data inside old orders, P&L records, and CSV exports.
5. **Dynamic Rendering & Storage:**
   - Stored cleanly as JSON schema per account (`customSchemasByRole`) + `customFieldValues: Record<string, unknown>` on items/deals (maps cleanly to Postgres `jsonb` in Supabase without migrations!).
   - `DynamicFieldRenderer.tsx` renders matching inputs in Create/Edit modals, custom columns in `BusinessManagementView` / `StoreDashboardView`, and public fields inside item detail modals.

---

## Module Q — Maaser Kesafim / Tzedakah Allocation & Transfer System (`MaaserView.tsx` + `MaaserTransferModal.tsx` + `src/services/maaserService.ts`)
Built directly on top of **Module O**'s realized net profit across **Sofer**, **Store**, and **Reseller** roles:

1. **Calculation Vault (Obsidian/Gold Summary):**
   - Select obligation rate: **`10%` (`Maaser Kesafim`)**, **`20%` (`Chomesh`)**, or custom `%`.
   - Displays dynamically (`tabular-nums`, converted to active currency): **Realized Net Profit Basis**, **Calculated Obligation**, **Already Allocated / Transferred**, and **Remaining Balance Owed** (emerald when settled, amber when pending).
   - Clear Halachic note: deductible business expenses, timing (cash received vs accrual), and personal Halachic edge cases vary — consult a competent rabbi; this is an accounting helper.
2. **Saved Recipients Directory (Pre-created People & Organizations):**
   - Add/edit/remove recipients across types: `Registered Platform User`, `Individual / Family`, `Verified Charity / Kollel`, **`Sefer Torah Campaign` (Module K)**, and **`Community Tzedakah Appeal` (Module R)**.
   - Fields: Display Name, Category, Location, Contact (Phone/Email/Telegram), Preferred Transfer Details (`Bit`, `PayBox`, `Bank IBAN`, `Internal Vault`, `Cash`), optional internal note, verified badge.
3. **Transfer & Notification Flow (`MaaserTransferModal.tsx`):**
   - Choose recipient, enter amount (with quick buttons: `25% of owed`, `50%`, `100% Full Balance`, or custom), pick transfer method (`Bit`, `PayBox`, `Bank Transfer`, `Internal Platform Credit`, `Cash — Self Reported`), toggle **Anonymous vs Named Transfer**, write optional blessing/message, and submit (**`Record Transfer (Demo)`**).
   - Generates a localized message preview ready to send via **Telegram / WhatsApp / Email / Copy Text** (explicitly labeled simulated; no real money moves).
   - When directed to a **Module K Torah Campaign** or **Module R Tzedakah Appeal**, automatically increments that campaign's raised counter and logs a donation entry!
4. **Immutable Maaser Ledger & Annual Report:**
   - Timestamped history with recipient, method, anonymity flag, SHA-256 receipt digest, note, annual summary card, and **CSV export**.

---

## Module R — Community Tzedakah & Emergency Aid Appeals Hub (`CharityAppealsView.tsx` + `CharityAppealModal.tsx` + `SubmitAppealModal.tsx` + `src/services/charityAppealService.ts`)
A dignified, privacy-respecting community fundraising space for **any worthy charitable need**:

1. **Appeal Categories:**
   - `hachnasat_kallah` (*Hachnasat Kallah* — Bride/Wedding Assistance)
   - `refuah_shlema` (*Refuah Shlema* — Medical / Sick Child Treatment)
   - `families_in_need` (Struggling Families)
   - `widows_orphans` (Widows & Orphans Support)
   - `shabbat_food` (Shabbat & Holiday Food Packages)
   - `torah_education` (Yeshiva / Tuition / Books)
   - `emergency_relief` (Urgent Emergency Aid)
   - `general` (General Community Tzedakah)
2. **Dignity & Privacy Safeguards:**
   - Explicit **`Privacy-Preserving / Masked Identity`** mode (displays e.g. *"Verified Family — Ashkelon"* or *"Mother of 3 — Medical Need"* instead of exposing full legal names/photos of vulnerable people).
   - Verification status tiers: `Community Submitted (Pending Review)` vs `Rabbi / Gabbai Verified` (demo status clearly labeled).
3. **Seed Demo Appeals (3–4 realistic, clearly marked illustrative appeals):**
   - E.g., *Hachnasat Kallah Fund — Wedding Essentials* (privacy-masked), *Urgent Medical Support for a Young Child* (`refuah_shlema`, urgent rose badge), *Shabbat & Holiday Food Baskets* (`shabbat_food`), *Widow & Family Rent Relief* (`widows_orphans`).
4. **Donate & Maaser Integration (`CharityAppealModal.tsx`):**
   - Quick amount buttons (`$18`, `$36`, `$54`, `$100`, `$180`, custom), optional **Dedicate / Blessing Note**, **Anonymous toggle**, **`Pay from My Maaser Balance (Module Q)`** checkbox (links directly to Maaser Ledger!), generates printable Tzedakah Receipt with SHA-256 reference.
5. **Submit New Appeal (`SubmitAppealModal.tsx`):**
   - Category, title, goal USD, urgency level, organizer/contact, optional privacy-mask toggle, optional rabbi/recommender reference, optional cover upload via `MediaUploadManager` (with warning against uploading identifiable sensitive documents without consent).

---

## Module S — Hachnasat Sefer Torah Ceremony Services Marketplace (`TorahEventsView.tsx` + `EventProviderModal.tsx` + `CreateServiceModal.tsx` + `src/services/torahEventService.ts`)
Marketplace & booking interface for **paid ceremony organizers and service providers** preparing a *Hachnasat Sefer Torah* procession:

1. **Service Categories:**
   - `full_production` (Full Ceremony Planning & Logistics)
   - `music_orchestra` (Live Music, Klezmer, Brass Band, DJ & Sound)
   - `torah_car_chuppah` (Illuminated Torah Car, Canopy / *Chuppah*, Red Carpet)
   - `shofar_chazan` (Shofar Players, Chazan & Piyut Singers)
   - `catering_seuda` (Kosher *Seudat Mitzvah* Catering & Kiddush)
   - `photo_video_drone` (Photography, Video & Drone Coverage)
   - `kids_flags` (Children's Flags, Torches, Confetti & Entertainment)
2. **Search, Filters & Comparison:**
   - Search by provider name, city/region (`Jerusalem`, `Bnei Brak`, `Tel Aviv`, `Tbilisi`, `US/EU`, `International`), category, price tier, and target event date availability.
   - Seed `4–6` realistic demo providers with packages (`Basic`, `Classic`, `VIP Royal Procession`), transparent demo pricing (USD converted live), ratings (marked demo), availability calendar chips, and portfolio media gallery slots.
3. **Provider Onboarding (`CreateServiceModal.tsx`):**
   - Any ceremony organizer can list their own paid service directly: business name, category, service cities, description, pricing packages, lead time, WhatsApp/Telegram contact, optional portfolio photos (`MediaUploadManager`), publishing live into the catalog.
4. **Escrow-Protected Booking (`EventProviderModal.tsx`):**
   - Select package, ceremony date, city/venue note, guest count estimate, buyer name, and click **`Book with Escrow Protection (Demo)`** — creates an `ESC-XXXX` deal routed into **Module B (`EscrowView`)** with milestone release note (`Deposit Locked → Event Completed → Balance Released`).
   - Direct cross-link from **Module K (`SeferTorahCampaignView`)** when a campaign reaches proofreading/completion stage!
